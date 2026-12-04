<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    /**
     * Teachers and admins can create courses.
     */
    public function create(User $user): bool
    {
        return $user->hasRole(User::ROLE_TEACHER, User::ROLE_ADMIN);
    }

    /**
     * Only the owning teacher or an admin can update a course.
     */
    public function update(User $user, Course $course): bool
    {
        return $user->isAdmin() || ($user->isTeacher() && $course->teacher_id === $user->id);
    }

    /**
     * Only the owning teacher or an admin can delete a course.
     */
    public function delete(User $user, Course $course): bool
    {
        return $this->update($user, $course);
    }

    /**
     * Only the teacher who owns the course can manage its lessons and quizzes.
     */
    public function manageContent(User $user, Course $course): bool
    {
        return $user->isTeacher() && $course->teacher_id === $user->id;
    }

    /**
     * Enrolled students, the course teacher, or admins can access lessons and quizzes.
     */
    public function accessContent(User $user, Course $course): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        if ($user->isTeacher() && $course->teacher_id === $user->id) {
            return true;
        }

        return $course->enrollments()->where('student_id', $user->id)->exists();
    }
}
