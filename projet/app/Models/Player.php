<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Player extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'age',
        'position',
        'jersey_number',
        'nationality',
        'previous_club',
        'salary',
        'bonus_per_match',
        'photo',
        'status',  // ← Added status field
    ];
}
