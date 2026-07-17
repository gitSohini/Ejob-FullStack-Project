<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PlansController extends Controller
{
    private function planCatalogue(): array
    {
        return [
            [
                'id'       => 'free',
                'name'     => 'Free',
                'price'    => 0,
                'period'   => '',
                'icon'     => '🌱',
                'badge'    => null,
                'tagline'  => 'Get started with no commitment',
                'limits'   => ['interviews_per_month' => 3, 'roles' => 2, 'history_days' => 7],
                'features' => [
                    ['text' => '3 mock interviews per month',   'included' => true],
                    ['text' => 'Basic AI feedback & scoring',    'included' => true],
                    ['text' => '2 job role tracks',              'included' => true],
                    ['text' => 'Session history (7 days)',        'included' => true],
                    ['text' => 'Detailed weak-area reports',     'included' => false],
                    ['text' => 'Unlimited interviews',           'included' => false],
                    ['text' => 'Download PDF report',            'included' => false],
                    ['text' => 'Priority support',               'included' => false],
                ],
            ],
            [
                'id'       => 'pro',
                'name'     => 'Pro',
                'price'    => 9.99,
                'period'   => '/month',
                'icon'     => '⚡',
                'badge'    => 'Most Popular',
                'tagline'  => 'Everything you need to ace interviews',
                'limits'   => ['interviews_per_month' => -1, 'roles' => 4, 'history_days' => -1],
                'features' => [
                    ['text' => 'Unlimited mock interviews',      'included' => true],
                    ['text' => 'Advanced AI feedback & scoring', 'included' => true],
                    ['text' => 'All 4 job role tracks',          'included' => true],
                    ['text' => 'Full session history',           'included' => true],
                    ['text' => 'Detailed weak-area reports',     'included' => true],
                    ['text' => 'Download PDF report',            'included' => true],
                    ['text' => 'Priority email support',         'included' => true],
                    ['text' => 'Team / multi-seat access',       'included' => false],
                ],
            ],
            [
                'id'       => 'enterprise',
                'name'     => 'Enterprise',
                'price'    => 29.99,
                'period'   => '/month',
                'icon'     => '🏢',
                'badge'    => 'Best Value',
                'tagline'  => 'For teams, bootcamps & hiring pipelines',
                'limits'   => ['interviews_per_month' => -1, 'roles' => 4, 'history_days' => -1],
                'features' => [
                    ['text' => 'Everything in Pro',              'included' => true],
                    ['text' => 'Up to 50 team seats',            'included' => true],
                    ['text' => 'Admin analytics dashboard',      'included' => true],
                    ['text' => 'Custom role & question sets',    'included' => true],
                    ['text' => 'Dedicated account manager',      'included' => true],
                    ['text' => 'SSO & SAML support',             'included' => true],
                    ['text' => 'SLA & uptime guarantee',         'included' => true],
                    ['text' => 'White-label branding (add-on)',  'included' => true],
                ],
            ],
        ];
    }

    // GET /api/plans
    public function index(Request $request)
    {
        $user        = $request->user();
        $currentPlan = $user?->plan ?? 'free';

        // Count interviews this month for usage info
        $interviewsThisMonth = 0;
        if ($user) {
            $interviewsThisMonth = DB::table('interview_sessions')
                ->where('user_id', $user->id)
                ->whereYear('created_at', now()->year)
                ->whereMonth('created_at', now()->month)
                ->count();
        }

        $catalogue = $this->planCatalogue();
        $plans = array_map(function ($plan) use ($currentPlan) {
            $plan['is_current'] = ($plan['id'] === $currentPlan);
            return $plan;
        }, $catalogue);

        $currentPlanData = collect($catalogue)->firstWhere('id', $currentPlan);
        $limit = $currentPlanData['limits']['interviews_per_month'] ?? 3;

        return response()->json([
            'plans'                 => $plans,
            'current_plan'          => $currentPlan,
            'interviews_this_month' => $interviewsThisMonth,
            'monthly_limit'         => $limit,
            'limit_reached'         => $limit !== -1 && $interviewsThisMonth >= $limit,
        ]);
    }

    // GET /api/plans/current
    public function current(Request $request)
    {
        $user = $request->user();
        $plan = $user->plan ?? 'free';

        $catalogue   = $this->planCatalogue();
        $planDetail  = collect($catalogue)->firstWhere('id', $plan);

        $interviewsThisMonth = DB::table('interview_sessions')
            ->where('user_id', $user->id)
            ->whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();

        $limit = $planDetail['limits']['interviews_per_month'] ?? 3;

        return response()->json([
            'current_plan'          => $plan,
            'detail'                => $planDetail,
            'interviews_this_month' => $interviewsThisMonth,
            'monthly_limit'         => $limit,
            'limit_reached'         => $limit !== -1 && $interviewsThisMonth >= $limit,
        ]);
    }

    // POST /api/plans/subscribe
    public function subscribe(Request $request)
    {
        $request->validate([
            'plan' => 'required|in:free,pro,enterprise',
        ]);

        $user        = $request->user();
        $newPlan     = $request->plan;
        $currentPlan = $user->plan ?? 'free';

        if ($currentPlan === $newPlan) {
            return response()->json(['message' => 'You are already on this plan.'], 422);
        }

        DB::table('users')->where('id', $user->id)->update([
            'plan'       => $newPlan,
            'updated_at' => now(),
        ]);

        $updatedUser = DB::table('users')->where('id', $user->id)->first();

        return response()->json([
            'message'      => 'Successfully subscribed to ' . ucfirst($newPlan) . ' plan.',
            'current_plan' => $newPlan,
            'user'         => $updatedUser,
        ]);
    }

    // GET /api/plans/usage  — interview usage for current month
    public function usage(Request $request)
    {
        $user = $request->user();
        $plan = $user->plan ?? 'free';

        $catalogue  = $this->planCatalogue();
        $planDetail = collect($catalogue)->firstWhere('id', $plan);
        $limit      = $planDetail['limits']['interviews_per_month'] ?? 3;

        $used = DB::table('interview_sessions')
            ->where('user_id', $user->id)
            ->whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();

        return response()->json([
            'plan'          => $plan,
            'used'          => $used,
            'limit'         => $limit,
            'remaining'     => $limit === -1 ? -1 : max(0, $limit - $used),
            'limit_reached' => $limit !== -1 && $used >= $limit,
        ]);
    }
}
