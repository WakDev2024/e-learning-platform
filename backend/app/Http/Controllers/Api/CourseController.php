<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Course\StoreCourseRequest;
use App\Http\Requests\Course\UpdateCourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Category;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class CourseController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Course::query()
            ->with('teacher')
            ->withCount(['lessons', 'quizzes', 'enrollments'])
            ->latest();

        if ($request->filled('category')) {
            $query->where('category', $request->string('category')->toString());
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', (int) $request->input('category_id'));
        }

        if ($request->filled('search')) {
            $term = $request->string('search')->toString();
            $query->where(function ($subQuery) use ($term): void {
                $subQuery->where('title', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%")
                    ->orWhere('category', 'like', "%{$term}%");
            });
        }

        if ($request->filled('teacher_id')) {
            $query->where('teacher_id', (int) $request->input('teacher_id'));
        }

        $categories = Category::query()->orderBy('name')->pluck('name');
        if ($categories->isEmpty()) {
            $categories = Course::query()->select('category')->distinct()->orderBy('category')->pluck('category');
        }

        return CourseResource::collection($query->get())
            ->additional(['categories' => $categories]);
    }

    public function show(Request $request, Course $course): CourseResource
    {
        $course->load('teacher')->loadCount(['lessons', 'quizzes', 'enrollments']);

        $user = $request->user('sanctum');
        if ($user && Gate::forUser($user)->allows('accessContent', $course)) {
            $course->load(['lessons', 'quizzes']);
        }

        return new CourseResource($course);
    }

    public function store(StoreCourseRequest $request): JsonResponse
    {
        Gate::authorize('create', Course::class);

        $data = $this->syncCategoryFields($request->validated());

        $course = Course::create([
            ...$data,
            'teacher_id' => $request->user()->id,
        ]);

        $course->load('teacher')->loadCount(['lessons', 'quizzes']);

        return (new CourseResource($course))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(UpdateCourseRequest $request, Course $course): CourseResource
    {
        Gate::authorize('update', $course);

        $data = $this->syncCategoryFields($request->validated());

        $course->update($data);
        $course->load('teacher')->loadCount(['lessons', 'quizzes']);

        return new CourseResource($course);
    }

    public function destroy(Course $course): JsonResponse
    {
        Gate::authorize('delete', $course);

        $course->delete();

        return response()->json([
            'message' => 'Course deleted successfully.',
        ]);
    }

    private function syncCategoryFields(array $data): array
    {
        if (! empty($data['category_id'])) {
            $category = Category::find($data['category_id']);
            if ($category) {
                $data['category'] = $category->name;
                $data['category_id'] = $category->id;
            }
        } elseif (! empty($data['category'])) {
            $category = Category::resolveByName($data['category']);
            $data['category'] = $category->name;
            $data['category_id'] = $category->id;
        }

        return $data;
    }
}
