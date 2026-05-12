import { Link, Navigate } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import { getStoredToken } from "../services/api.js";
import "./Home.css";

export default function Home() {
  if (getStoredToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Layout>
      <section className="hero">
        <h1 className="hero-title">
          Learn what matches <em>your</em> goals
        </h1>
        <div className="hero-actions">
          <Link to="/login?mode=register" className="btn btn-primary">
            Get started
          </Link>
        </div>
      </section>
    </Layout>
  );
}
