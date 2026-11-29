import { API_URLS, request } from './http';

export type Role = 'employee' | 'manager' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  teamId: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

const base = API_URLS.identity;

export const identityApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>(base, '/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: { email: string; password: string; fullName: string; teamId?: string }) =>
    request<AuthResponse>(base, '/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: (token: string) => request<User>(base, '/users/me', { token }),

  listUsers: (token: string) => request<User[]>(base, '/users', { token }),

  updateUserRole: (token: string, userId: string, role: Role) =>
    request<User>(base, `/users/${userId}/role`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ role }),
    }),

  listTeams: (token: string) => request<Team[]>(base, '/teams', { token }),

  createTeam: (token: string, name: string) =>
    request<Team>(base, '/teams', {
      method: 'POST',
      token,
      body: JSON.stringify({ name }),
    }),
};
