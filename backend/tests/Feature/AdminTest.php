<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_users_and_courses_and_non_admins_are_forbidden(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $course = Course::create([
            'title' => 'Sample Course',
            'category' => 'General',
            'price' => 15,
            'teacher_id' => $teacher->id,
        ]);

        Sanctum::actingAs($teacher);
        $this->getJson('/api/admin/users')->assertForbidden();
        $this->getJson('/api/admin/courses')->assertForbidden();

        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/users')->assertOk()->assertJsonCount(3, 'data');

        // Admin can create another admin account
        $newAdminResponse = $this->postJson('/api/admin/users', [
            'name' => 'Second Admin',
            'email' => 'admin2@example.com',
            'password' => 'password123',
            'role' => User::ROLE_ADMIN,
        ]);
        $newAdminResponse->assertCreated()->assertJsonPath('data.role', 'admin');

        // Admin can promote a student
        $this->putJson("/api/admin/users/{$student->id}", [
            'role' => User::ROLE_TEACHER,
        ])->assertOk()->assertJsonPath('data.role', 'teacher');

        // Admin cannot delete themselves
        $this->deleteJson("/api/admin/users/{$admin->id}")
            ->assertUnprocessable();

        // Admin can delete another user
        $this->deleteJson("/api/admin/users/{$student->id}")->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $student->id]);

        // Admin can list and delete any course
        $this->getJson('/api/admin/courses')->assertOk()->assertJsonCount(1, 'data');
        $this->deleteJson("/api/admin/courses/{$course->id}")->assertOk();
        $this->assertDatabaseMissing('courses', ['id' => $course->id]);
    }
}
