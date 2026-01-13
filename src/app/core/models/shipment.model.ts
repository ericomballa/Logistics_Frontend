export interface Shipment {
  id: string;
  trackingNumber: string;
  senderName: string;
  senderPhone?: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  receiverCity?: string;
  origin: string;
  destination: string;
  weight: number;
  volume?: number;
  declaredValue?: number;
  description?: string;
  numberOfPackages: number;
  status: ShipmentStatus;
  currentLocation?: string;
  clientId?: string;
  agentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum ShipmentStatus {
  PENDING = 'PENDING',
  RECEIVED_ORIGIN = 'RECEIVED_ORIGIN',
  IN_TRANSIT = 'IN_TRANSIT',
  ARRIVED_HUB = 'ARRIVED_HUB',
  IN_WAREHOUSE = 'IN_WAREHOUSE',
  CUSTOMS_CLEARANCE = 'CUSTOMS_CLEARANCE',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED'
}

export interface CreateShipmentDto {
  senderName: string;
  senderPhone?: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  receiverCity?: string;
  origin: string;
  destination: string;
  weight: number;
  volume?: number;
  declaredValue?: number;
  description?: string;
  numberOfPackages?: number;
}