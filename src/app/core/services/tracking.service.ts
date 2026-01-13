import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: string;
  location: string;
  country: string;
  description: string;
  timestamp: Date;
  actor: string;
}

export interface TrackingTimeline {
  shipmentId: string;
  totalEvents: number;
  currentStatus: string;
  currentLocation: string;
  lastUpdate: Date;
  timeline: TrackingEvent[];
}

@Injectable({
  providedIn: 'root'
})
export class TrackingService {
  constructor(private api: ApiService) {}

  getShipmentTimeline(shipmentId: string): Observable<TrackingTimeline> {
    return this.api.get<TrackingTimeline>(`tracking/shipment/${shipmentId}`);
  }

  createEvent(data: Partial<TrackingEvent>): Observable<TrackingEvent> {
    return this.api.post<TrackingEvent>('tracking/events', data);
  }

  getRecentEvents(limit: number = 50): Observable<TrackingEvent[]> {
    return this.api.get<TrackingEvent[]>('tracking/events/recent', { limit });
  }
}