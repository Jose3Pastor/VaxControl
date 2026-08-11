// src/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3001/api", // URL do seu backend
});

// 🔑 Anexa o token JWT (se existir) em toda requisição.
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🔒 Intercepta erros para debug e trata sessão expirada.
API.interceptors.response.use(
  (res) => res,
  (err) => {
    // Token ausente/inválido/expirado → limpa a sessão e volta ao login.
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/") {
        window.location.assign("/");
      }
    }
    console.error("Erro na API:", err.response?.data || err.message);
    throw err;
  }
);

export default API;
