import { Link } from 'react-router-dom';

export default function CourseCard({ course }) {
  const isFree = Number(course.price) === 0;

  return (
    <article className="card card-hover">
      <div className="row-between">
        <span className="badge badge-primary">{course.category}</span>
        <span className={`badge ${isFree ? 'badge-success' : ''}`}>
          {isFree ? 'Free' : `$${Number(course.price).toFixed(2)}`}
        </span>
      </div>

      <h3 className="card-title">{course.title}</h3>

      <p className="card-description">
        {course.description || 'No description provided yet.'}
      </p>

      <div className="row-between muted">
        <span>By {course.teacher?.name || 'Instructor'}</span>
        <span>
          {course.lessons_count ?? 0} lessons · {course.quizzes_count ?? 0} quizzes
        </span>
      </div>

      <Link to={`/courses/${course.id}`} className="btn btn-secondary">
        View Course
      </Link>
    </article>
  );
}
