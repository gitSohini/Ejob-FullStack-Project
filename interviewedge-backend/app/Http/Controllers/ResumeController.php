<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class ResumeController extends Controller
{
    private array $models = [
        'gemini-flash-latest',   // auto-updating alias, always Google's current default Flash model
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
        'gemini-3.1-flash-lite',
    ];

    private string $apiKey;
    private string $lastError = '';
    private array $allErrors = [];

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key');
    }

    // ── POST /api/resume/analyse ─────────────────────────────────
    public function analyse(Request $request)
    {
        $request->validate([
            'resume' => 'required|file|mimes:pdf,doc,docx,txt|max:5120',
            'role'   => 'nullable|string|max:100',
        ]);

        // Surface immediately if the key never made it into config at all —
        // avoids burning 8 HTTP round-trips just to say "key is blank".
        if (!$this->apiKey || trim($this->apiKey) === '') {
            return response()->json([
                'message'    => 'Analysis failed. GEMINI_API_KEY is empty in config/.env.',
                'hint'       => 'Set GEMINI_API_KEY in .env, then run php artisan config:clear.',
                'debug'      => 'apiKey resolved to an empty string at runtime.',
                'all_errors' => [],
            ], 422);
        }

        $file     = $request->file('resume');
        $role     = $request->input('role', 'Software Developer');
        $filename = $file->getClientOriginalName();
        $ext      = strtolower($file->getClientOriginalExtension());
        $path     = $file->getPathname();
        $analysis = null;

        if ($ext === 'txt') {
            $text     = file_get_contents($path);
            $analysis = $this->analyseTextWithGemini(mb_substr($text, 0, 4000), $role);
        }
        elseif ($ext === 'docx') {
            $text = $this->extractDocxText($path);
            if ($text && strlen(trim($text)) > 30) {
                $analysis = $this->analyseTextWithGemini(mb_substr($text, 0, 4000), $role);
            } else {
                $this->lastError = 'Could not read DOCX file. Try saving as PDF or TXT.';
            }
        }
        elseif ($ext === 'pdf') {
            $analysis = $this->analysePdfWithGemini($path, $role);
        }
        elseif ($ext === 'doc') {
            $raw  = file_get_contents($path);
            $text = preg_replace('/[^\x20-\x7E\n\r]/', ' ', $raw);
            $text = preg_replace('/\s+/', ' ', $text);
            if (strlen(trim($text)) > 100) {
                $analysis = $this->analyseTextWithGemini(mb_substr(trim($text), 0, 4000), $role);
            } else {
                $this->lastError = 'Old .doc format is not supported. Please convert to PDF or TXT.';
            }
        }

        if (!$analysis) {
            return response()->json([
                'message'    => 'Analysis failed. ' . $this->lastError,
                'hint'       => 'Open http://127.0.0.1:8000/api/test-gemini in your browser to check if your Gemini API key is working.',
                'debug'      => $this->lastError,
                'all_errors' => $this->allErrors,
            ], 422);
        }

        $this->saveAnalysis($request->user(), $filename, $role, $analysis);

        return response()->json([
            'message'  => 'Resume analysed successfully.',
            'filename' => $filename,
            'role'     => $role,
            'analysis' => $analysis,
        ]);
    }

    // ── GET /api/resume/history ──────────────────────────────────
    public function history(Request $request)
    {
        $rows = DB::table('resume_analyses')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(function ($r) {
                $r->result = json_decode($r->result, true);
                return $r;
            });

        return response()->json($rows);
    }

    // ────────────────────────────────────────────────────────────
    //  Send PDF as base64 inline data to Gemini
    // ────────────────────────────────────────────────────────────
    private function analysePdfWithGemini(string $path, string $role): ?array
    {
        $bytes  = file_get_contents($path);
        $base64 = base64_encode($bytes);
        $prompt = $this->buildPrompt($role);

        $body = [
            'contents' => [[
                'parts' => [
                    ['inlineData' => ['mimeType' => 'application/pdf', 'data' => $base64]],
                    ['text' => $prompt],
                ],
            ]],
            'generationConfig' => ['temperature' => 0.2, 'maxOutputTokens' => 2000],
        ];

        return $this->callGemini($body);
    }

    // ────────────────────────────────────────────────────────────
    //  Analyse plain text with Gemini
    // ────────────────────────────────────────────────────────────
    private function analyseTextWithGemini(string $text, string $role): ?array
    {
        $prompt = $this->buildPrompt($role) . "\n\nRESUME TEXT:\n" . $text;

        $body = [
            'contents'         => [['parts' => [['text' => $prompt]]]],
            'generationConfig' => ['temperature' => 0.2, 'maxOutputTokens' => 2000],
        ];

        return $this->callGemini($body);
    }

    // ────────────────────────────────────────────────────────────
    //  Call Gemini API — tries all models and both auth methods.
    //  IMPORTANT: a plain Gemini API key (AIza...) only ever works via
    //  ?key=, never as a Bearer token. The 'bearer' attempts below are
    //  expected to 401 every single time regardless of whether the key
    //  is valid — they exist only to support OAuth-style credentials
    //  (ya29./AQ.). Don't chase the Bearer error; chase the query error.
    // ────────────────────────────────────────────────────────────
    private function callGemini(array $body): ?array
    {
        $base = 'https://generativelanguage.googleapis.com/v1beta/models';

        foreach ($this->models as $model) {
            $url = "{$base}/{$model}:generateContent";

            foreach (['query', 'bearer'] as $method) {
                try {
                    $http     = Http::timeout(60);
                    $endpoint = $method === 'bearer'
                        ? $url
                        : "{$url}?key={$this->apiKey}";

                    if ($method === 'bearer') {
                        $http = $http->withHeaders(['Authorization' => "Bearer {$this->apiKey}"]);
                    }

                    $res = $http->post($endpoint, $body);

                    if ($res->successful()) {
                        $raw  = trim($res->json('candidates.0.content.parts.0.text') ?? '');
                        $raw  = preg_replace('/```json\s*|\s*```/', '', $raw);

                        if (preg_match('/\{.*\}/s', $raw, $m)) {
                            $data = json_decode($m[0], true);
                            if (is_array($data) && isset($data['overall_score'])) {
                                return $data;
                            }
                        }
                        $this->lastError = "Model {$model} returned unparseable response.";
                        $this->allErrors[] = "{$model}/{$method}: unparseable response — raw start: " . substr($raw, 0, 150);
                    } else {
                        $errBody = $res->json('error.message') ?? substr($res->body(), 0, 300);
                        $this->lastError = "Model {$model}/{$method} HTTP {$res->status()}: {$errBody}";
                        $this->allErrors[] = "{$model}/{$method}: HTTP {$res->status()} - {$errBody}";
                        Log::warning('Resume Gemini error', ['model' => $model, 'method' => $method, 'status' => $res->status(), 'body' => $errBody]);
                    }
                } catch (\Exception $e) {
                    $this->lastError = "Model {$model}/{$method} exception: " . $e->getMessage();
                    $this->allErrors[] = "{$model}/{$method}: exception - " . $e->getMessage();
                    Log::warning('Resume Gemini exception', ['model' => $model, 'error' => $e->getMessage()]);
                }
            }
        }

        // Report the FIRST failure (the ?key= attempt) as the headline error —
        // that's the one that reflects the real problem with the key/project/API.
        if (!empty($this->allErrors)) {
            $this->lastError = $this->allErrors[0];
        }

        return null;
    }

    // ────────────────────────────────────────────────────────────
    //  Build analysis prompt
    // ────────────────────────────────────────────────────────────
    private function buildPrompt(string $role): string
    {
        return "You are an expert HR consultant and resume reviewer.
Analyse this resume for a '{$role}' position.
Return ONLY a valid JSON object (no markdown, no extra text):

{
  \"overall_score\": <integer 0-100>,
  \"overall_grade\": \"<Excellent|Good|Average|Needs Improvement>\",
  \"summary\": \"<2-3 sentence overall assessment>\",
  \"sections\": {
    \"contact_info\":    { \"score\": <0-100>, \"status\": \"<Good|Missing|Incomplete>\", \"feedback\": \"<feedback>\" },
    \"work_experience\": { \"score\": <0-100>, \"status\": \"<Good|Missing|Weak>\",       \"feedback\": \"<feedback>\" },
    \"education\":       { \"score\": <0-100>, \"status\": \"<Good|Missing|Incomplete>\", \"feedback\": \"<feedback>\" },
    \"skills\":          { \"score\": <0-100>, \"status\": \"<Good|Missing|Weak>\",        \"feedback\": \"<feedback>\" },
    \"projects\":        { \"score\": <0-100>, \"status\": \"<Good|Missing|Weak>\",        \"feedback\": \"<feedback>\" },
    \"formatting\":      { \"score\": <0-100>, \"status\": \"<Good|Fair|Poor>\",           \"feedback\": \"<feedback>\" }
  },
  \"strengths\":        [\"<strength 1>\", \"<strength 2>\", \"<strength 3>\"],
  \"improvements\":     [\"<improvement 1>\", \"<improvement 2>\", \"<improvement 3>\"],
  \"keywords_missing\": [\"<keyword 1>\", \"<keyword 2>\", \"<keyword 3>\", \"<keyword 4>\"],
  \"ats_score\":        <integer 0-100>,
  \"ats_feedback\":     \"<ATS compatibility feedback>\",
  \"role_fit\":         <integer 0-100>,
  \"role_fit_feedback\":\"<role fit feedback for {$role}>\"
}

