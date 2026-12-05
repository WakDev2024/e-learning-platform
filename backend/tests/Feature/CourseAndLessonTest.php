<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CourseAndLessonTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalogue_filters_by_category_and_search(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);

        Course::create([
            'title' => 'Laravel Deep Dive',
            'description' => 'Backend mastery',
            'category' => 'Web Development',
            'price' => 29.99,
            'teacher_id' => $teacher->id,
        ]);

        Course::create([
            'title' => 'Python Analytics',
            'description' => 'Data notebooks',
            'category' => 'Data Science',
            'price' => 0,
            'teacher_id' => $teacher->id,
        ]);

        $this->getJson('/api/courses?category=Data+Science')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Python Analytics');

        $this->getJson('/api/courses?search=Laravel')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Laravel Deep Dive');
    }

    public function test_teacher_can_crud_own_course_but_not_another_teachers_course(): void
    {
        $owner = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $otherTeacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);

        Sanctum::actingAs($student);
        $this->postJson('/api/courses', [
            'title' => 'Blocked Course',
            'category' => 'Web',
            'price' => 10,
        ])->assertForbidden();

        Sanctum::actingAs($owner);
        $createResponse = $this->postJson('/api/courses', [
            'title' => 'PHP 8 Guide',
            'description' => 'Modern PHP',
            'category' => 'Web Development',
            'price' => 19.50,
        ]);

        $createResponse->assertCreated();
        $courseId = $createResponse->json('data.id');

        $this->putJson("/api/courses/{$courseId}", [
            'title' => 'PHP 8.5 Guide',
        ])->assertOk()->assertJsonPath('data.title', 'PHP 8.5 Guide');

        Sanctum::actingAs($otherTeacher);
        $this->putJson("/api/courses/{$courseId}", ['title' => 'Hijacked'])
            ->assertForbidden();
        $this->deleteJson("/api/courses/{$courseId}")
            ->assertForbidden();

        Sanctum::actingAs($owner);
        $this->deleteJson("/api/courses/{$courseId}")->assertOk();
        $this->assertDatabaseMissing('courses', ['id' => $courseId]);
    }

    public function test_teacher_owner_can_manage_lessons_and_unenrolled_student_is_blocked(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $otherTeacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $course = Course::create([
            'title' => 'React Course',
            'category' => 'Web Development',
            'price' => 0,
            'teacher_id' => $teacher->id,
        ]);

        Sanctum::actingAs($teacher);
        $lessonResponse = $this->postJson("/api/courses/{$course->id}/lessons", [
            'title' => 'Hooks Intro',
            'video_url' => 'https://www.youtube.com/embed/ysz5S6PUM-U',
        ]);
        $lessonResponse->assertCreated()->assertJsonPath('data.position', 1);
        $lessonId = $lessonResponse->json('data.id');

        $this->putJson("/api/lessons/{$lessonId}", [
            'title' => 'Hooks Deep Dive',
        ])->assertOk()->assertJsonPath('data.title', 'Hooks Deep Dive');

        Sanctum::actingAs($otherTeacher);
        $this->postJson("/api/courses/{$course->id}/lessons", [
            'title' => 'Unauthorized Lesson',
            'video_url' => 'https://example.com/video',
        ])->assertForbidden();

        Sanctum::actingAs($student);
        $this->getJson("/api/courses/{$course->id}/lessons")->assertForbidden();

        Sanctum::actingAs($teacher);
        $this->deleteJson("/api/lessons/{$lessonId}")->assertOk();
        $this->assertDatabaseMissing('lessons', ['id' => $lessonId]);
    }
}
