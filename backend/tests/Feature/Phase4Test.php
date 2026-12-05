<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Coupon;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase4Test extends TestCase
{
    use RefreshDatabase;

    public function test_categories_table_syncs_with_courses_and_admin_can_manage_categories(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);

        Sanctum::actingAs($admin);
        $catResponse = $this->postJson('/api/admin/categories', ['name' => 'Cloud Computing']);
        $catResponse->assertCreated()->assertJsonPath('data.slug', 'cloud-computing');
        $categoryId = $catResponse->json('data.id');

        Sanctum::actingAs($teacher);
        $courseResponse = $this->postJson('/api/courses', [
            'title' => 'AWS Essentials',
            'category' => 'Cloud Computing',
            'price' => 30,
        ]);
        $courseResponse->assertCreated()->assertJsonPath('data.category_id', $categoryId);

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonPath('data.0.courses_count', 1);

        Sanctum::actingAs($admin);
        $this->deleteJson("/api/admin/categories/{$categoryId}")->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $categoryId]);
    }

    public function test_student_cart_coupon_and_checkout_flow(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $cat = Category::resolveByName('Web Development');

        $paidCourse = Course::create([
            'title' => 'Full-Stack Laravel',
            'category' => $cat->name,
            'category_id' => $cat->id,
            'price' => 100.00,
            'teacher_id' => $teacher->id,
        ]);

        $freeCourse = Course::create([
            'title' => 'Git Basics',
            'category' => $cat->name,
            'category_id' => $cat->id,
            'price' => 0.00,
            'teacher_id' => $teacher->id,
        ]);

        Coupon::create([
            'code' => 'SAVE25',
            'discount_percent' => 25,
            'expires_at' => now()->addDays(10),
            'is_active' => true,
        ]);

        Coupon::create([
            'code' => 'EXPIRED10',
            'discount_percent' => 10,
            'expires_at' => now()->subDay(),
            'is_active' => true,
        ]);

        Sanctum::actingAs($student);

        $this->postJson('/api/cart', ['course_id' => $paidCourse->id])->assertCreated();
        $this->postJson('/api/cart', ['course_id' => $freeCourse->id])->assertCreated();

        // Duplicate in cart is rejected
        $this->postJson('/api/cart', ['course_id' => $paidCourse->id])->assertConflict();

        $this->getJson('/api/cart')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('subtotal', 100);

        $this->postJson('/api/coupons/validate', ['code' => 'EXPIRED10'])->assertUnprocessable();
        $this->postJson('/api/coupons/validate', ['code' => 'save25'])
            ->assertOk()
            ->assertJsonPath('data.discount_percent', 25);

        $checkoutResponse = $this->postJson('/api/checkout', ['coupon_code' => 'SAVE25']);
        $checkoutResponse->assertCreated()
            ->assertJsonPath('summary.subtotal', 100)
            ->assertJsonPath('summary.discount_amount', 25)
            ->assertJsonPath('summary.total', 75)
            ->assertJsonPath('summary.coupon_code', 'SAVE25');

        // Cart is cleared, both courses enrolled, 1 discounted payment created
        $this->getJson('/api/cart')->assertOk()->assertJsonCount(0, 'data');
        $this->assertDatabaseCount('enrollments', 2);
        $this->assertDatabaseHas('payments', [
            'amount' => 75.00,
            'coupon_code' => 'SAVE25',
            'status' => Payment::STATUS_COMPLETED,
        ]);
    }

    public function test_quiz_submission_records_attempt_history(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $course = Course::create([
            'title' => 'SQL Mastery',
            'category' => 'Databases',
            'price' => 0,
            'teacher_id' => $teacher->id,
        ]);

        $quiz = Quiz::create([
            'title' => 'SELECT Basics',
            'course_id' => $course->id,
        ]);

        $q1 = Question::create([
            'quiz_id' => $quiz->id,
            'text' => 'Which keyword filters rows?',
            'options' => ['WHERE', 'GROUP BY', 'ORDER BY'],
            'correct_index' => 0,
        ]);

        Enrollment::create([
            'student_id' => $student->id,
            'course_id' => $course->id,
            'enrolled_at' => now(),
            'progress' => 0,
        ]);

        Sanctum::actingAs($student);

        $this->postJson("/api/quizzes/{$quiz->id}/submit", [
            'answers' => [$q1->id => 0],
        ])->assertOk()->assertJsonPath('data.score', 100);

        $this->getJson('/api/my-quiz-attempts')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.quiz_id', $quiz->id)
            ->assertJsonPath('data.0.score', 100)
            ->assertJsonPath('data.0.passed', true);
    }
}
