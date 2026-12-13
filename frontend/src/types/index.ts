export interface Office {
  officeId: number;
  officeName: string;
  location: string;
  kitchenId: number;
  kitchenName: string;
  kitchenLocation: string;
}

export interface Kitchen {
  kitchenId: number;
  kitchenName: string;
  location: string;
  totalVeg: number;
  totalNonVeg: number;
  totalBoxes: number;
  totalOrders: number;
}

export interface Order {
  orderId: number;
  officeName: string;
  kitchenName: string;
  vegQuantity: number;
  nonVegQuantity: number;
  totalBoxes: number;
  orderDate: string;
  orderedAt: string;
  status: 'ACCEPTED' | 'REJECTED_LATE';
  rejectionReason: string | null;
}

export interface DashboardStats {
  totalOrders: number;
  acceptedOrders: number;
  rejectedOrders: number;
  totalVeg: number;
  totalNonVeg: number;
  acceptedBoxes: number;
  rejectedBoxes: number;
}

export interface SystemStatus {
  currentDate: string;
  currentTime: string;
  serverTime: string;
  timezone: string;
  cutoff: string;
  orderingOpen: boolean;
}

export interface OrderInput {
  officeId: number;
  vegQuantity: number;
  nonVegQuantity: number;
}

export interface DemoOrderInput extends OrderInput {
  simulatedTime: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}