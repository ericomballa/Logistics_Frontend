import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { WarehouseService } from '../../core/services/warehouse.service';
import { Warehouse } from '../../core/models/warehouse.model';

@Component({
  selector: 'app-warehouses',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="warehouses-container">
      <div class="page-header">
        <h1>🏭 Gestion des Entrepôts</h1>
        <button class="btn btn-primary">+ Nouvel Entrepôt</button>
      </div>

      <div class="warehouses-grid">
        <div class="warehouse-card" *ngFor="let warehouse of warehouses()">
          <div class="warehouse-header">
            <h3>{{ warehouse.name }}</h3>
            <span class="badge" [class.badge-success]="warehouse.isActive" [class.badge-danger]="!warehouse.isActive">
              {{ warehouse.isActive ? 'Actif' : 'Inactif' }}
            </span>
          </div>
          
          <div class="warehouse-info">
            <div class="info-item">
              <span class="label">Code:</span>
              <span class="value">{{ warehouse.code }}</span>
            </div>
            <div class="info-item">
              <span class="label">Localisation:</span>
              <span class="value">{{ warehouse.city }}, {{ warehouse.country }}</span>
            </div>
            <div class="info-item">
              <span class="label">Capacité:</span>
              <span class="value">{{ warehouse.currentStock }} / {{ warehouse.capacity }}</span>
            </div>
          </div>

          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="getOccupancyPercentage(warehouse)"></div>
          </div>
          
          <div class="warehouse-actions">
            <button class="btn btn-sm btn-outline">Voir détails</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .warehouses-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .warehouse-card {
      background: white;
      padding: 1.5rem;
      border-radius: 0.75rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);

      .warehouse-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;

        h3 { margin: 0; }
      }

      .warehouse-info {
        margin-bottom: 1rem;

        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f3f4f6;

          .label { color: #6b7280; }
          .value { font-weight: 600; }
        }
      }

      .progress-bar {
        height: 8px;
        background: #e5e7eb;
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 1rem;

        .progress-fill {
          height: 100%;
          background: #2563eb;
          transition: width 0.3s;
        }
      }
    }
  `]
})
export class WarehousesComponent implements OnInit {
  warehouses = signal<Warehouse[]>([]);

  constructor(private warehouseService: WarehouseService) {}

  ngOnInit(): void {
    this.loadWarehouses();
  }

  loadWarehouses(): void {
    this.warehouseService.getAll().subscribe({
      next: (data) => this.warehouses.set(data),
      error: (error) => console.error(error)
    });
  }

  getOccupancyPercentage(warehouse: Warehouse): number {
    return (warehouse.currentStock / warehouse.capacity) * 100;
  }
}
