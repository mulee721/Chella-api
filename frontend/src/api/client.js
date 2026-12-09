import axios from "axios";

const api = axios.create({
  // backend: NestJS on port 3000, global prefix "chella-api"
  baseURL: "http://localhost:3000/chella-api",
  headers: { "Content-Type": "application/json" },
});

export default api;
