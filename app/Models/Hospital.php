<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;

class Hospital extends Model
{
    use HasFactory, Notifiable;
    protected $guarded = ['id'];
    protected $table = 'hospitals';
    public function pasien(){
        return $this->hasMany(pasien::class, 'id_rs', 'id');
    }
}
