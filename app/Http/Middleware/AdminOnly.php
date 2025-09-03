<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use App\Models\user;

class AdminOnly
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $authHeader = $request->header('Authorization');

        if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Token tidak ditemukan.'
            ], 401);
        }

        $token = $matches[1];

        try {
            $key = env('JWT_SECRET');
            $decoded = \Firebase\JWT\JWT::decode($token, new Key($key, 'HS256'));

            $email = $decoded->email ?? null;
            if (!$email) {
                return response()->json(['status' => 'error', 'message' => 'Token tidak valid (email kosong).'], 401);
            }

            $user = User::where('email', $email)->first();

            if (!$user || $user->role !== 'admin') {
                return response()->json(['status' => 'error', 'message' => 'Akses hanya untuk admin.'], 403);
            }

            // optional: set authenticated user into request for later use
            $request->attributes->set('jwt_user', $user);

        } catch (\Firebase\JWT\ExpiredException $e) {
            return response()->json(['status' => 'error', 'message' => 'Token sudah kadaluarsa.'], 401);
        } catch (\Exception $e) {
            return response()->json(['status' => 'error', 'message' => 'Token tidak valid: ' . $e->getMessage()], 401);
        }

        return $next($request);
    }
}