Be specific and honest. Return ONLY the JSON.";
    }

    // ────────────────────────────────────────────────────────────
    //  Extract text from DOCX (built-in PHP ZipArchive)
    // ────────────────────────────────────────────────────────────
    private function extractDocxText(string $path): string
    {
        try {
            $zip = new \ZipArchive();
            if ($zip->open($path) === true) {
                $xml = $zip->getFromName('word/document.xml');
                $zip->close();
                if ($xml) {
                    $text = str_replace(['</w:p>', '</w:br>', '</w:tr>'], "\n", $xml);
                    return preg_replace('/\s+/', ' ', trim(strip_tags($text)));
                }
            }
        } catch (\Exception $e) {
            Log::warning('DOCX extraction: ' . $e->getMessage());
        }
        return '';
    }

    // ────────────────────────────────────────────────────────────
    //  Save to DB
    // ────────────────────────────────────────────────────────────
    private function saveAnalysis($user, string $filename, string $role, array $analysis): void
    {
        try {
            DB::table('resume_analyses')->insert([
                'user_id'       => $user->id,
                'filename'      => $filename,
                'role'          => $role,
                'overall_score' => $analysis['overall_score'] ?? 0,
                'summary'       => $analysis['summary'] ?? '',
                'result'        => json_encode($analysis),
                'created_at'    => now(),
                'updated_at'    => now(),
            ]);
        } catch (\Exception $e) {
            Log::warning('Save resume analysis: ' . $e->getMessage());
        }
    }
}