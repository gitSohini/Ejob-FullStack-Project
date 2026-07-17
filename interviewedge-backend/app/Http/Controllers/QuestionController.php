<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\GeminiService;

class QuestionController extends Controller
{
    protected GeminiService $gemini;

    public function __construct(GeminiService $gemini)
    {
        $this->gemini = $gemini;
    }

    // ════════════════════════════════════════════════════════════
    //  OLD METHODS — রাখো (পুরানো routes এর জন্য)
    // ════════════════════════════════════════════════════════════

    public function index($sessionId)
    {
        $questions = DB::table('questions')
            ->where('session_id', $sessionId)
            ->orderBy('section_index')
            ->get();

        return response()->json($questions);
    }

    public function store(Request $request)
    {
        $request->validate([
            'session_id'   => 'required|integer',
            'question_text'=> 'required|string',
            'section'      => 'required|string',
        ]);

        $id = DB::table('questions')->insertGetId([
            'session_id'      => $request->session_id,
            'section'         => $request->section,
            'section_index'   => $request->section_index ?? 0,
            'question_number' => $request->question_number ?? 1,
            'question_text'   => $request->question_text,
            'created_at'      => now(),
            'updated_at'      => now(),
        ]);

        return response()->json(['id' => $id, 'message' => 'Question created.'], 201);
    }

    // ════════════════════════════════════════════════════════════
    //  NEW METHODS — AI Interview Flow
    // ════════════════════════════════════════════════════════════

    public function startInterview(Request $request)
    {
        $request->validate(['role' => 'required|string']);

        $role     = $request->role;
        $sections = GeminiService::getSectionsForRole($role);

        // AI generates first question
        $firstSection = $sections[0];
        $questionText = $this->gemini->generateQuestion($role, $firstSection, 1);

        // Save session
        $sessionId = DB::table('interview_sessions')->insertGetId([
            'user_id'               => auth()->id(),
            'role'                  => $role,
            'sections'              => json_encode($sections),
            'current_section_index' => 0,
            'total_score'           => 0,
            'questions_answered'    => 0,
            'status'                => 'active',
            'created_at'            => now(),
            'updated_at'            => now(),
        ]);

        // Save question
        $questionId = DB::table('questions')->insertGetId([
            'session_id'      => $sessionId,
            'section'         => $firstSection,
            'section_index'   => 0,
            'question_number' => 1,
            'question_text'   => $questionText,
            'created_at'      => now(),
            'updated_at'      => now(),
        ]);

        return response()->json([
            'session_id'      => $sessionId,
            'question_id'     => $questionId,
            'question_text'   => $questionText,
            'section'         => $firstSection,
            'section_index'   => 0,
            'total_sections'  => count($sections),
            'question_number' => 1,
        ]);
    }

    public function submitAnswer(Request $request)
    {
        $request->validate([
            'session_id'  => 'required|integer',
            'question_id' => 'required|integer',
            'answer'      => 'required|string|min:1',
        ]);

        $session  = DB::table('interview_sessions')->find($request->session_id);
        $question = DB::table('questions')->find($request->question_id);

        if (!$session || !$question) {
            return response()->json(['error' => 'Session or question not found.'], 404);
        }

        // AI evaluates answer
        $evaluation = $this->gemini->evaluateAnswer(
            $session->role,
            $question->section,
            $question->question_text,
            $request->answer
        );

        // Update question with evaluation
        DB::table('questions')->where('id', $question->id)->update([
            'user_answer'  => $request->answer,
            'score'        => $evaluation['score'],
            'grade'        => $evaluation['grade'],
            'feedback'     => $evaluation['feedback'],
            'strengths'    => $evaluation['strengths'],
            'improvements' => $evaluation['improvements'],
            'updated_at'   => now(),
        ]);

        // Update session
        $newTotal    = $session->total_score + $evaluation['score'];
        $newAnswered = $session->questions_answered + 1;
        $sections    = json_decode($session->sections, true);
        $nextIdx     = $session->current_section_index + 1;

        DB::table('interview_sessions')->where('id', $session->id)->update([
            'total_score'           => $newTotal,
            'questions_answered'    => $newAnswered,
            'current_section_index' => $nextIdx,
            'updated_at'            => now(),
        ]);

        // ── More sections? ──────────────────────────────────────
        if ($nextIdx < count($sections)) {
            $nextSection = $sections[$nextIdx];
            $nextQText   = $this->gemini->generateQuestion(
                $session->role, $nextSection, $nextIdx + 1
            );

            $nextQId = DB::table('questions')->insertGetId([
                'session_id'      => $session->id,
                'section'         => $nextSection,
                'section_index'   => $nextIdx,
                'question_number' => $nextIdx + 1,
                'question_text'   => $nextQText,
                'created_at'      => now(),
                'updated_at'      => now(),
            ]);

            return response()->json([
                'evaluation'  => $evaluation,
                'is_complete' => false,
                'next_question' => [
                    'question_id'     => $nextQId,
                    'question_text'   => $nextQText,
                    'section'         => $nextSection,
                    'section_index'   => $nextIdx,
                    'question_number' => $nextIdx + 1,
                ],
                'total_sections' => count($sections),
                'progress'       => $nextIdx,
            ]);
        }

        // ── Interview Complete ───────────────────────────────────
        DB::table('interview_sessions')->where('id', $session->id)->update([
            'status'     => 'completed',
            'updated_at' => now(),
        ]);

        $avg = $newAnswered > 0 ? round($newTotal / $newAnswered) : 0;

        return response()->json([
            'evaluation'   => $evaluation,
            'is_complete'  => true,
            'final_result' => [
                'total_score'    => $newTotal,
                'average_score'  => $avg,
                'total_sections' => count($sections),
                'grade'          => $this->overallGrade($avg),
            ],
        ]);
    }

    public function getHistory()
    {
        $sessions = DB::table('interview_sessions')
            ->where('user_id', auth()->id())
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($s) {
                $sections = json_decode($s->sections, true);
                $avg = $s->questions_answered > 0
                    ? round($s->total_score / $s->questions_answered)
                    : 0;
                return [
                    'session_id'     => $s->id,
                    'role'           => $s->role,
                    'status'         => $s->status,
                    'average_score'  => $avg,
                    'grade'          => $this->overallGrade($avg),
                    'total_sections' => count($sections),
                    'completed_at'   => $s->updated_at,
                ];
            });

        return response()->json($sessions);
    }

    public function getSessionDetail($sessionId)
    {
        $session = DB::table('interview_sessions')
            ->where('id', $sessionId)
            ->where('user_id', auth()->id())
            ->first();

        if (!$session) {
            return response()->json(['error' => 'Not found'], 404);
        }

        $questions = DB::table('questions')
            ->where('session_id', $sessionId)
            ->orderBy('section_index')
            ->get();

        return response()->json([
            'session'   => $session,
            'questions' => $questions,
        ]);
    }

    // ════════════════════════════════════════════════════════════
    //  HELPER
    // ════════════════════════════════════════════════════════════

    private function overallGrade(int $score): string
    {
        return match(true) {
            $score >= 90 => 'Excellent',
            $score >= 70 => 'Good',
            $score >= 50 => 'Average',
            default      => 'Needs Improvement',
        };
    }
}