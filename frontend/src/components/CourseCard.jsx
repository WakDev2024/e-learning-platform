import { Link } from 'react-router-dom';
import CourseThumbnail from './CourseThumbnail';
import Icon from './Icon';

export default function CourseCard({ course }) {
  const isFree = Number(course.price) === 0;
  const teacherName = course.teacher?.name || 'Instructor';
  const initial = teacherName.trim().charAt(0).toUpperCase() || 'I';

  return (
    <article className="card card-hover course-card">
      <Link
        to={`/courses/${course.id}`}
        className="course-card-media"
        aria-label={`View ${course.title}`}
      >
        <CourseThumbnail course={course} />
        <span className="course-card-category">{course.category || 'Course'}</span>
        <span className="course-card-play" aria-hidden="true">
          <Icon name="play" size={20} />
        </span>
        {isFree && <span className="course-card-ribbon">Free</span>}
      </Link>

      <div className="course-card-body">
        <h3 className="card-title course-card-title">
          <Link to={`/courses/${course.id}`}>{course.title}</Link>
        </h3>

        <p className="card-description course-card-desc">
          {course.description || 'No description provided yet.'}
        </p>

        <div className="course-card-instructor">
          <span className="avatar avatar-xs">{initial}</span>
          <span>By {teacherName}</span>
        </div>

        <div className="course-card-meta">
          <span>
            <Icon name="play" size={14} />
            {course.lessons_count ?? 0} lessons
          </span>
          <span>
            <Icon name="quiz" size={14} />
            {course.quizzes_count ?? 0} quizzes
          </span>
        </div>

        <div className="course-card-footer">
          <span className={`course-price ${isFree ? 'is-free' : ''}`}>
            {isFree ? 'Free' : `$${Number(course.price).toFixed(2)}`}
          </span>
          <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm">
            View course
            <Icon name="arrow" size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
