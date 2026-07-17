<?php

namespace App\Models;

use Laravel\Sanctum\HasApiTokens;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table    = 'users';
    protected $fillable = ['name', 'email', 'password', 'role', 'status', 'plan'];
    protected $hidden   = ['password', 'remember_token'];

    protected $casts = [
        'password' => 'hashed',
    ];

    public function sessions()
    {
        return $this->hasMany(InterviewSession::class, 'user_id');
    }

    public function profile()
    {
        return $this->hasOne(Profile::class, 'user_id');
    }
}
