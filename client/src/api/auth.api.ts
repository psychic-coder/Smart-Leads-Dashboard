import { axiosInstance } from './axiosInstance';
import { ApiResponse, AuthResponse, IUser } from '../types';

export async function registerApi(data: {
  name: string;
  email: string;
  password: string;
  role?: string;
}): Promise<AuthResponse> {
  const res = await axiosInstance.post<ApiResponse<AuthResponse>>('/auth/register', data);
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}

export async function loginApi(data: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await axiosInstance.post<ApiResponse<AuthResponse>>('/auth/login', data);
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}

export async function getMeApi(): Promise<IUser> {
  const res = await axiosInstance.get<ApiResponse<IUser>>('/auth/me');
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}
