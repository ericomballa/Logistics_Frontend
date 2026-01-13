import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ShipmentService } from '../../../core/services/shipment.service';
import { TrackingService, TrackingTimeline } from '../../../core/services/tracking.service';
import { Shipment } from '../../../core/models/shipment.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './shipment-detail.component.html',
  styleUrls: ['./shipment-detail.component.scss']
})
export class ShipmentDetailComponent implements OnInit {
  shipment = signal<Shipment | null>(null);
  timeline = signal<TrackingTimeline | null>(null);
  isLoading = signal(true);
  activeTab = signal<'details' | 'tracking'>('details');

  statusLabels: { [key: string]: string } = {
    'PENDING': 'En attente',
    'RECEIVED_ORIGIN': 'Reçu origine',
    'IN_TRANSIT': 'En transit',
    'ARRIVED_HUB': 'Arrivé au hub',
    'IN_WAREHOUSE': 'En entrepôt',
    'CUSTOMS_CLEARANCE': 'En dédouanement',
    'OUT_FOR_DELIVERY': 'En livraison',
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
    private route: ActivatedRoute,
    private router: Router,
    private shipmentService: ShipmentService,
    private trackingService: TrackingService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadShipment(id);
      this.loadTracking(id);
    }
  }

  loadShipment(id: string): void {
    this.shipmentService.getById(id).subscribe({
      next: (data) => {
        this.shipment.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastr.error('Colis non trouvé');
        this.router.navigate(['/shipments']);
      }
    });
  }

  loadTracking(shipmentId: string): void {
    this.trackingService.getShipmentTimeline(shipmentId).subscribe({
      next: (data) => {
        this.timeline.set(data);
      },
      error: () => {
        console.error('Erreur lors du chargement du tracking');
      }
    });
  }

  setActiveTab(tab: 'details' | 'tracking'): void {
    this.activeTab.set(tab);
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  getStatusColor(status: string): string {
    return this.statusColors[status] || 'secondary';
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  printShipment(): void {
    window.print();
  }

  deleteShipment(): void {
    const shipment = this.shipment();
    if (!shipment) return;

    if (confirm(`Êtes-vous sûr de vouloir supprimer le colis ${shipment.trackingNumber} ?`)) {
      this.shipmentService.delete(shipment.id).subscribe({
        next: () => {
          this.toastr.success('Colis supprimé avec succès');
          this.router.navigate(['/shipments']);
        },
        error: () => {
          this.toastr.error('Erreur lors de la suppression');
        }
      });
    }
  }

  getProgressPercentage(): number {
    const timeline = this.timeline();
    if (!timeline) return 0;

    const totalSteps = 7; // Nombre d'étapes totales
    const currentStep = this.getCurrentStep(timeline.currentStatus);
    return (currentStep / totalSteps) * 100;
  }

  private getCurrentStep(status: string): number {
    const steps: { [key: string]: number } = {
      'PENDING': 1,
      'RECEIVED_ORIGIN': 2,
      'IN_TRANSIT': 3,
      'ARRIVED_HUB': 4,
      'IN_WAREHOUSE': 5,
      'OUT_FOR_DELIVERY': 6,
      'DELIVERED': 7
    };
    return steps[status] || 0;
  }
}