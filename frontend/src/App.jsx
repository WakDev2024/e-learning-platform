import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import CourseDetailPage from './pages/CourseDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyCoursesPage from './pages/student/MyCoursesPage';
import CoursePlayerPage from './pages/student/CoursePlayerPage';
import QuizPage from './pages/student/QuizPage';
import CartPage from './pages/student/CartPage';
import QuizHistoryPage from './pages/student/QuizHistoryPage';
import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage';
import CourseFormPage from './pages/teacher/CourseFormPage';
import ManageLessonsPage from './pages/teacher/ManageLessonsPage';
import CreateQuizPage from './pages/teacher/CreateQuizPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminCatalogPage from './pages/admin/AdminCatalogPage';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Routes */}
          <Route
            path="/my-courses"
            element={
              <ProtectedRoute roles={['student']}>
                <MyCoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:id/learn"
            element={
              <ProtectedRoute roles={['student']}>
                <CoursePlayerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quizzes/:id"
            element={
              <ProtectedRoute roles={['student']}>
                <QuizPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute roles={['student']}>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz-history"
            element={
              <ProtectedRoute roles={['student']}>
                <QuizHistoryPage />
              </ProtectedRoute>
            }
          />

          {/* Teacher Routes */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute roles={['teacher']}>
                <TeacherDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/new"
            element={
              <ProtectedRoute roles={['teacher']}>
                <CourseFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/:id/edit"
            element={
              <ProtectedRoute roles={['teacher']}>
                <CourseFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/:id/lessons"
            element={
              <ProtectedRoute roles={['teacher']}>
                <ManageLessonsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/:id/quizzes/new"
            element={
              <ProtectedRoute roles={['teacher']}>
                <CreateQuizPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminCoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/catalog"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminCatalogPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
