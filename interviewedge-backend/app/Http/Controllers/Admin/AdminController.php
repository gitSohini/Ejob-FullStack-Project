<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    // GET /api/admin/stats
    public function stats()
    {
        $totalUsers    = DB::table('users')->where('role', 'user')->count();
        $activeUsers   = DB::table('users')->where('role', 'user')->where('status', 'active')->count();
        $disabledUsers = DB::table('users')->where('role', 'user')->where('status', 'disabled')->count();
        $proSubs       = DB::table('users')->where('role', 'user')->whereIn('plan', ['pro', 'enterprise'])->count();

        $totalSessions = DB::table('interview_sessions')->count();
        $todaySessions = DB::table('interview_sessions')
            ->whereDate('created_at', today())
            ->count();

        $freeSubs       = DB::table('users')->where('plan', 'free')->where('role', 'user')->count();
        $paidProSubs    = DB::table('users')->where('plan', 'pro')->where('role', 'user')->count();
        $enterpriseSubs = DB::table('users')->where('plan', 'enterprise')->where('role', 'user')->count();

        // Top roles
        $topRoles = DB::table('interview_sessions')
            ->select('role', DB::raw('count(*) as count'))
            ->groupBy('role')
            ->orderByDesc('count')
            ->limit(4)
            ->get();

        // Recent activity
        $recentActivity = DB::table('interview_sessions')
            ->join('users', 'interview_sessions.user_id', '=', 'users.id')
            ->select(
                'users.name as user_name',
                'interview_sessions.role',
                'interview_sessions.status',
                'interview_sessions.total_score',
                'interview_sessions.questions_answered',
                'interview_sessions.created_at'
            )
            ->orderByDesc('interview_sessions.created_at')
            ->limit(6)
            ->get()
            ->map(function ($item) {
                $avg = $item->questions_answered > 0
                    ? round($item->total_score / $item->questions_answered)
                    : null;
                return [
                    'user'   => $item->user_name,
                    'action' => "Completed {$item->role} interview",
                    'score'  => $item->status === 'completed' ? $avg . '%' : null,
                    'time'   => $item->created_at,
                ];
            });

        return response()->json([
            'total_users'     => $totalUsers,
            'active_users'    => $activeUsers,
            'disabled_users'  => $disabledUsers,
            'pro_subscribers' => $proSubs,
            'total_sessions'  => $totalSessions,
            'today_sessions'  => $todaySessions,
            'plan_breakdown'  => [
                'free'       => $freeSubs,
                'pro'        => $paidProSubs,
                'enterprise' => $enterpriseSubs,
            ],
            'top_roles'       => $topRoles,
            'recent_activity' => $recentActivity,
        ]);
    }

    // GET /api/admin/users
    public function users(Request $request)
    {
        $query = DB::table('users')
            ->where('role', 'user')
            ->select('id', 'name', 'email', 'role', 'status', 'plan', 'created_at');

        // Search
        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                  ->orWhere('email', 'like', $search);
            });
        }

        // Plan filter
        if ($request->filled('plan') && $request->plan !== 'all') {
            $query->where('plan', $request->plan);
        }

        // Status filter
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $users = $query->orderByDesc('created_at')->get()->map(function ($u) {
            // Attach session stats per user
            $sessions = DB::table('interview_sessions')
                ->where('user_id', $u->id)
                ->where('status', 'completed')
                ->get();

            $totalScore   = $sessions->sum('total_score');
            $totalAnswered = $sessions->sum('questions_answered');
            $avgScore     = $totalAnswered > 0 ? round($totalScore / $totalAnswered) : 0;

            return [
                'id'       => $u->id,
                'name'     => $u->name,
                'email'    => $u->email,
                'role'     => $u->role,
                'status'   => $u->status ?? 'active',
                'plan'     => $u->plan ?? 'free',
                'sessions' => $sessions->count(),
                'score'    => $avgScore,
                'joined'   => $u->created_at,
            ];
        });

        return response()->json($users);
    }

    // PATCH /api/admin/users/{id}/toggle-status
    public function toggleStatus(int $id)
    {
        $user = DB::table('users')->where('id', $id)->where('role', 'user')->first();

        if (!$user) {
            return response()->json(['message' => 'User not found.'], 404);
        }

        $newStatus = ($user->status === 'active') ? 'disabled' : 'active';

        DB::table('users')->where('id', $id)->update([
            'status'     => $newStatus,
            'updated_at' => now(),
        ]);

        // If disabling, revoke all tokens so they're logged out immediately
        if ($newStatus === 'disabled') {
            DB::table('personal_access_tokens')
                ->where('tokenable_type', 'App\\Models\\User')
                ->where('tokenable_id', $id)
                ->delete();
        }

        return response()->json([
            'message' => $newStatus === 'active' ? 'User enabled successfully.' : 'User disabled successfully.',
            'status'  => $newStatus,
            'user_id' => $id,
        ]);
    }

    // PATCH /api/admin/users/{id}/plan
    public function updatePlan(Request $request, int $id)
    {
        $request->validate([
            'plan' => 'required|in:free,pro,enterprise',
        ]);

        $user = DB::table('users')->where('id', $id)->where('role', 'user')->first();

        if (!$user) {
            return response()->json(['message' => 'User not found.'], 404);
        }

        DB::table('users')->where('id', $id)->update([
            'plan'       => $request->plan,
            'updated_at' => now(),
        ]);

        return response()->json([
            'message' => 'User plan updated to ' . $request->plan,
            'plan'    => $request->plan,
        ]);
    }
}
