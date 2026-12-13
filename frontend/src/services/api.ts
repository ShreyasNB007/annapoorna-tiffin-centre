import axios from 'axios';

import type {
  Office,
  Kitchen,
  Order,
  DashboardStats,
  SystemStatus,
  OrderInput,
  DemoOrderInput,
  ApiResponse
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export async function fetchOffices() {
  const response =
    await api.get<ApiResponse<Office[]>>('/offices');

  return response.data.data;
}

export async function fetchKitchenTotals(
  demo: boolean
) {
  const response =
    await api.get<ApiResponse<Kitchen[]>>(
      '/kitchens/totals',
      { params: { demo } }
    );

  return response.data.data;
}

export async function fetchOrders(demo: boolean) {
  const response =
    await api.get<ApiResponse<Order[]>>(
      '/orders/today',
      { params: { demo } }
    );

  return response.data.data;
}

export async function fetchDashboardStats(
  demo: boolean
) {
  const response =
    await api.get<ApiResponse<DashboardStats>>(
      '/dashboard/stats',
      { params: { demo } }
    );

  return response.data.data;
}

export async function fetchSystemStatus() {
  const response =
    await api.get<ApiResponse<SystemStatus>>(
      '/system/status'
    );

  return response.data.data;
}

export async function submitOrder(
  order: OrderInput
) {
  const response = await api.post('/orders', order);

  return response.data;
}

export async function submitDemoOrder(
  order: DemoOrderInput
) {
  const response = await api.post(
    '/demo/orders',
    order
  );

  return response.data;
}

export async function resetDemo() {
  const response = await api.post('/demo/reset');

  return response.data;
}

export function getErrorMessage(
  error: unknown
): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message
      || error.message
      || 'Unable to connect to the server';
  }

  return 'Something went wrong. Please try again.';
}

export default api;