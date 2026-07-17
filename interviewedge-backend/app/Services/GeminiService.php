<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    protected string $apiKey;

    // All supported models to try in order (most available first)
    private array $models = [
        'gemini-flash-latest',   // auto-updating alias, always Google's current default Flash model
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
        'gemini-3.1-flash-lite',
    ];

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key');
    }

    // ════════════════════════════════════════════════════════════
    //  Core HTTP caller — tries API key param first, then Bearer
    // ════════════════════════════════════════════════════════════

    private function callGemini(string $prompt, array $genConfig, int $maxOutputTokens = 300): ?string
    {
        $baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
        $body    = [
            'contents'         => [['parts' => [['text' => $prompt]]]],
            'generationConfig' => array_merge(['maxOutputTokens' => $maxOutputTokens], $genConfig),
        ];

        foreach ($this->models as $model) {
            $endpoint = "{$baseUrl}/{$model}:generateContent";

            // ── Attempt 1: API key as query param (AIza... keys) ──
            try {
                $res = Http::timeout(30)
                    ->post("{$endpoint}?key={$this->apiKey}", $body);

                if ($res->successful()) {
                    $text = $res->json('candidates.0.content.parts.0.text');
                    if ($text && strlen(trim($text)) > 2) {
                        return trim($text);
                    }
                }
            } catch (\Exception $e) {
                // continue to Bearer attempt
            }

            // ── Attempt 2: Bearer token (AQ. / ya29. / OAuth keys) ──
            try {
                $res = Http::timeout(30)
                    ->withHeaders(['Authorization' => "Bearer {$this->apiKey}"])
                    ->post($endpoint, $body);

                if ($res->successful()) {
                    $text = $res->json('candidates.0.content.parts.0.text');
                    if ($text && strlen(trim($text)) > 2) {
                        return trim($text);
                    }
                } else {
                    Log::warning('Gemini Bearer attempt failed', [
                        'model'  => $model,
                        'status' => $res->status(),
                        'body'   => substr($res->body(), 0, 300),
                    ]);
                }
            } catch (\Exception $e) {
                Log::warning('Gemini exception', ['model' => $model, 'msg' => $e->getMessage()]);
            }
        }

        return null;
    }

    // ════════════════════════════════════════════════════════════
    //  Sections per role
    // ════════════════════════════════════════════════════════════

    public static function getSectionsForRole(string $role): array
    {
        return match(true) {
            str_contains($role, 'Frontend') => [
                'Introduction & Background',
                'HTML & CSS',
                'JavaScript',
                'React / Vue / Angular',
                'Performance & Best Practices',
            ],
            str_contains($role, 'Backend') => [
                'Introduction & Background',
                'PHP / Node / Python',
                'Database & SQL',
                'APIs & REST',
                'Security & Performance',
            ],
            str_contains($role, 'Fullstack') => [
                'Introduction & Background',
                'Frontend Skills',
                'Backend Skills',
                'Database & Architecture',
                'DevOps & Deployment',
            ],
            str_contains($role, 'HR') => [
                'Introduction & Background',
                'Communication Skills',
                'Teamwork & Collaboration',
                'Problem Solving Mindset',
                'Career Goals',
            ],
            default => [
                'Introduction & Background',
                'Technical Skills',
                'Problem Solving',
                'Projects & Experience',
                'Career Goals',
            ],
        };
    }

    // ════════════════════════════════════════════════════════════
    //  Generate a question
    // ════════════════════════════════════════════════════════════

    public function generateQuestion(string $role, string $section, int $qNum): string
    {
        $isHR = str_contains($role, 'HR');

        $prompt = $isHR
            ? "You are an experienced HR interviewer.
Generate exactly ONE behavioral interview question for the section: '{$section}'.
Rules:
- Ask about soft skills, communication, teamwork, or career topics only
- Do NOT ask technical questions
- Return ONLY the question text"

            : "You are a strict TECHNICAL interviewer for a '{$role}' position.
Generate exactly ONE technical question about '{$section}' (question #{$qNum}).
Rules:
- Must be specifically about '{$section}' for a '{$role}'
- For 'Introduction & Background': ask about experience with relevant technologies
- Do NOT ask HR/behavioral questions
- Return ONLY the question text";

        return $this->callGemini($prompt, ['temperature' => 0.8], 200)
            ?? $this->fallbackQuestion($role, $section);
    }

    // ════════════════════════════════════════════════════════════
    //  Evaluate an answer
    // ════════════════════════════════════════════════════════════

    public function evaluateAnswer(string $role, string $section, string $question, string $answer): array
    {
        // Strip markdown before sending
        $clean = strip_tags($answer);
        $clean = preg_replace('/```[\s\S]*?```/', '[code]', $clean);
        $clean = preg_replace('/[#*>`_~\[\]|\\\\]/', '', $clean);
        $clean = preg_replace('/\s+/', ' ', trim($clean));
        $shortAnswer = mb_strlen($clean) > 900 ? mb_substr($clean, 0, 900) . '...' : $clean;

        $prompt = "You are a strict and fair technical interviewer evaluating a {$role} candidate.

SECTION: {$section}
QUESTION: {$question}
CANDIDATE ANSWER: {$shortAnswer}

IMPORTANT RULES:
1. Judge purely on factual CORRECTNESS, not answer length
2. Short correct answer > long wrong answer
3. If the answer has wrong facts, score LOW even if long
4. If the answer is correct and complete, score HIGH even if brief

SCORING:
- 90-100: Excellent — fully correct, complete, with examples
- 70-89:  Good — mostly correct, minor gaps
- 50-69:  Average — partially correct, missing key points
- 20-49:  Poor — mostly wrong or very incomplete
- 0-19:   Very Poor — wrong, irrelevant, or gibberish

Respond ONLY with a valid JSON object starting with { and ending with }:
{\"score\":85,\"feedback\":\"Specific 2-sentence feedback.\",\"strengths\":\"What was correct.\",\"improvements\":\"What was wrong or missing.\"}";

        $defaults = [
            'feedback'     => 'Good attempt. Review the key concepts for this section.',
            'strengths'    => 'You attempted to answer the question.',
            'improvements' => 'Provide more specific and accurate technical details.',
        ];

        $score    = null;
        $aiGraded = false;

        $raw = $this->callGemini($prompt, ['temperature' => 0.1], 400);

        if ($raw) {
            // Strip markdown code fences
            $raw = preg_replace('/```json\s*|\s*```/', '', $raw);
            // Extract JSON object
            if (preg_match('/\{.*\}/s', $raw, $match)) {
                $parsed = json_decode($match[0], true);
                if (is_array($parsed) && isset($parsed['score']) && is_numeric($parsed['score'])) {
                    $score                    = max(0, min(100, (int) $parsed['score']));
                    $aiGraded                 = true;
                    $defaults['feedback']     = $parsed['feedback']     ?? $defaults['feedback'];
                    $defaults['strengths']    = $parsed['strengths']    ?? $defaults['strengths'];
                    $defaults['improvements'] = $parsed['improvements'] ?? $defaults['improvements'];
                }
            }
        }

        if (!$aiGraded) {
            $score                    = $this->heuristicScore($shortAnswer);
            $defaults['feedback']     = 'Your answer has been reviewed. Provide a detailed and accurate response to score higher.';
            $defaults['strengths']    = 'You attempted to answer the question.';
            $defaults['improvements'] = 'Try to include specific examples and accurate technical details in your answer.';
        }

        return [
            'score'        => $score,
            'grade'        => $this->scoreToGrade($score),
            'feedback'     => $defaults['feedback'],
            'strengths'    => $defaults['strengths'],
            'improvements' => $defaults['improvements'],
            'ai_graded'    => $aiGraded,
        ];
    }

    // ════════════════════════════════════════════════════════════
    //  Helpers
    // ════════════════════════════════════════════════════════════

    private function heuristicScore(string $answer): int
    {
        $len = mb_strlen(trim($answer));
        if ($len < 5)   return 5;
        if ($len < 40)  return 30;
        if ($len < 150) return 50;
        if ($len < 400) return 60;
        return 65;
    }

    private function scoreToGrade(int $score): string
    {
        if ($score >= 90) return 'Excellent';
        if ($score >= 70) return 'Good';
        if ($score >= 50) return 'Average';
        return 'Poor';
    }

    private function fallbackQuestion(string $role, string $section): string
    {
        $map = [
            'HTML & CSS'                   => 'Explain the difference between CSS Flexbox and Grid.',
            'JavaScript'                   => 'What is the difference between var, let, and const in JavaScript?',
            'React / Vue / Angular'        => 'Explain the React component lifecycle and when you would use useEffect.',
            'Performance & Best Practices' => 'What techniques do you use to improve frontend performance?',
            'PHP / Node / Python'          => 'Explain the difference between synchronous and asynchronous programming.',
            'Database & SQL'               => 'What is the difference between INNER JOIN and LEFT JOIN in SQL?',
            'APIs & REST'                  => 'What are the key principles of RESTful API design?',
            'Security & Performance'       => 'What are common web security vulnerabilities and how do you prevent them?',
            'Frontend Skills'              => 'How do you manage state in a large-scale frontend application?',
            'Backend Skills'               => 'Explain the MVC architecture pattern.',
            'Database & Architecture'      => 'What is the difference between SQL and NoSQL databases?',
            'DevOps & Deployment'          => 'What is CI/CD and how have you used it in your projects?',
            'Communication Skills'         => 'Describe a time you explained a complex topic to a non-technical person.',
            'Teamwork & Collaboration'     => 'Tell me about a time you worked in a team to solve a challenging problem.',
            'Problem Solving Mindset'      => 'Describe a difficult problem you faced and how you solved it.',
            'Career Goals'                 => 'Where do you see yourself professionally in the next three years?',
            'Introduction & Background'    => "Tell me about your background relevant to the {$role} role.",
        ];

        foreach ($map as $key => $question) {
            if (str_contains($section, $key) || str_contains($key, $section)) {
                return str_replace('{$role}', $role, $question);
            }
        }

        return "Describe your experience in {$section} as it relates to the {$role} position.";
    }
}