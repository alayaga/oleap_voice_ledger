import { request } from './client';
import type { LoginResponse } from '../types/auth';

// POST /api/auth/register
export function register(dto: {
  employee_id: string;
  name: string;
  phone: string;
  password: string;
  company?: string;
}) {
  return request<LoginResponse>('POST', '/auth/register', dto, false);
}

// POST /api/auth/login
export function login(employee_id: string, phone: string, password: string) {
  return request<LoginResponse>('POST', '/auth/login', { employee_id, phone, password }, false);
}

// POST /api/auth/login/sms
export function loginBySms(employee_id: string, phone: string, code: string) {
  return request<LoginResponse>('POST', '/auth/login/sms', { employee_id, phone, code }, false);
}

// POST /api/auth/sms/send
export function sendSmsCode(phone: string) {
  return request<null>('POST', '/auth/sms/send', { phone }, false);
}

// POST /api/auth/oauth/:platform
export function oauthLogin(platform: 'wechat' | 'dingtalk' | 'wework', code: string) {
  return request<LoginResponse>('POST', `/auth/oauth/${platform}`, { code }, false);
}

// POST /api/auth/logout
export function logout(refreshToken?: string) {
  return request<null>('POST', '/auth/logout', { refreshToken });
}

// POST /api/auth/refresh
export function refreshAccessToken(refreshToken: string) {
  return request<LoginResponse>('POST', '/auth/refresh', { refreshToken }, false);
}
