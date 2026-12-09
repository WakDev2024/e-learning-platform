import { coverForCourse } from '../lib/covers';

export default function CourseThumbnail({ course, className = '', eager = false }) {
  return (
    <div className={`course-thumb ${className}`.trim()}>
      <img
        src={coverForCourse(course)}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </div>
  );
}
