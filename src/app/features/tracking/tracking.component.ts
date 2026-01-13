import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ShipmentService } from '../../core/services/shipment.service';
import { TrackingService, TrackingTimeline } from '../../core/services/tracking.service';
import { Shipment } from '../../core/models/shipment.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="tracking-container">
      <div class="tracking-header">
        <h1>📍 Suivi de Colis</h1>
        <p>Entrez le numéro de suivi pour localiser votre colis</p>
      </div>

      <div class="search-box">
        <input 
          type="text" 
          [(ngModel)]="trackingNumber"
          (keyup.enter)="search()"
          placeholder="Ex: CN-ABC12345"
          class="tracking-input">
        <button class="btn btn-primary" (click)="search()">
          🔍 Suivre
        </button>
      </div>

      <div *ngIf="isLoading()" class="loader">
        <div class="spinner"></div>
        <p>Recherche en cours...</p>
      </div>

      <div *ngIf="shipment() && timeline()" class="tracking-result">
        <div class="shipment-card">
          <div class="shipment-header">
            <div class="tracking-number">{{ shipment()!.trackingNumber }}</div>
            <span class="badge badge-success">{{ shipment()!.status }}</span>
          </div>
          
          <div class="shipment-route">
            <div class="route-point">
              <strong>{{ shipment()!.origin }}</strong>
            </div>
            <div class="route-arrow">→</div>
            <div class="route-point">
              <strong>{{ shipment()!.destination }}</strong>
            </div>
          </div>

          <div class="current-location">
            <span class="icon">📍</span>
            <span>Localisation actuelle: {{ timeline()!.currentLocation }}</span>
          </div>
        </div>

        <div class="timeline">
          <div class="timeline-item" *ngFor="let event of timeline()!.timeline">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <div class="timeline-date">{{ formatDate(event.timestamp) }}</div>
              <div class="timeline-status">{{ event.status }}</div>
              <div class="timeline-location">{{ event.location }}</div>
              <div class="timeline-description" *ngIf="event.description">
                {{ event.description }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="notFound()" class="empty-state">
        <p>❌ Aucun colis trouvé avec ce numéro</p>
      </div>
    </div>
  `,
  styles: [`
    .tracking-container {
      max-width: 800px;
      margin: 0 auto;
    }

    .tracking-header {
      text-align: center;
      margin-bottom: 2rem;
      
      h1 { margin: 0 0 0.5rem; }
      p { color: #6b7280; margin: 0; }
    }

    .search-box {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;

      .tracking-input {
        flex: 1;
        padding: 1rem;
        border: 2px solid #e5e7eb;
        border-radius: 0.5rem;
        font-size: 1.125rem;
        text-align: center;
        text-transform: uppercase;

        &:focus {
          outline: none;
          border-color: #2563eb;
        }
      }
    }

    .shipment-card {
      background: white;
      padding: 2rem;
      border-radius: 1rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      margin-bottom: 2rem;

      .shipment-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .tracking-number {
        font-size: 1.5rem;
        font-weight: 700;
        font-family: monospace;
        color: #2563eb;
      }

      .shipment-route {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        padding: 1.5rem;
        background: #f3f4f6;
        border-radius: 0.5rem;
        margin-bottom: 1rem;

        .route-point {
          font-size: 1.125rem;
        }

        .route-arrow {
          font-size: 1.5rem;
          color: #2563eb;
        }
      }

      .current-location {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        background: #dbeafe;
        border-radius: 0.5rem;
        color: #1e40af;

        .icon {
          font-size: 1.25rem;
        }
      }
    }

    .timeline {
      background: white;
      padding: 2rem;
      border-radius: 1rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);

      .timeline-item {
        display: flex;
        gap: 1rem;
        position: relative;
        padding-bottom: 2rem;

        &:not(:last-child)::after {
          content: '';
          position: absolute;
          left: 0.5rem;
          top: 2rem;
          width: 2px;
          height: calc(100% - 2rem);
          background: #e5e7eb;
        }

        .timeline-dot {
          width: 1rem;
          height: 1rem;
          background: #2563eb;
          border-radius: 50%;
          margin-top: 0.25rem;
          flex-shrink: 0;
        }

        .timeline-content {
          flex: 1;
        }

        .timeline-date {
          font-size: 0.875rem;
          color: #6b7280;
        }

        .timeline-status {
          font-weight: 600;
          color: #1f2937;
          margin: 0.25rem 0;
        }

        .timeline-location {
          color: #2563eb;
          font-size: 0.875rem;
        }

        .timeline-description {
          margin-top: 0.5rem;
          color: #6b7280;
          font-size: 0.875rem;
        }
      }
    }
  `]
})
export class TrackingComponent {
  trackingNumber = '';
  shipment = signal<Shipment | null>(null);
  timeline = signal<TrackingTimeline | null>(null);
  isLoading = signal(false);
  notFound = signal(false);

  constructor(
    private shipmentService: ShipmentService,
    private trackingService: TrackingService,
    private toastr: ToastrService
  ) {}

  search(): void {
    if (!this.trackingNumber.trim()) {
      this.toastr.warning('Veuillez entrer un numéro de suivi');
      return;
    }

    this.isLoading.set(true);
    this.notFound.set(false);

    this.shipmentService.getByTrackingNumber(this.trackingNumber.trim()).subscribe({
      next: (shipment) => {
        this.shipment.set(shipment);
        this.loadTimeline(shipment.id);
      },
      error: () => {
        this.isLoading.set(false);
        this.notFound.set(true);
        this.toastr.error('Colis non trouvé');
      }
    });
  }

  loadTimeline(shipmentId: string): void {
    this.trackingService.getShipmentTimeline(shipmentId).subscribe({
      next: (timeline) => {
        this.timeline.set(timeline);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastr.error('Erreur lors du chargement du suivi');
      }
    });
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleString('fr-FR');
  }
}