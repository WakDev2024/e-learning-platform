<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class QuizTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_creates_quiz_and_enrolled_student_gets_auto_graded_score(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $student = User::factory()->create(['role' => User::ROLE_STUDENT]);
        $unenrolledStudent = User::factory()->create(['role' => User::ROLE_STUDENT]);

        $course = Course::create([
            'title' => 'Algorithms',
            'category' => 'CS',
            'price' => 0,
            'teacher_id' => $teacher->id,
        ]);

        Sanctum::actingAs($teacher);

        // Reject invalid correct_index out of bounds
        $this->postJson("/api/courses/{$course->id}/quizzes", [
            'title' => 'Invalid Quiz',
            'questions' => [
                [
                    'text' => '2 + 2 = ?',
                    'options' => ['3', '4'],
                    'correct_index' => 5,
                ],
            ],
        ])->assertUnprocessable();

        $createResponse = $this->postJson("/api/courses/{$course->id}/quizzes", [
            'title' => 'Module 1 Quiz',
            'questions' => [
                [
                    'text' => 'What is the time complexity of binary search?',
                    'options' => ['O(n)', 'O(log n)', 'O(n^2)'],
                    'correct_index' => 1,
                ],
                [
                    'text' => 'Which structure is FIFO?',
                    'options' => ['Stack', 'Queue'],
                    'correct_index' => 1,
                ],
            ],
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('data.questions.0.correct_index', 1);

        $quizId = $createResponse->json('data.id');
        $q1Id = $createResponse->json('data.questions.0.id');
        $q2Id = $createResponse->json('data.questions.1.id');

        Enrollment::create([
            'student_id' => $student->id,
            'course_id' => $course->id,
            'enrolled_at' => now(),
            'progress' => 0,
        ]);

        // Enrolled student sees questions WITHOUT correct_index
        Sanctum::actingAs($student);
        $studentQuizResponse = $this->getJson("/api/courses/{$course->id}/quizzes");
        $studentQuizResponse->assertOk();
        $this->assertArrayNotHasKey('correct_index', $studentQuizResponse->json('data.0.questions.0'));

        // Student submits 1 correct and 1 wrong answer => 50%
        $submitResponse = $this->postJson("/api/quizzes/{$quizId}/submit", [
            'answers' => [
                $q1Id => 1,
                $q2Id => 0,
            ],
        ]);

        $submitResponse->assertOk()
            ->assertJsonPath('data.correct_count', 1)
            ->assertJsonPath('data.total_questions', 2)
            ->assertJsonPath('data.score', 50)
            ->assertJsonPath('data.passed', true);

        // Unenrolled student cannot submit
        Sanctum::actingAs($unenrolledStudent);
        $this->postJson("/api/quizzes/{$quizId}/submit", [
            'answers' => [$q1Id => 1],
        ])->assertForbidden();
    }
}
