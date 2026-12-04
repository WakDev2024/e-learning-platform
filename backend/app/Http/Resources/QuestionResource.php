<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Question */
class QuestionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $canViewAnswer = $user && (
            $user->isAdmin() ||
            ($this->relationLoaded('quiz') && $this->quiz->relationLoaded('course') && $this->quiz->course->teacher_id === $user->id)
        );

        return [
            'id' => $this->id,
            'quiz_id' => $this->quiz_id,
            'text' => $this->text,
            'options' => $this->options,
            // Only teachers who own the course or admins see the answer key.
            'correct_index' => $this->when($canViewAnswer, $this->correct_index),
        ];
    }
}
