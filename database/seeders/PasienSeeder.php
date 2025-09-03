<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\pasien;
use App\Models\Hospital;

class PasienSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $hospitals = [
            [
                'nama_rs' => 'RS Santosa',
                'alamat' => 'Jl. Kebon Jati',
            ],
            [
                'nama_rs' => 'RSU Pindad',
                'alamat' => 'Jl. Papanggungan',
            ],
            [
                'nama_rs' => 'RSUP Dr. Hasan Sadikin',
                'alamat' => 'Jl. Pasteur',
            ],
        ];
        Hospital::insert($hospitals);
        $pasiens = [
            [
                'nama_pasien' => 'John Doe',
                'alamat' => 'Jl. Gatot Subroto',
                'no_telepon' => 62811222333,
                'id_rs' => 1
            ],       
            [
                'nama_pasien' => 'Alice',
                'alamat' => 'Jl. Naripan',
                'no_telepon' => 6281122233,
                'id_rs' => 1
            ],     
            [
                'nama_pasien' => 'Kevin',
                'alamat' => 'Jl. TamanSari',
                'no_telepon' => 6281122233,
                'id_rs' => 2
            ], 
        ];
        pasien::insert($pasiens);
    }
}
