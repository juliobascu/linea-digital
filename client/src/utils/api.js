import axios from 'axios';
import { API_BASE_URL } from './apiConfig';

const API_URL = API_BASE_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const register = (userData) => api.post('/auth/register', userData);
export const login = (credentials) => api.post('/auth/login', credentials);
export const getCurrentUser = () => api.get('/auth/me');

// Upload
export const uploadImage = (formData) => {
  const token = localStorage.getItem('token');
  return api.post('/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`
    }
  });
};

// Menus
export const getTodayMenus = () => api.get('/menus/today');
export const getMenuById = (id) => api.get(`/menus/${id}`);
export const createOrUpdateMenu = (menuData) => api.post('/menus', menuData);
export const getMyTodayMenu = () => api.get('/menus/my/today');
export const rateMenu = (menuId, stars) => api.post(`/menus/${menuId}/rate`, { stars });

// Subscriptions
export const getMySubscription = () => api.get('/subscriptions/my');
export const getSubscriptionPlans = () => api.get('/subscriptions/plans');
export const subscribe = (subscriptionData) => api.post('/subscriptions/subscribe', subscriptionData);
export const getMyPayments = () => api.get('/subscriptions/my/payments');
export const createMercadoPagoPreference = (plan) =>
  api.post('/subscriptions/mercadopago/preference', { plan });

// Admin
export const getAdminStats = () => api.get('/admin/stats');
export const getAdminUsers = () => api.get('/admin/users');
export const updateUserRole = (userId, role) => api.patch(`/admin/users/${userId}/role`, { role });
export const deleteUser = (userId) => api.delete(`/admin/users/${userId}`);
export const getAllSubscriptions = () => api.get('/subscriptions/all');
export const getAllPayments = () => api.get('/subscriptions/payments/all');
export const updatePaymentStatus = (paymentId, status) => api.patch(`/subscriptions/payments/${paymentId}/status`, { status });

// Advertisements
export const getActiveAdvertisement = () => api.get('/advertisements/active');
export const getAllAdvertisements = () => api.get('/advertisements/all');
export const getCarouselConfig = () => api.get('/advertisements/carousel/config');
export const updateCarouselConfig = (configData) => api.put('/advertisements/carousel/config', configData);
export const createAdvertisement = (formData) => {
  const token = localStorage.getItem('token');
  return api.post('/advertisements', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`
    }
  });
};
export const updateAdvertisement = (id, formData) => {
  const token = localStorage.getItem('token');
  return api.put(`/advertisements/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`
    }
  });
};
export const deleteAdvertisement = (id) => api.delete(`/advertisements/${id}`);

export default api;
