<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_and_teacher_can_register(): void
    {
        $studentResponse = $this->postJson('/api/register', [
            'name' => 'Student One',
            'email' => 'student@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'student',
        ]);

        $studentResponse->assertCreated()
            ->assertJsonPath('user.role', 'student')
            ->assertJsonStructure(['user' => ['id', 'name', 'email', 'role'], 'token']);

        $teacherResponse = $this->postJson('/api/register', [
            'name' => 'Teacher One',
            'email' => 'teacher@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'teacher',
        ]);

        $teacherResponse->assertCreated()
            ->assertJsonPath('user.role', 'teacher');
    }

    public function test_public_registration_rejects_admin_role(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Fake Admin',
            'email' => 'fakeadmin@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['role']);
    }

    public function test_user_can_login_and_fetch_profile_and_logout(): void
    {
        $user = User::factory()->create([
            'email' => 'alice@example.com',
            'password' => 'secret123',
            'role' => User::ROLE_STUDENT,
        ]);

        $this->postJson('/api/login', [
            'email' => 'alice@example.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized();

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'alice@example.com',
            'password' => 'secret123',
        ]);

        $loginResponse->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonStructure(['user', 'token']);

        $token = $loginResponse->json('token');

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'alice@example.com');

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        // Confirm token was deleted from personal_access_tokens.
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_unauthenticated_user_cannot_access_me(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }
}
