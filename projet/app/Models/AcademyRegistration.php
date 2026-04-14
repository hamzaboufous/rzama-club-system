<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademyRegistration extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'child_name', 'birth_date', 'position', 'level',
        'child_city', 'medical_notes', 'parent_phone', 'parent_address',
        'parent_relation', 'message', 'photo', 'status'
    ];

    protected $casts = [
        'birth_date' => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
