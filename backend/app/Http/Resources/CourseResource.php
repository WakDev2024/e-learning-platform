<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Course */
class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user('sanctum');

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category,
            'category_id' => $this->category_id,
            'price' => (float) $this->price,
            'teacher_id' => $this->teacher_id,
            'teacher' => new UserResource($this->whenLoaded('teacher')),
            'lessons_count' => $this->whenCounted('lessons'),
            'quizzes_count' => $this->whenCounted('quizzes'),
            'enrollments_count' => $this->whenCounted('enrollments'),
            'lessons' => LessonResource::collection($this->whenLoaded('lessons')),
            'quizzes' => QuizResource::collection($this->whenLoaded('quizzes')),
            'is_enrolled' => $this->when(
                $user !== null && $user->isStudent(),
                fn () => $this->enrollments()->where('student_id', $user->id)->exists()
            ),
            'in_cart' => $this->when(
                $user !== null && $user->isStudent(),
                fn () => $user->cartItems()->where('course_id', $this->id)->exists()
            ),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
