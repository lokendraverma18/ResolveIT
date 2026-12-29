export type UserRole = 'EMPLOYEE' | 'SUPPORT_AGENT' | 'ADMIN';

export interface User {
    id: number;
    fullName: string;
    email: string;
    role: UserRole;
    active: boolean;
    createdAt: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    tokenType: String;
    expiresIn: number;
}

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
}