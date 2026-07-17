<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InterviewSession extends Model
{
    protected $table = 'interview_sessions';
    protected $fillable = ['user_id', 'job_role', 'weak_area_report', 'total_questions', 'average_score'];
    public $timestamps = true;

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function questions()
    {
        return $this->hasMany(Question::class, 'session_id');
    }
}
