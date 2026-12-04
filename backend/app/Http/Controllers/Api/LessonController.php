<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Lesson\StoreLessonRequest;
use App\Http\Requests\Lesson\UpdateLessonRequest;
use App\Http\Resources\LessonResource;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class LessonController extends Controller
{
    public function index(Course $course): AnonymousResourceCollection
    {
        Gate::authorize('accessContent', $course);

        return LessonResource::collection($course->lessons()->get());
    }

    public function store(StoreLessonRequest $request, Course $course): JsonResponse
    {
        Gate::authorize('manageContent', $course);

        $data = $request->validated();
        $nextPosition = ($course->lessons()->max('position') ?? 0) + 1;

        $lesson = $course->lessons()->create([
            'title' => $data['title'],
            'video_url' => $data['video_url'],
            'position' => $data['position'] ?? $nextPosition,
        ]);

        return (new LessonResource($lesson))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateLessonRequest $request, Lesson $lesson): LessonResource
    {
        Gate::authorize('manageContent', $lesson->course);

        $lesson->update($request->validated());

        return new LessonResource($lesson);
    }

    public function destroy(Lesson $lesson): JsonResponse
    {
        Gate::authorize('manageContent', $lesson->course);

        $lesson->delete();

        return response()->json([
            'message' => 'Lesson deleted successfully.',
        ]);
    }
}
