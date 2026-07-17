<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Profile extends Model
{
    protected $table = 'profiles';
    protected $fillable = ['user_id', 'bio', 'skills', 'experience_level', 'target_role', 'profile_picture_url'];
    protected $casts = ['skills' => 'array'];
    public $timestamps = true;

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
