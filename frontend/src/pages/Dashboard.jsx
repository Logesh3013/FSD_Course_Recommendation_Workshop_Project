import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import CourseMasonry from "../components/CourseMasonry.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import {
  getStoredUser,
  fetchTopRated,
  fetchTrending,
  fetchRecommendations,
  createCourse,
} from "../services/api.js";
import { readDashboardCache } from "../services/dashboardCache.js";
import "./Dashboard.css";

export default function Dashboard() {
  const user = getStoredUser();
  const [top, setTop] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [loadingTop, setLoadingTop] = useState(true);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [errorRecs, setErrorRecs] = useState("");
  const [errorTop, setErrorTop] = useState("");
  const [errorTrending, setErrorTrending] = useState("");
  const [adminTitle, setAdminTitle] = useState("");
  const [adminTags, setAdminTags] = useState("");
  const [adminMsg, setAdminMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!user?.id) return undefined;

    setErrorRecs("");
    setErrorTop("");
    setErrorTrending("");

    const cached = readDashboardCache(user.id);
    if (
      cached &&
      Array.isArray(cached.recommendations) &&
      Array.isArray(cached.topRated) &&
      Array.isArray(cached.trending)
    ) {
      setRecs((cached.recommendations || []).slice(0, 4));
      setTop(cached.topRated || []);
      setTrending(cached.trending || []);
      setLoadingRecs(false);
      setLoadingTop(false);
      setLoadingTrending(false);
      return () => {
        cancelled = true;
      };
    }

    setLoadingRecs(true);
    setLoadingTop(true);
    setLoadingTrending(true);

    fetchRecommendations(user.id, 4)
      .then((data) => {
        if (!cancelled) setRecs(data.recommendations || []);
      })
      .catch((e) => {
        if (!cancelled) {
          setErrorRecs(e.response?.data?.message || e.message || "Failed to load");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRecs(false);
      });

    fetchTopRated(4)
      .then((data) => {
        if (!cancelled) setTop(data.courses || []);
      })
      .catch((e) => {
        if (!cancelled) {
          setErrorTop(e.response?.data?.message || e.message || "Failed to load");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTop(false);
      });

    fetchTrending(4)
      .then((data) => {
        if (!cancelled) setTrending(data.courses || []);
      })
      .catch((e) => {
        if (!cancelled) {
          setErrorTrending(e.response?.data?.message || e.message || "Failed to load");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTrending(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  async function handleAddCourse(e) {
    e.preventDefault();
    setAdminMsg("");
    const tags = adminTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    try {
      await createCourse({ title: adminTitle, description: "", tags });
      setAdminTitle("");
      setAdminTags("");
      setAdminMsg("Course added.");
    } catch (err) {
      setAdminMsg(err.response?.data?.message || err.message);
    }
  }

  return (
    <Layout>
      <div className="dashboard">
        <header className="dash-head">
          <h1>Hello, {user?.name || "learner"}</h1>
          <p className="dash-sub">
            Your interests:{" "}
            {user?.interests?.length
              ? user.interests.join(", ")
              : "none yet — set them on the Interests page."}
          </p>
        </header>

        {user?.role === "admin" && (
          <section className="admin-panel">
            <h2>Add course (admin)</h2>
            <form onSubmit={handleAddCourse} className="admin-form">
              <input
                placeholder="Title"
                value={adminTitle}
                onChange={(e) => setAdminTitle(e.target.value)}
                required
              />
              <input
                placeholder="Tags (comma-separated)"
                value={adminTags}
                onChange={(e) => setAdminTags(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </form>
            {adminMsg && <p className="admin-msg">{adminMsg}</p>}
          </section>
        )}

        <section className="dash-section">
          <div className="section-head">
            <h2>Recommended for you</h2>
            <Link to="/recommended" className="link-more">
              See all →
            </Link>
          </div>
          {errorRecs && <p className="banner-error">{errorRecs}</p>}
          {loadingRecs ? (
            <div className="section-loading">
              <LoadingSpinner label="Loading picks…" />
            </div>
          ) : (
            <CourseMasonry courses={recs} showScore />
          )}
        </section>

        <section className="dash-section">
          <div className="section-head">
            <h2>Top rated</h2>
            <Link to="/courses?sort=top-rated" className="link-more">
              Browse →
            </Link>
          </div>
          {errorTop && <p className="banner-error">{errorTop}</p>}
          {loadingTop ? (
            <div className="section-loading">
              <LoadingSpinner label="Loading…" />
            </div>
          ) : (
            <CourseMasonry courses={top} />
          )}
        </section>

        <section className="dash-section">
          <div className="section-head">
            <h2>Trending</h2>
            <span className="hint">By review count</span>
          </div>
          {errorTrending && <p className="banner-error">{errorTrending}</p>}
          {loadingTrending ? (
            <div className="section-loading">
              <LoadingSpinner label="Loading…" />
            </div>
          ) : (
            <CourseMasonry courses={trending} />
          )}
        </section>

        <div className="dash-links">
          <Link to="/courses" className="btn btn-primary">
            All courses
          </Link>
          <Link to="/interests" className="btn btn-ghost">
            Edit interests
          </Link>
        </div>
      </div>
    </Layout>
  );
}
