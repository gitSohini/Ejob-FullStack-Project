<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    protected $table = 'questions';
    protected $fillable = [
        'session_id',
        'question',
        'user_answer',
        'ai_feedback',
        'confidence_score',
        'strength_label'
    ];
    public $timestamps = true;

    public function session()
    {
        return $this->belongsTo(InterviewSession::class, 'session_id');
    }
}
