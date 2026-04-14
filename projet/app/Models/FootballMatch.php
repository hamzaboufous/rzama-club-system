<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FootballMatch extends Model
{
    use HasFactory;

    protected $table = 'matches';

    protected $fillable = [
        'opponent', 'venue', 'location', 'date', 'time',
        'status', 'score_home', 'score_away', 'competition',
        'home_logo',       // ← required
        'opponent_logo',   // ← required
         'is_home', 
    ];

    protected $casts = [
         'date' => 'date',
         'is_home' => 'boolean',
    ];
}
