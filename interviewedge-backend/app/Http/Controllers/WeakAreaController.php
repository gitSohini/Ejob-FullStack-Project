<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\GeminiService;

class WeakAreaController extends Controller
{
    public function __construct(protected GeminiService $gemini) {}

    // POST /api/weak-area-report
    public function generate(Request $request)
    {
        $request->validate(['session_id' => 'required|integer']);

        $session = DB::table('interview_sessions')
            ->where('id', $request->session_id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$session) return response()->json(['message' => 'Session not found'], 404);

        $questions = DB::table('questions')
            ->where('session_id', $request->session_id)
            ->get()->toArray();

        $qaData = array_map(fn($q) => [
            'question'    => $q->question,
            'user_answer' => $q->user_answer,
        ], $questions);

        $report = $this->gemini->weakAreaReport($session->job_role, $qaData);

        DB::table('interview_sessions')
            ->where('id', $request->session_id)
            ->update(['weak_area_report' => json_encode($report)]);

        return response()->json($report);
    }
}
