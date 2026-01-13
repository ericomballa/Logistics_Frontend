import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Warehouse } from '../models/warehouse.model';

@Injectable({
  providedIn: 'root'
})
export class WarehouseService {
  constructor(private api: ApiService) {}

  getAll(filters?: any): Observable<Warehouse[]> {
    return this.api.get<Warehouse[]>('warehouse', filters);
  }

  getById(id: string): Observable<Warehouse> {
    return this.api.get<Warehouse>(`warehouse/${id}`);
  }

  create(data: Partial<Warehouse>): Observable<Warehouse> {
    return this.api.post<Warehouse>('warehouse', data);
  }

  update(id: string, data: Partial<Warehouse>): Observable<Warehouse> {
    return this.api.patch<Warehouse>(`warehouse/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`warehouse/${id}`);
  }

  getStats(): Observable<any> {
    return this.api.get<any>('warehouse/stats');
  }

  getInventory(warehouseId: string): Observable<any[]> {
    return this.api.get<any[]>(`warehouse/${warehouseId}/inventory`);
  }

  addToInventory(data: any): Observable<any> {
    return this.api.post<any>('warehouse/inventory', data);
  }

  dispatchFromInventory(inventoryId: string): Observable<any> {
    return this.api.patch<any>(`warehouse/inventory/${inventoryId}/dispatch`, {});
  }
}