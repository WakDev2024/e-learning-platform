<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Enrollment\UpdateProgressRequest;
use App\Http\Resources\EnrollmentResource;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class EnrollmentController extends Controller
{
    public function enroll(Request $request, Course $course): JsonResponse
    {
        $student = $request->user();

        $existing = Enrollment::where('student_id', $student->id)
            ->where('course_id', $course->id)
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'You are already enrolled in this course.',
            ], Response::HTTP_CONFLICT);
        }

        $enrollment = DB::transaction(function () use ($student, $course): Enrollment {
            $enrollment = Enrollment::create([
                'student_id' => $student->id,
                'course_id' => $course->id,
                'enrolled_at' => now(),
                'progress' => 0,
            ]);

            // Simulate mock payment only for paid courses; free courses omit Payment.
            if ((float) $course->price > 0) {
                $payment = new Payment([
                    'enrollment_id' => $enrollment->id,
                    'amount' => $course->price,
                    'status' => Payment::STATUS_PENDING,
                ]);
                $payment->process();
            }

            // Keep cart tidy if the student enrolled directly from the course page.
            $student->cartItems()->where('course_id', $course->id)->delete();

            return $enrollment;
        });

        $enrollment->load(['course.teacher', 'payment']);

        return (new EnrollmentResource($enrollment))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function myCourses(Request $request): AnonymousResourceCollection
    {
        $enrollments = $request->user()
            ->enrollments()
            ->with([
                'course' => fn ($query) => $query
                    ->with('teacher')
                    ->withCount(['lessons', 'quizzes']),
                'payment',
            ])
            ->latest('enrolled_at')
            ->get();

        return EnrollmentResource::collection($enrollments);
    }

    public function updateProgress(UpdateProgressRequest $request, Enrollment $enrollment): EnrollmentResource|JsonResponse
    {
        if ($enrollment->student_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Forbidden. You can only update your own enrollment progress.',
            ], Response::HTTP_FORBIDDEN);
        }

        $enrollment->update([
            'progress' => (float) $request->validated('progress'),
        ]);

        $enrollment->load(['course.teacher', 'payment']);

        return new EnrollmentResource($enrollment);
    }
}
