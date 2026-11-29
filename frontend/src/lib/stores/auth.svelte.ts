import { identityApi, type User } from '$lib/api/identity';
import { setUnauthorizedHandler } from '$lib/api/http';

const STORAGE_KEY = 'teampulse_token';

class AuthStore {
  token = $state<string | null>(null);
  user = $state<User | null>(null);
  ready = $state(false);

  isAuthenticated = $derived(Boolean(this.token && this.user));
  isManager = $derived(this.user?.role === 'manager' || this.user?.role === 'admin');
  isAdmin = $derived(this.user?.role === 'admin');

  constructor() {
    setUnauthorizedHandler(() => this.logout());
  }

  async init() {
    if (this.ready) return;
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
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

  async login(email: string, password: string) {
    const res = await identityApi.login(email, password);
    this.setSession(res.token, res.user);
  }

  async register(payload: { email: string; password: string; fullName: string }) {
    const res = await identityApi.register(payload);
    this.setSession(res.token, res.user);
  }

  private setSession(token: string, user: User) {
    this.token = token;
    this.user = user;
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, token);
  }

  logout() {
    this.token = null;
    this.user = null;
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
  }
}

export const auth = new AuthStore();
