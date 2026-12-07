import axios from "axios";

/**
 * The only HTTP client the app uses. Auth headers are added here once login exists.
 */
const authFetch = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { "Content-Type": "application/json" }
});

export default authFetch;
