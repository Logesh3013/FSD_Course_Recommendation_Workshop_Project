import "./CourseCard.css";

/**
 * Card used in masonry grid — title, tags, rating, optional match score.
 */
export default function CourseCard({
  course,
  showScore = false,
  onRate,
  userReviewed = false,
}) {
  const stars = Math.round(course.averageRating || 0);
  return (
    <article className="course-card">
      <div className="course-card-inner">
        <h3 className="course-title">{course.title}</h3>
        {course.description && (
          <p className="course-desc">{course.description}</p>
        )}
        <div className="course-tags">
          {(course.tags || []).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
        <div className="course-meta">
          <div className="rating" title={`${course.averageRating?.toFixed(1) ?? 0} / 5`}>
            <span className="stars" aria-hidden>
              {"★".repeat(stars)}
              {"☆".repeat(5 - stars)}
            </span>
            <span className="rating-num">
              {(course.averageRating ?? 0).toFixed(1)}
            </span>
            {(course.reviewCount ?? 0) > 0 && (
              <span className="review-count">({course.reviewCount} reviews)</span>
            )}
          </div>
          {showScore && course.recommendationScore != null && (
            <span className="match-score">Match: {course.recommendationScore}</span>
          )}
        </div>
        {onRate && (
          <button
            type="button"
            className="btn-rate"
            onClick={() => onRate(course)}
            disabled={userReviewed}
          >
            {userReviewed ? "Review submitted" : "Rate & review"}
          </button>
        )}
      </div>
    </article>
  );
}
