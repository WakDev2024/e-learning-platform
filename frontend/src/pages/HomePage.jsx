import { useEffect, useState } from 'react';
import apiClient, { getErrorMessage } from '../api/client';
import CourseCard from '../components/CourseCard';
import Icon from '../components/Icon';

function CourseGridSkeleton() {
  return (
    <div className="grid-cards" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton skeleton-media" />
          <div className="skeleton-body">
            <div className="skeleton skeleton-line" style={{ width: '45%' }} />
            <div className="skeleton skeleton-line" style={{ width: '88%' }} />
            <div className="skeleton skeleton-line" style={{ width: '70%' }} />
            <div className="skeleton skeleton-line" style={{ width: '38%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const HERO_SHOTS = [
  { src: '/thumbnails/web.svg', alt: '' },
  { src: '/thumbnails/design.svg', alt: '' },
  { src: '/thumbnails/data.svg', alt: '' },
  { src: '/thumbnails/code.svg', alt: '' },
];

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

  function handleCategorySelect(category) {
    setSelectedCategory(category);
    fetchCourses(search, category);
  }

  function handleReset() {
    setSearch('');
    setSelectedCategory('');
    fetchCourses('', '');
  }

  const hasFilters = Boolean(search || selectedCategory);

  return (
    <div className="container stack-lg">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Nakhli Academy · Learn without limits</span>
            <h1 className="hero-title">
              Build skills that move your <span className="text-gradient">future</span> forward.
            </h1>

            <form className="hero-search" onSubmit={handleFilterSubmit}>
              <div className="search-field">
                <Icon name="search" size={18} />
                <input
                  type="search"
                  className="form-input"
                  placeholder="What do you want to learn today?"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search courses"
                />
              </div>
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => handleCategorySelect(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>

            {categories.length > 0 && (
              <div className="category-chips" role="group" aria-label="Popular categories">
                <button
                  type="button"
                  className={`chip ${!selectedCategory ? 'active' : ''}`}
                  onClick={() => handleCategorySelect('')}
                >
                  All courses
                </button>
                {categories.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => handleCategorySelect(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-collage">
              {HERO_SHOTS.map((shot, index) => (
                <div className="hero-shot" key={shot.src + index}>
                  <img src={shot.src} alt={shot.alt} />
                </div>
              ))}
            </div>
            <div className="hero-float-card hero-float-card--top">
              <span className="badge-dot" />
              New lessons added
            </div>
            <div className="hero-float-card hero-float-card--bottom">
              <Icon name="certificate" size={16} />
              Certificate-ready
            </div>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="stack-md catalogue-head">
        <div className="section-head">
          <div>
            <span className="eyebrow">Course catalogue</span>
            <h2 className="section-title">Explore our courses</h2>
          </div>
          <div className="row-gap">
            {!loading && (
              <span className="results-count">
                {courses.length} {courses.length === 1 ? 'course' : 'courses'}
                {selectedCategory ? ` in ${selectedCategory}` : ''}
              </span>
            )}
            {hasFilters && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
                Reset filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <CourseGridSkeleton />
        ) : courses.length === 0 ? (
          <div className="empty-state stack-md">
            <p>No courses match your current search or category filter.</p>
            <div>
              <button type="button" className="btn btn-primary" onClick={handleReset}>
                Clear filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid-cards stagger">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
