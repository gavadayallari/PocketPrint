import { apiFetch } from './api';
import type { AddressInput, UserProfile } from '../types';

interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    user: UserProfile;
    token?: string;
  };
}

export async function registerCustomerApi(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function loginUserApi(payload: {
  email: string;
  password: string;
}): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function logoutUserApi(): Promise<void> {
  await apiFetch<{ success: boolean }>('/auth/logout', {
    method: 'POST',
  });
}

export async function fetchCurrentUserApi(): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>('/auth/me');
  return res.data.user;
}

export async function updateProfileApi(payload: {
  name: string;
  phone?: string;
}): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>('/users/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await apiFetch<{ success: boolean }>('/users/password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function addAddressApi(payload: AddressInput): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>('/users/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function updateAddressApi(
  addressId: string,
  payload: AddressInput
): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>(`/users/addresses/${encodeURIComponent(addressId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function deleteAddressApi(addressId: string): Promise<UserProfile> {
  const res = await apiFetch<AuthResponse>(`/users/addresses/${encodeURIComponent(addressId)}`, {
    method: 'DELETE',
  });
  return res.data.user;
}

