import { useEffect, useState } from "react";
import Layout from "../components/Layout.jsx";
import CourseMasonry from "../components/CourseMasonry.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { getStoredUser, fetchRecommendations } from "../services/api.js";
import { readDashboardCache } from "../services/dashboardCache.js";
import "./Recommended.css";

export default function Recommended() {
  const user = getStoredUser();
  const [courses, setCourses] = useState([]);
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!user?.id) return undefined;

    setError("");

    const cached = readDashboardCache(user.id);
    if (cached && Array.isArray(cached.recommendations)) {
      setCourses(cached.recommendations);
      setInterests(cached.interests || user?.interests || []);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    fetchRecommendations(user.id, 24)
      .then((res) => {
        if (!cancelled) {
          setCourses(res.recommendations || []);
          setInterests(res.interests || []);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.response?.data?.message || e.message || "Failed to load");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return (
    <Layout>
      <div className="rec-page">
        <header className="page-head">
          <h1>Recommended for you</h1>
          <p className="rec-sub">Based on your interests and course ratings.</p>
          {interests.length > 0 && (
            <p className="interest-line">
              <strong>Your tags:</strong> {interests.join(", ")}
            </p>
          )}
        </header>

        {error && <p className="banner-error">{error}</p>}

        {loading ? (
          <LoadingSpinner label="Updating your list…" />
        ) : (
          <CourseMasonry courses={courses} showScore />
        )}
      </div>
    </Layout>
  );
}
