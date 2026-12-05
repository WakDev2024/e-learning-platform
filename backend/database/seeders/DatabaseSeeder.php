<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Coupon;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Payment;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with 1 admin, 2 teachers, 3 students,
     * and sample courses, lessons, quizzes, and enrollments.
     */
    public function run(): void
    {
        $password = Hash::make('password');

        // 1 Admin
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@elearning.test',
            'password' => $password,
            'role' => User::ROLE_ADMIN,
        ]);

        // 2 Teachers
        $teacher1 = User::create([
            'name' => 'Dr. Sarah Connor',
            'email' => 'teacher1@elearning.test',
            'password' => $password,
            'role' => User::ROLE_TEACHER,
        ]);

        $teacher2 = User::create([
            'name' => 'Prof. Alan Turing',
            'email' => 'teacher2@elearning.test',
            'password' => $password,
            'role' => User::ROLE_TEACHER,
        ]);

        // 3 Students
        $student1 = User::create([
            'name' => 'Alice Martin',
            'email' => 'student1@elearning.test',
            'password' => $password,
            'role' => User::ROLE_STUDENT,
        ]);

        $student2 = User::create([
            'name' => 'Bob Smith',
            'email' => 'student2@elearning.test',
            'password' => $password,
            'role' => User::ROLE_STUDENT,
        ]);

        User::create([
            'name' => 'Charlie Brown',
            'email' => 'student3@elearning.test',
            'password' => $password,
            'role' => User::ROLE_STUDENT,
        ]);

        // Categories
        $webDev = Category::resolveByName('Web Development');
        $dataScience = Category::resolveByName('Data Science');
        $design = Category::resolveByName('Design');

        // Sample courses for Teacher 1
        $laravelCourse = Course::create([
            'title' => 'Laravel REST APIs from Scratch',
            'description' => 'Build clean, secure REST APIs with Laravel, Eloquent ORM, Form Requests, Policies, and Sanctum authentication.',
            'category' => $webDev->name,
            'category_id' => $webDev->id,
            'price' => 49.99,
            'teacher_id' => $teacher1->id,
        ]);

        $reactCourse = Course::create([
            'title' => 'Modern React & Tailwind CSS',
            'description' => 'Master React hooks, React Router, Axios integration, and responsive UI design with Tailwind CSS.',
            'category' => $webDev->name,
            'category_id' => $webDev->id,
            'price' => 0.00,
            'teacher_id' => $teacher1->id,
        ]);

        // Sample courses for Teacher 2
        $pythonCourse = Course::create([
            'title' => 'Python for Data Analysis',
            'description' => 'Learn data cleaning, exploration, and visualization using Python, pandas, and real-world datasets.',
            'category' => $dataScience->name,
            'category_id' => $dataScience->id,
            'price' => 39.00,
            'teacher_id' => $teacher2->id,
        ]);

        $uxCourse = Course::create([
            'title' => 'UI/UX Design Fundamentals',
            'description' => 'Design intuitive user flows, wireframes, and accessible interfaces for web and mobile apps.',
            'category' => $design->name,
            'category_id' => $design->id,
            'price' => 0.00,
            'teacher_id' => $teacher2->id,
        ]);

        // Lessons for each course
        Lesson::insert([
            [
                'title' => 'Introduction to Laravel Routing & Controllers',
                'video_url' => 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                'position' => 1,
                'course_id' => $laravelCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Eloquent Relationships & Migrations',
                'video_url' => 'https://www.youtube.com/embed/ysz5S6PUM-U',
                'position' => 2,
                'course_id' => $laravelCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Sanctum Token Authentication',
                'video_url' => 'https://www.youtube.com/embed/jNQXAC9IVRw',
                'position' => 3,
                'course_id' => $laravelCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Components, Props, and State',
                'video_url' => 'https://www.youtube.com/embed/ysz5S6PUM-U',
                'position' => 1,
                'course_id' => $reactCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Routing and Fetching Data with Axios',
                'video_url' => 'https://www.youtube.com/embed/jNQXAC9IVRw',
                'position' => 2,
                'course_id' => $reactCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Working with DataFrames',
                'video_url' => 'https://www.youtube.com/embed/ysz5S6PUM-U',
                'position' => 1,
                'course_id' => $pythonCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Visual Hierarchy and Typography',
                'video_url' => 'https://www.youtube.com/embed/jNQXAC9IVRw',
                'position' => 1,
                'course_id' => $uxCourse->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // Sample Quiz for Laravel course
        $laravelQuiz = Quiz::create([
            'title' => 'Laravel Fundamentals Check',
            'course_id' => $laravelCourse->id,
        ]);

        Question::create([
            'quiz_id' => $laravelQuiz->id,
            'text' => 'Which package provides lightweight API token authentication in Laravel?',
            'options' => ['Laravel Sanctum', 'Laravel Cashier', 'Laravel Scout', 'Laravel Horizon'],
            'correct_index' => 0,
        ]);

        Question::create([
            'quiz_id' => $laravelQuiz->id,
            'text' => 'Which Artisan command runs all pending database migrations?',
            'options' => ['php artisan db:push', 'php artisan migrate', 'php artisan schema:sync', 'php artisan make:table'],
            'correct_index' => 1,
        ]);

        Question::create([
            'quiz_id' => $laravelQuiz->id,
            'text' => 'Where do you define request validation rules in a dedicated class?',
            'options' => ['API Resource', 'Policy', 'Form Request', 'Seeder'],
            'correct_index' => 2,
        ]);

        // Sample Quiz for React course
        $reactQuiz = Quiz::create([
            'title' => 'React Basics Quiz',
            'course_id' => $reactCourse->id,
        ]);

        Question::create([
            'quiz_id' => $reactQuiz->id,
            'text' => 'Which React hook is used to manage local component state?',
            'options' => ['useEffect', 'useState', 'useRef', 'useMemo'],
            'correct_index' => 1,
        ]);

        Question::create([
            'quiz_id' => $reactQuiz->id,
            'text' => 'Which library handles client-side navigation between pages in React?',
            'options' => ['Axios', 'Tailwind CSS', 'React Router', 'Vite'],
            'correct_index' => 2,
        ]);

        // Sample Enrollments (1 paid with Payment record, 1 free without Payment)
        $paidEnrollment = Enrollment::create([
            'student_id' => $student1->id,
            'course_id' => $laravelCourse->id,
            'enrolled_at' => now()->subDays(3),
            'progress' => 33.3,
        ]);

        Payment::create([
            'enrollment_id' => $paidEnrollment->id,
            'amount' => $laravelCourse->price,
            'status' => Payment::STATUS_COMPLETED,
        ]);

        Enrollment::create([
            'student_id' => $student2->id,
            'course_id' => $reactCourse->id,
            'enrolled_at' => now()->subDay(),
            'progress' => 50.0,
        ]);

        // Sample Coupons
        Coupon::create([
            'code' => 'WELCOME20',
            'discount_percent' => 20,
            'expires_at' => now()->addMonths(6),
            'is_active' => true,
        ]);

        Coupon::create([
            'code' => 'STUDENT50',
            'discount_percent' => 50,
            'expires_at' => now()->addMonths(3),
            'is_active' => true,
        ]);

        // Sample Quiz Attempt
        QuizAttempt::create([
            'student_id' => $student1->id,
            'quiz_id' => $laravelQuiz->id,
            'score' => 66.67,
            'correct_count' => 2,
            'total_questions' => 3,
            'passed' => true,
            'answers' => [],
            'submitted_at' => now()->subDays(2),
        ]);
    }
}
