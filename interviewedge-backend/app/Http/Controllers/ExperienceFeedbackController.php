<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ExperienceFeedbackController extends Controller
{
    // ── Submit feedback about the user's experience with the app ────────
    // (Not to be confused with the AI's per-answer interview feedback.)
    public function store(Request $request)
    {
        $request->validate([
            'session_id' => 'nullable|integer|exists:interview_sessions,id',
            'rating'     => 'required|integer|min:1|max:5',
            'comments'   => 'nullable|string|max:2000',
        ]);

        $id = DB::table('experience_feedback')->insertGetId([
            'user_id'    => auth()->id(),
            'session_id' => $request->session_id,
            'rating'     => $request->rating,
            'comments'   => $request->comments,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'id'      => $id,
            'message' => 'Thanks for your feedback!',
        ], 201);
    }

    // ── Admin: list feedback so it isn't write-only ──────────────────────
    public function index()
    {
        $feedback = DB::table('experience_feedback')
            ->join('users', 'users.id', '=', 'experience_feedback.user_id')
            ->orderByDesc('experience_feedback.created_at')
            ->select(
                'experience_feedback.id',
                'experience_feedback.rating',
                'experience_feedback.comments',
                'experience_feedback.session_id',
                'experience_feedback.created_at',
                'users.name as user_name',
                'users.email as user_email'
            )
            ->get();

        return response()->json($feedback);
    }
     public function xyz()
     {
        echo "test";
     }
    
}
