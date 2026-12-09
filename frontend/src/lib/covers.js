const COVERS = {
  web: '/thumbnails/web.svg',
  code: '/thumbnails/code.svg',
  data: '/thumbnails/data.svg',
  design: '/thumbnails/design.svg',
};

const FALLBACK = [COVERS.web, COVERS.code, COVERS.data, COVERS.design];

export function coverForCourse(course) {
  const custom = course?.thumbnail_url || course?.image_url;
  if (custom) return custom;

  const category = String(course?.category || '').toLowerCase();
  const id = Number(course?.id) || 0;

  if (category.includes('data') || category.includes('python') || category.includes('science')) {
    return COVERS.data;
  }
  if (category.includes('design') || category.includes('ux') || category.includes('ui')) {
    return COVERS.design;
  }
  if (category.includes('web') || category.includes('react') || category.includes('laravel') || category.includes('code')) {
    return id % 2 === 0 ? COVERS.web : COVERS.code;
  }

  return FALLBACK[id % FALLBACK.length];
}
