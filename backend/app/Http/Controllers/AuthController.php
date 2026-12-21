<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('web')->once($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['The email or password is incorrect.'],
            ]);
        }

        /** @var User $user */
        $user = Auth::guard('web')->user();

        return response()->json([
            'token' => $user->createToken('Frontend')->accessToken,
            'user' => $user->only(['id', 'name', 'email']),
        ])->header('Cache-Control', 'no-store');
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()->only(['id', 'name', 'email'])]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $request->user()->token()->revoke();

        return response()->json(['message' => 'Signed out successfully.']);
    }
}
