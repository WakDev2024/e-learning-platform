<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\QuizAttempt */
class QuizAttemptResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'quiz_id' => $this->quiz_id,
            'score' => (float) $this->score,
            'correct_count' => $this->correct_count,
            'total_questions' => $this->total_questions,
            'passed' => $this->passed,
            'submitted_at' => $this->submitted_at?->toISOString(),
            'quiz' => $this->whenLoaded('quiz', fn () => [
                'id' => $this->quiz->id,
                'title' => $this->quiz->title,
                'course_id' => $this->quiz->course_id,
                'course_title' => $this->quiz->relationLoaded('course') ? $this->quiz->course?->title : null,
            ]),
        ];
    }
}
