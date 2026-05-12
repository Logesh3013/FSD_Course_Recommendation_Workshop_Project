import Masonry from "react-masonry-css";
import CourseCard from "./CourseCard.jsx";
import "./CourseMasonry.css";

const breakpointCols = {
  default: 3,
  1024: 2,
  640: 1,
};

/**
 * Pinterest-style masonry grid for courses.
 */
export default function CourseMasonry({
  courses,
  showScore = false,
  onRate,
  reviewedIds = new Set(),
}) {
  if (!courses?.length) {
    return <p className="empty-courses">No courses to show.</p>;
  }

  return (
    <Masonry
      breakpointCols={breakpointCols}
      className="course-masonry"
      columnClassName="course-masonry-col"
    >
      {courses.map((course) => (
        <CourseCard
          key={course._id}
          course={course}
          showScore={showScore}
          onRate={onRate}
          userReviewed={reviewedIds.has(course._id)}
        />
      ))}
    </Masonry>
  );
}
