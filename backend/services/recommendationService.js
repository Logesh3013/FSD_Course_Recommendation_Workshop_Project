/**
 * Shared scoring: matching tags + (averageRating / 5), sorted descending.
 */

export function scoreCourse(userInterestSet, course) {
  const courseTags = [
    ...new Set((course.tags || []).map((t) => String(t).toLowerCase())),
  ];
  let matches = 0;
  for (const tag of courseTags) {
    if (userInterestSet.has(tag)) matches += 1;
  }
  const ratingPart = (Number(course.averageRating) || 0) / 5;
  return matches + ratingPart;
}

/**
 * @param {string[]} interests
 * @param {object[]} allCourses - lean course docs
 * @param {number} limit
 */
export function buildRecommendations(interests, allCourses, limit) {
  const interestSet = new Set(interests.map((i) => String(i).toLowerCase()));
  const scored = allCourses.map((c) => ({
    course: c,
    score: scoreCourse(interestSet, c),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => ({
    ...s.course,
    recommendationScore: Math.round(s.score * 1000) / 1000,
  }));
}

export function topRatedSlice(courses, limit) {
  return [...courses]
    .sort((a, b) => {
      const ar = Number(a.averageRating) || 0;
      const br = Number(b.averageRating) || 0;
      if (br !== ar) return br - ar;
      return (b.reviewCount || 0) - (a.reviewCount || 0);
    })
    .slice(0, limit);
}

export function trendingSlice(courses, limit) {
  return [...courses]
    .sort((a, b) => {
      const ac = a.reviewCount || 0;
      const bc = b.reviewCount || 0;
      if (bc !== ac) return bc - ac;
      return (Number(b.averageRating) || 0) - (Number(a.averageRating) || 0);
    })
    .slice(0, limit);
}
