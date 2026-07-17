<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\GeminiService;

class SessionController extends Controller
{
    public function __construct(protected GeminiService $gemini) {}

    // GET /api/sessions
    public function index(Request $request)
    {
        $sessions = DB::table('interview_sessions')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($sessions);
    }

    // POST /api/sessions
    public function store(Request $request)
    {
        $request->validate([
            'job_role' => 'required|string|in:Frontend Developer,Backend Developer,Fullstack Developer,HR Round',
        ]);

        $sessionId = DB::table('interview_sessions')->insertGetId([
            'user_id'    => $request->user()->id,
            'job_role'   => $request->job_role,
            'created_at' => now(),
        ]);

        $questions = $this->gemini->generateQuestions($request->job_role);

        foreach ($questions as $q) {
            DB::table('questions')->insert([
                'session_id' => $sessionId,
                'question'   => $q,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $savedQuestions = DB::table('questions')
            ->where('session_id', $sessionId)
            ->get();

        return response()->json([
            'session_id' => $sessionId,
            'job_role'   => $request->job_role,
            'questions'  => $savedQuestions,
        ], 201);
    }

    // DELETE /api/sessions/{id}
    public function destroy(Request $request, int $id)
    {
        $session = DB::table('interview_sessions')
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$session) {
            return response()->json(['message' => 'Session not found'], 404);
        }

        DB::table('questions')->where('session_id', $id)->delete();
        DB::table('interview_sessions')->where('id', $id)->delete();

        return response()->json(['message' => 'Session deleted']);
    }
}
