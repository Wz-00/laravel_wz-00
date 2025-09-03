<?php

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

if (!function_exists('generateJWT')) {
    /**
     * @param string $email
     * @param int $days token valid for X days (default 1)
     * @return string JWT token
     */
    function generateJWT(string $email, int $days = 1): string
    {
        $key = env('JWT_SECRET');
        $now = time();
        $exp = $now + ($days * 24 * 60 * 60);

        $payload = [
            'iss' => config('app.url') ?: 'yourdomain.com',
            'aud' => config('app.url') ?: 'yourdomain.com',
            'iat' => $now,
            'exp' => $exp,
            'email' => $email,
        ];

        return JWT::encode($payload, $key, 'HS256');
    }
}

if (!function_exists('verifyJWT')) {
    /**
     * @param string $token
     * @return object decoded payload
     * @throws \Exception when invalid/expired
     */
    function verifyJWT(string $token)
    {
        $key = env('JWT_SECRET');
        return JWT::decode($token, new Key($key, 'HS256'));
    }
}
