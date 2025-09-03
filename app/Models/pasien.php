<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;

class pasien extends Model
{
    use HasFactory, Notifiable;
    protected $guarded = ['id'];

    public function hospital(){
        return $this->belongsTo(Hospital::class);
    }
}
