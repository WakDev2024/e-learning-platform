<?php

namespace App\Http\Requests\Lesson;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLessonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'video_url' => ['sometimes', 'required', 'url', 'max:2048'],
            'position' => ['sometimes', 'integer', 'min:1'],
        ];
    }
}
