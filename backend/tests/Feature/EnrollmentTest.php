<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EnrollmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_enroll_in_paid_and_free_courses_and_cannot_duplicate(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $paidCourse = Course::create([
            'title' => 'Paid Course',
            'category' => 'Backend',
            'price' => 45.00,
            'teacher_id' => $teacher->id,
        ]);

        $freeCourse = Course::create([
            'title' => 'Free Course',
            'category' => 'Frontend',
            'price' => 0,
            'teacher_id' => $teacher->id,
        ]);

        Lesson::create([
            'title' => 'Lesson 1',
            'video_url' => 'https://www.youtube.com/embed/ysz5S6PUM-U',
            'position' => 1,
            'course_id' => $paidCourse->id,
        ]);

        Sanctum::actingAs($student);

        $paidResponse = $this->postJson("/api/courses/{$paidCourse->id}/enroll");
        $paidResponse->assertCreated()
            ->assertJsonPath('data.payment.amount', 45)
            ->assertJsonPath('data.payment.status', Payment::STATUS_COMPLETED);

        $freeResponse = $this->postJson("/api/courses/{$freeCourse->id}/enroll");
        $freeResponse->assertCreated()
            ->assertJsonPath('data.payment', null);

        // Duplicate enrollment must be rejected
        $this->postJson("/api/courses/{$paidCourse->id}/enroll")
            ->assertConflict();

        // Enrolled student can now access course lessons
        $this->getJson("/api/courses/{$paidCourse->id}/lessons")
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/my-courses')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_student_can_update_own_progress_only(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student1 = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $student2 = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $course = Course::create([
            'title' => 'Testing 101',
            'category' => 'QA',
            'price' => 0,
            'teacher_id' => $teacher->id,
        ]);

        $enrollment = Enrollment::create([
            'student_id' => $student1->id,
            'course_id' => $course->id,
            'enrolled_at' => now(),
            'progress' => 0,
        ]);

        Sanctum::actingAs($student1);
        $this->patchJson("/api/enrollments/{$enrollment->id}/progress", ['progress' => 75])
            ->assertOk()
            ->assertJsonPath('data.progress', 75);

        Sanctum::actingAs($student2);
        $this->patchJson("/api/enrollments/{$enrollment->id}/progress", ['progress' => 100])
            ->assertForbidden();
    }
}
