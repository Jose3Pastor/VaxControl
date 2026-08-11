// src/components/PrivateRoute.jsx
import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children, allowed }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Sem token ou sem usuário → manda pro login
  if (!token || !user) return <Navigate to="/" />;

  // Se a rota exigir tipos específicos:
  if (allowed && !allowed.includes(user.tipo)) {
    return <Navigate to="/dashboard" />; // funcionário tentando acessar rota do admin
  }

  return children;
}
