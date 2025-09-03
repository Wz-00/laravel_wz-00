<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Support\Facades\Cache; // add this

if (!function_exists('generateJWT')) {
    function generateJWT($user, int $days = 1): string
    {
        $key = env('JWT_SECRET', 'your_secret_key');
        $now = time();
        $exp = $now + ($days * 24 * 60 * 60);

        $payload = [
            'iss' => config('app.url') ?: 'yourdomain.com',
            'aud' => config('app.url') ?: 'yourdomain.com',
            'iat' => $now,
            'exp' => $exp,
            'sub' => $user->id,
            'username' => $user->username ?? $user->email ?? null,
            'email' => $user->email ?? null,
            'role' => $user->role ?? null,
        ];

        return JWT::encode($payload, $key, 'HS256');
    }
}

if (!function_exists('verifyJWT')) {
    function verifyJWT(string $token)
    {
        $key = env('JWT_SECRET', 'your_secret_key');

        // quick check: blacklisted?
        if (Cache::has('jwt_blacklist:' . $token)) {
            throw new \Exception('Token has been revoked');
        }

        // decode (may throw)
        $decoded = JWT::decode($token, new Key($key, 'HS256'));

        // again check expiry just in case
        if (isset($decoded->exp) && $decoded->exp <= time()) {
            throw new \Exception('Token expired');
        }

        return $decoded;
    }
}
