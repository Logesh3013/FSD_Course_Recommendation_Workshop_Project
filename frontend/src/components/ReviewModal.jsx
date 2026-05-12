import { useState } from "react";
import "./ReviewModal.css";

export default function ReviewModal({ course, onClose, onSubmit, error }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({ courseId: course._id, rating: Number(rating), comment });
      onClose();
    } catch {
      /* parent sets error message */
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <div className="modal">
        <h2 id="review-title">Review: {course.title}</h2>
        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>Rating (1–5)</span>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              disabled={saving}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} — {n === 5 ? "Excellent" : n >= 4 ? "Good" : n >= 3 ? "OK" : "Low"}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Comment (optional)</span>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you think?"
              disabled={saving}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Submit review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
