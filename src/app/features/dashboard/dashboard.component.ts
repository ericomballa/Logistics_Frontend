import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ShipmentService } from '../../core/services/shipment.service';
import { BillingService } from '../../core/services/billing.service';
import { Shipment } from '../../core/models/shipment.model';

interface DashboardStats {
  totalShipments: number;
  inTransit: number;
  delivered: number;
  pending: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats = signal<DashboardStats>({
    totalShipments: 0,
    inTransit: 0,
    delivered: 0,
    pending: 0
  });

  recentShipments = signal<Shipment[]>([]);
  revenue = signal<number>(0);
  isLoading = signal(true);

  statusLabels: { [key: string]: string } = {
    'PENDING': 'En attente',
    'RECEIVED_ORIGIN': 'Reçu origine',
    'IN_TRANSIT': 'En transit',
    'IN_WAREHOUSE': 'En entrepôt',
    'DELIVERED': 'Livré',
    'CANCELLED': 'Annulé'
  };

  statusColors: { [key: string]: string } = {
    'PENDING': 'warning',
    'IN_TRANSIT': 'info',
    'DELIVERED': 'success',
    'CANCELLED': 'danger'
  };

  constructor(
    private shipmentService: ShipmentService,
    private billingService: BillingService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading.set(true);

    // Load shipment stats
    this.shipmentService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
      },
      error: (error) => console.error('Error loading stats:', error)
    });

    // Load recent shipments
    this.shipmentService.getAll().subscribe({
      next: (shipments) => {
        this.recentShipments.set(shipments.slice(0, 10));
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading shipments:', error);
        this.isLoading.set(false);
      }
    });

    // Load billing stats
    this.billingService.getInvoiceStats().subscribe({
      next: (data) => {
        this.revenue.set(data.amounts?.totalPaid || 0);
      },
      error: (error) => console.error('Error loading billing:', error)
    });
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  getStatusColor(status: string): string {
    return this.statusColors[status] || 'secondary';
  }

  formatCurrency(amount: number): string {
    return amount.toLocaleString('fr-FR') + ' FCFA';
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}
