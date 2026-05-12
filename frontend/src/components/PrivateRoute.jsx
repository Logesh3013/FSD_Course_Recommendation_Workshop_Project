import { Navigate, useLocation } from "react-router-dom";
import { getStoredToken } from "../services/api.js";

export default function PrivateRoute({ children }) {
  const token = getStoredToken();
  const location = useLocation();
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}
