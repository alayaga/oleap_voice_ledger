// 与后端 d:\the OPC project\oleap_voice_signin\src\types\index.ts 保持一致

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserInfo {
  id: number;
  employee_id: string;
  name: string;
  phone: string;
  avatar: string | null;
  company: string | null;
  role: string;
  status: number; // 1=正常, 0=锁定
  wechat_openid: string | null;
  dingtalk_openid: string | null;
  wework_openid: string | null;
}

export interface LoginResponse {
  token: TokenPair;
  userInfo: UserInfo;
}

export interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}
