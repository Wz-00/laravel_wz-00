<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\user;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('login', [
            'title' => 'login',
        ]);
    }
    public function login(Request $request)
    {
        $data = $request->only(['username', 'password', 'remember']);
        $remember = filter_var($request->input('remember'), FILTER_VALIDATE_BOOLEAN);
        
        $user = User::where('username', $data['username'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['status' => false, 'message' => 'Login gagal'], 401);
        }

        $token = generateJWT($user->username, $remember ? 30 : 1);

        return response()->json([
            'status' => true,
            'token' => $token,
            'expires_in_days' => $remember ? 30 : 1,
            'role' => $user->role,           // <-- penting untuk redirect client-side
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'name' => $user->name ?? null
            ]
        ]);
    }

    public function adminHome(){
        return view('admin/dashboard', [
            'title' => 'login',
        ]);
    }
}
