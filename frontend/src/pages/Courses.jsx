import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import CourseMasonry from "../components/CourseMasonry.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ReviewModal from "../components/ReviewModal.jsx";
import { ALL_TAGS } from "../constants/tags.js";
import {
  fetchCourses,
  fetchMyReviewedCourseIds,
  submitReview,
} from "../services/api.js";
import "./Courses.css";

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get("sort") || "";
  const tag = searchParams.get("tag") || "";
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalCourse, setModalCourse] = useState(null);
  const [reviewError, setReviewError] = useState("");
  const [reviewedIds, setReviewedIds] = useState(new Set());

  const params = useMemo(() => {
    const p = {};
    if (sort) p.sort = sort;
    if (tag) p.tag = tag;
    if (search.trim()) p.search = search.trim();
    return p;
  }, [sort, tag, search]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [cdata, mine] = await Promise.all([
          fetchCourses(params),
          fetchMyReviewedCourseIds(),
        ]);
        if (!cancelled) {
          setCourses(cdata.courses || []);
          setReviewedIds(new Set(mine.courseIds || []));
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.response?.data?.message || e.message || "Failed to load courses");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params]);

  function setTagFilter(next) {
    const nextParams = new URLSearchParams(searchParams);
    if (next) nextParams.set("tag", next);
    else nextParams.delete("tag");
    setSearchParams(nextParams);
  }

  function setSort(next) {
    const nextParams = new URLSearchParams(searchParams);
    if (next) nextParams.set("sort", next);
    else nextParams.delete("sort");
    setSearchParams(nextParams);
  }

  async function handleReviewSubmit(payload) {
    setReviewError("");
    try {
      await submitReview(payload);
      setReviewedIds((prev) => new Set([...prev, payload.courseId]));
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setReviewError(msg);
      throw err;
    }
  }

  return (
    <Layout>
      <div className="courses-page">
        <header className="page-head">
          <h1>All courses</h1>
          <p>Filter by tag, search, or sort. Rate courses you have taken.</p>
        </header>

        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            placeholder="Search title or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search courses"
          />
          <label className="toolbar-label">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="">Newest</option>
              <option value="top-rated">Top rated</option>
              <option value="trending">Trending</option>
            </select>
          </label>
        </div>

        <div className="tag-filters">
          <button
            type="button"
            className={!tag ? "mini-tag active" : "mini-tag"}
            onClick={() => setTagFilter("")}
          >
            All tags
          </button>
          {ALL_TAGS.map((t) => (
            <button
              key={t}
              type="button"
              className={tag === t ? "mini-tag active" : "mini-tag"}
              onClick={() => setTagFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {error && <p className="banner-error">{error}</p>}

        {loading ? (
          <LoadingSpinner label="Loading courses…" />
        ) : (
          <CourseMasonry
            courses={courses}
            onRate={(c) => {
              setModalCourse(c);
              setReviewError("");
            }}
            reviewedIds={reviewedIds}
          />
        )}

        {modalCourse && (
          <ReviewModal
            course={modalCourse}
            onClose={() => setModalCourse(null)}
            onSubmit={handleReviewSubmit}
            error={reviewError}
          />
        )}
      </div>
    </Layout>
  );
}
