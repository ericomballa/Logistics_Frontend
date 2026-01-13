export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  agencyId?: string;
  isActive: boolean;
  createdAt: Date;
}

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  AGENT = 'AGENT',
  CLIENT = 'CLIENT'
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}