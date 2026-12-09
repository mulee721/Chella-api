/**
 * Decode JWT payload (no signature verification – client-side only).
 * Returns null if the token is missing or malformed.
 */
export function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function getToken() {
  return localStorage.getItem("accessToken");
}

export function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  return decodeToken(token);
}

export function logout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("username");
  localStorage.removeItem("userId");
  window.location.href = "/login";
}
