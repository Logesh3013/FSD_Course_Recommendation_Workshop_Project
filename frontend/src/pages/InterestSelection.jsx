import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { ALL_TAGS } from "../constants/tags.js";
import {
  getStoredUser,
  updateInterests,
  setSession,
  getStoredToken,
} from "../services/api.js";
import { writeDashboardCache } from "../services/dashboardCache.js";
import "./InterestSelection.css";

export default function InterestSelection() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const u = getStoredUser();
    if (!getStoredToken()) {
      navigate("/login", { replace: true });
      return;
    }
    if (u?.interests?.length) {
      setSelected(new Set(u.interests));
    }
    setLoading(false);
  }, [navigate]);

  function toggle(tag) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  }

  async function save() {
    const interests = [...selected];
    if (interests.length === 0) {
      setError("Pick at least one interest.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const data = await updateInterests(interests, { includeDashboard: true });
      const token = getStoredToken();
      setSession(token, data.user);
      if (
        data.recommendations &&
        data.topRated &&
        data.trending &&
        data.interests
      ) {
        writeDashboardCache(data.user.id, {
          interests: data.interests,
          recommendations: data.recommendations,
          topRated: data.topRated,
          trending: data.trending,
        });
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="interest-page">
        <header className="page-head">
          <h1>Your interests</h1>
          <p>
            Select topics you care about. We use these tags to score and rank course
            recommendations.
          </p>
        </header>

        <div className="tag-grid">
          {ALL_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`interest-tag ${selected.has(tag) ? "selected" : ""}`}
              onClick={() => toggle(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="interest-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate("/dashboard")}
            disabled={saving}
          >
            Skip for now
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save & continue"}
          </button>
        </div>
      </div>
    </Layout>
  );
}
