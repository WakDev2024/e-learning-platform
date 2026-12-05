<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CourseResource;
use App\Http\Resources\EnrollmentResource;
use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = $request->user()
            ->cartItems()
            ->with('course.teacher')
            ->latest()
            ->get();

        $courses = $items->pluck('course')->filter();
        $subtotal = round($courses->sum(fn (Course $course) => (float) $course->price), 2);

        return response()->json([
            'data' => CourseResource::collection($courses),
            'subtotal' => $subtotal,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'course_id' => ['required', 'integer', 'exists:courses,id'],
        ]);

        $student = $request->user();
        $courseId = (int) $data['course_id'];

        $alreadyEnrolled = Enrollment::where('student_id', $student->id)
            ->where('course_id', $courseId)
            ->exists();

        if ($alreadyEnrolled) {
            return response()->json([
                'message' => 'You are already enrolled in this course.',
            ], Response::HTTP_CONFLICT);
        }

        $alreadyInCart = CartItem::where('student_id', $student->id)
            ->where('course_id', $courseId)
            ->exists();

        if ($alreadyInCart) {
            return response()->json([
                'message' => 'This course is already in your cart.',
            ], Response::HTTP_CONFLICT);
        }

        CartItem::create([
            'student_id' => $student->id,
            'course_id' => $courseId,
        ]);

        return response()->json([
            'message' => 'Course added to cart.',
        ], Response::HTTP_CREATED);
    }

    public function destroy(Request $request, Course $course): JsonResponse
    {
        $request->user()
            ->cartItems()
            ->where('course_id', $course->id)
            ->delete();

        return response()->json([
            'message' => 'Course removed from cart.',
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'coupon_code' => ['nullable', 'string', 'max:50'],
        ]);

        $student = $request->user();
        $cartItems = $student->cartItems()->with('course')->get();

        if ($cartItems->isEmpty()) {
            return response()->json([
                'message' => 'Your cart is empty.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $coupon = null;
        if (! empty($data['coupon_code'])) {
            $coupon = Coupon::where('code', strtoupper(trim($data['coupon_code'])))->first();
            if (! $coupon || ! $coupon->isValid()) {
                return response()->json([
                    'message' => 'This coupon code is invalid or has expired.',
                ], Response::HTTP_UNPROCESSABLE_ENTITY);
            }
        }

        $subtotal = 0.0;
        $total = 0.0;

        $enrollments = DB::transaction(function () use ($student, $cartItems, $coupon, &$subtotal, &$total) {
            $created = [];

            foreach ($cartItems as $item) {
                $course = $item->course;
                if (! $course) {
                    continue;
                }

                $alreadyEnrolled = Enrollment::where('student_id', $student->id)
                    ->where('course_id', $course->id)
                    ->exists();

                if ($alreadyEnrolled) {
                    continue;
                }

                $originalPrice = (float) $course->price;
                $finalPrice = $coupon ? $coupon->discountedPrice($originalPrice) : $originalPrice;

                $subtotal += $originalPrice;
                $total += $finalPrice;

                $enrollment = Enrollment::create([
                    'student_id' => $student->id,
                    'course_id' => $course->id,
                    'enrolled_at' => now(),
                    'progress' => 0,
                ]);

                if ($originalPrice > 0) {
                    $payment = new Payment([
                        'enrollment_id' => $enrollment->id,
                        'amount' => $finalPrice,
                        'coupon_code' => $coupon?->code,
                        'status' => Payment::STATUS_PENDING,
                    ]);
                    $payment->process();
                }

                $enrollment->load(['course.teacher', 'payment']);
                $created[] = $enrollment;
            }

            $student->cartItems()->delete();

            return $created;
        });

        $subtotal = round($subtotal, 2);
        $total = round($total, 2);

        return response()->json([
            'message' => 'Checkout completed successfully.',
            'enrollments' => EnrollmentResource::collection($enrollments),
            'summary' => [
                'subtotal' => $subtotal,
                'discount_amount' => round($subtotal - $total, 2),
                'total' => $total,
                'coupon_code' => $coupon?->code,
            ],
        ], Response::HTTP_CREATED);
    }
}
