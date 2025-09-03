<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // Tampilkan form login (jika Anda menggunakan blade)
    public function index()
    {
        return view('login'); // sesuaikan view Anda
    }

    // Login API (dipanggil oleh axios di login.js)
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
            'remember' => 'sometimes|boolean',
        ]);

        $username = $request->input('username');
        $password = $request->input('password');
        $remember = filter_var($request->input('remember', false), FILTER_VALIDATE_BOOLEAN);

        // cari pengguna berdasarkan username (atau email jika Anda ingin)
        $user = User::where('username', $username)->orWhere('email', $username)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json(['status' => false, 'message' => 'Login gagal: username atau password salah'], 401);
        }

        // generate token (pastikan helper generateJWT tersedia)
        $token = generateJWT($user, $remember ? 30 : 1);

        return response()->json([
            'status' => true,
            'token' => $token,
            'expires_in_days' => $remember ? 30 : 1,
            'role' => $user->role,
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'email' => $user->email,
                'name' => $user->name ?? null
            ]
        ], 200);
    }

    // Halaman dashboard admin (route yang Anda sebutkan)
    public function adminHome()
    {
        return view('admin.dashboard', [
            'title' => 'Dashboard'
        ]);
    }
}
