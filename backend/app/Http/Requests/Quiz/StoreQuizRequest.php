<?php

namespace App\Http\Requests\Quiz;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreQuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.text' => ['required', 'string'],
            'questions.*.options' => ['required', 'array', 'min:2'],
            'questions.*.options.*' => ['required', 'string', 'max:500'],
            'questions.*.correct_index' => ['required', 'integer', 'min:0'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $questions = $this->input('questions', []);
                if (! is_array($questions)) {
                    return;
                }

                foreach ($questions as $index => $question) {
                    $options = $question['options'] ?? [];
                    $correctIndex = $question['correct_index'] ?? null;

                    if (is_array($options) && is_numeric($correctIndex) && (int) $correctIndex >= count($options)) {
                        $validator->errors()->add(
                            "questions.{$index}.correct_index",
                            'The correct option index must match one of the provided options.'
                        );
                    }
                }
            },
        ];
    }
}
