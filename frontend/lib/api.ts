'use client';

import axios from 'axios';

// Single source of truth for API base URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401 && typeof window !== 'undefined') {
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch {}
      // Optional: redirect to login
      // window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

export const sendContactMessage = async (formData: { name: string; email: string; subject: string; message: string; }) => {
  const res = await fetch(`${API_BASE_URL}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to send message');
  }
  return data;
};

export const getContactMessages = async () => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/contact`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch messages');
  }
  return data;
};

export const markMessageAsRead = async (messageId: string) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/contact/${messageId}/read`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to mark message as read');
  }
  return data;
};

export const deleteContactMessage = async (messageId: string) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/contact/${messageId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to delete message');
  }
  return data;
};