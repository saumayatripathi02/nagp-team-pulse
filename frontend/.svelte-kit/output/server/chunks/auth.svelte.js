import { f as derived } from "./index.js";
class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
const API_URLS = {
  identity: "/api"
};
let onUnauthorized = null;
function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}
async function request(baseUrl, path, options = {}) {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...token ? { Authorization: `Bearer ${token}` } : {},
      ...headers
    }
  });
  if (res.status === 204) return void 0;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(res.status, data.error || `Request failed (${res.status})`, data.details);
  }
  return data;
}
const base = API_URLS.identity;
const identityApi = {
  login: (email, password) => request(base, "/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  }),
  register: (payload) => request(base, "/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  me: (token) => request(base, "/users/me", { token }),
  listUsers: (token) => request(base, "/users", { token }),
  updateUserRole: (token, userId, role) => request(base, `/users/${userId}/role`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ role })
  }),
  listTeams: (token) => request(base, "/teams", { token }),
  createTeam: (token, name) => request(base, "/teams", {
    method: "POST",
    token,
    body: JSON.stringify({ name })
  })
};
const STORAGE_KEY = "teampulse_token";
class AuthStore {
  token = null;
  user = null;
  ready = false;
  #isAuthenticated = derived(() => Boolean(this.token && this.user));
  get isAuthenticated() {
    return this.#isAuthenticated();
  }
  set isAuthenticated($$value) {
    return this.#isAuthenticated($$value);
  }
  #isManager = derived(() => this.user?.role === "manager" || this.user?.role === "admin");
  get isManager() {
    return this.#isManager();
  }
  set isManager($$value) {
    return this.#isManager($$value);
  }
  #isAdmin = derived(() => this.user?.role === "admin");
  get isAdmin() {
    return this.#isAdmin();
  }
  set isAdmin($$value) {
    return this.#isAdmin($$value);
  }
  constructor() {
    setUnauthorizedHandler(() => this.logout());
  }
  async init() {
    if (this.ready) return;
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (saved) {
      this.token = saved;
      try {
        this.user = await identityApi.me(saved);
      } catch {
        this.logout();
      }
    }
    this.ready = true;
  }
  async login(email, password) {
    const res = await identityApi.login(email, password);
    this.setSession(res.token, res.user);
  }
  async register(payload) {
    const res = await identityApi.register(payload);
    this.setSession(res.token, res.user);
  }
  setSession(token, user) {
    this.token = token;
    this.user = user;
    if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, token);
  }
  logout() {
    this.token = null;
    this.user = null;
    if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
  }
}
const auth = new AuthStore();
export {
  auth as a
};
