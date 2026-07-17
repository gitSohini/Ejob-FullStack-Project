<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\User;

class AuthController extends Controller
{
    // POST /api/register
    public function register(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $userId = DB::table('users')->insertGetId([
            'name'       => $request->name,
            'email'      => $request->email,
            'password'   => Hash::make($request->password),
            'role'       => 'user',
            'status'     => 'active',
            'plan'       => 'free',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $userRow   = DB::table('users')->where('id', $userId)->first();
        $userModel = User::find($userId);
        $token     = $userModel->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful',
            'user'    => $userRow,
            'token'   => $token,
        ], 201);
    }

    // POST /api/login
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $userRow = DB::table('users')->where('email', $request->email)->first();

        if (!$userRow || !Hash::check($request->password, $userRow->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email or password is incorrect.'],
            ]);
        }

        // Block disabled accounts
        if (isset($userRow->status) && $userRow->status === 'disabled') {
            return response()->json([
                'message' => 'Your account has been disabled. Please contact support.',
            ], 403);
        }

        $userModel = User::find($userRow->id);
        $userModel->tokens()->delete();
        $token = $userModel->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user'    => $userRow,
            'token'   => $token,
        ]);
    }

    // POST /api/logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }
}
