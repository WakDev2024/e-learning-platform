<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Quiz\StoreQuizRequest;
use App\Http\Requests\Quiz\SubmitQuizRequest;
use App\Http\Resources\QuizResource;
use App\Models\Course;
use App\Models\Quiz;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class QuizController extends Controller
{
    public function index(Course $course): AnonymousResourceCollection
    {
        Gate::authorize('accessContent', $course);

        $quizzes = $course->quizzes()
            ->with('questions.quiz.course')
            ->withCount('questions')
            ->get();

        return QuizResource::collection($quizzes);
    }

    public function show(Quiz $quiz): QuizResource
    {
        Gate::authorize('accessContent', $quiz->course);

        $quiz->load('questions.quiz.course')->loadCount('questions');

        return new QuizResource($quiz);
    }

    public function store(StoreQuizRequest $request, Course $course): JsonResponse
    {
        Gate::authorize('manageContent', $course);

        $data = $request->validated();

        $quiz = DB::transaction(function () use ($course, $data): Quiz {
            $quiz = $course->quizzes()->create([
                'title' => $data['title'],
            ]);

            foreach ($data['questions'] as $questionData) {
                $quiz->questions()->create([
                    'text' => $questionData['text'],
                    'options' => array_values($questionData['options']),
                    'correct_index' => (int) $questionData['correct_index'],
                ]);
            }

            return $quiz;
        });

        $quiz->load('questions.quiz.course')->loadCount('questions');

        return (new QuizResource($quiz))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function submit(SubmitQuizRequest $request, Quiz $quiz): JsonResponse
    {
        $student = $request->user();

        $isEnrolled = $quiz->course
            ->enrollments()
            ->where('student_id', $student->id)
            ->exists();

        if (! $isEnrolled) {
            return response()->json([
                'message' => 'You must be enrolled in this course to submit the quiz.',
            ], Response::HTTP_FORBIDDEN);
        }

        $quiz->load('questions');
        $result = $quiz->grade($request->validated('answers'));

        return response()->json([
            'data' => $result,
        ]);
    }
}
