<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\user;

class userSeeds extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            'name' => 'admin',
            'username' => 'admin',
            'email' => 'admin@mail.co',
            'role' => 'admin',
            'password' => bcrypt('admin123')
        ];
        user::insert($users);
    }
}
