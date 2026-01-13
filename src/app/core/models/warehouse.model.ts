export interface Warehouse {
  id: string;
  name: string;
  code: string;
  country: string;
  city: string;
  address: string;
  phone?: string;
  email?: string;
  capacity: number;
  currentStock: number;
  isActive: boolean;
  createdAt: Date;
}