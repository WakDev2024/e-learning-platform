<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['title', 'course_id'])]
class Quiz extends Model
{
    use HasFactory;

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(Question::class)->orderBy('id');
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }

    /**
     * Auto-grade a student's submitted answers map ([question_id => selected_index]).
     */
    public function grade(array $answers): array
    {
        $questions = $this->relationLoaded('questions')
            ? $this->questions
            : $this->questions()->get();

        $total = $questions->count();
        $correct = 0;
        $breakdown = [];

        foreach ($questions as $question) {
            $selected = array_key_exists($question->id, $answers)
                ? (int) $answers[$question->id]
                : null;
            $isCorrect = $selected !== null && $selected === (int) $question->correct_index;

            if ($isCorrect) {
                $correct++;
            }

            $breakdown[] = [
                'question_id' => $question->id,
                'selected_index' => $selected,
                'correct_index' => (int) $question->correct_index,
                'is_correct' => $isCorrect,
            ];
        }

        $percentage = $total > 0 ? round(($correct / $total) * 100, 2) : 0.0;

        return [
            'quiz_id' => $this->id,
            'correct_count' => $correct,
            'total_questions' => $total,
            'score' => $percentage,
            'passed' => $percentage >= 50.0,
            'breakdown' => $breakdown,
        ];
    }
}
