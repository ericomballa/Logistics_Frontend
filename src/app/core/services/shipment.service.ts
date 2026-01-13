import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Shipment, CreateShipmentDto } from '../models/shipment.model';

@Injectable({
  providedIn: 'root'
})
export class ShipmentService {
  constructor(private api: ApiService) {}

  getAll(filters?: any): Observable<Shipment[]> {
    return this.api.get<Shipment[]>('shipments', filters);
  }

  getById(id: string): Observable<Shipment> {
    return this.api.get<Shipment>(`shipments/${id}`);
  }

  getByTrackingNumber(trackingNumber: string): Observable<Shipment> {
    return this.api.get<Shipment>(`shipments/track/${trackingNumber}`);
  }

  create(data: CreateShipmentDto): Observable<Shipment> {
    return this.api.post<Shipment>('shipments', data);
  }

  update(id: string, data: Partial<Shipment>): Observable<Shipment> {
    return this.api.patch<Shipment>(`shipments/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`shipments/${id}`);
  }

  getStats(): Observable<any> {
    return this.api.get<any>('shipments/stats');
  }
}
