const AUTH_TOKEN_KEY = "retailhub-admin-token";
const AUTH_EMAIL_KEY = "retailhub-admin-email";

export function setAuthToken(token: string, email: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_EMAIL_KEY, email);
}

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getAuthEmail(): string | null {
  return localStorage.getItem(AUTH_EMAIL_KEY);
}

export function isAuthenticated(): boolean {
  return !!getAuthToken();
}

export function logout() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_EMAIL_KEY);
}

export function getAuthHeader() {
  const token = getAuthToken();
  if (token) {
    return {
      Authorization: `Bearer ${token}`,
    };
  }
  return {};
}
