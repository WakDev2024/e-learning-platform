import { useEffect, useState } from 'react';
import apiClient, { getErrorMessage } from '../api/client';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchCourses(searchTerm = search, category = selectedCategory) {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (category) params.category = category;

      const response = await apiClient.get('/courses', { params });
      setCourses(response.data.data || []);
      if (Array.isArray(response.data.categories)) {
        setCategories(response.data.categories);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load courses.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCourses('', '');
  }, []);

  function handleFilterSubmit(e) {
    e.preventDefault();
    fetchCourses(search, selectedCategory);
  }

  function handleCategoryChange(e) {
    const nextCategory = e.target.value;
    setSelectedCategory(nextCategory);
    fetchCourses(search, nextCategory);
  }

  function handleReset() {
    setSearch('');
    setSelectedCategory('');
    fetchCourses('', '');
  }

  return (
    <div className="container">
      <section className="hero-banner">
        <h1>Explore Courses &amp; Build New Skills</h1>
        <p>
          Browse curated courses taught by instructors, watch structured video lessons, and test your understanding with auto-graded quizzes.
        </p>
      </section>

      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <input
          type="search"
          className="form-input"
          placeholder="Search courses by title, topic, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          value={selectedCategory}
          onChange={handleCategoryChange}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <div className="row-gap">
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {(search || selectedCategory) && (
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              Reset
            </button>
          )}
        </div>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading course catalogue..." />
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <p>No courses match your current search or category filter.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
