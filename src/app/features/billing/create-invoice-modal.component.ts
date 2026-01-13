import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BillingService } from '../../core/services/billing.service';
import { ShipmentService } from '../../core/services/shipment.service';
import { Shipment } from '../../core/models/shipment.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create-invoice-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-overlay" *ngIf="isOpen()" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>📄 Créer une Facture</h2>
          <button class="modal-close" (click)="close()">✕</button>
        </div>

        <form [formGroup]="invoiceForm" (ngSubmit)="onSubmit()">
          <div class="modal-body">
            <!-- Shipment Selection -->
            <div class="form-group">
              <label for="shipmentId">
                Colis <span class="required">*</span>
              </label>
              <select 
                id="shipmentId" 
                class="form-control"
                formControlName="shipmentId"
                (change)="onShipmentChange($event)">
                <option value="">Sélectionnez un colis</option>
                <option *ngFor="let shipment of shipments()" [value]="shipment.id">
                  {{ shipment.trackingNumber }} - {{ shipment.receiverName }}
                </option>
              </select>
              <div class="error-message" *ngIf="isFieldInvalid('shipmentId')">
                Veuillez sélectionner un colis
              </div>
            </div>

            <!-- Shipment Info Preview -->
            <div class="info-box" *ngIf="selectedShipment()">
              <h4>📦 Informations du colis</h4>
              <div class="info-grid">
                <div class="info-item">
                  <span class="label">Tracking:</span>
                  <span class="value">{{ selectedShipment()!.trackingNumber }}</span>
                </div>
                <div class="info-item">
                  <span class="label">Destinataire:</span>
                  <span class="value">{{ selectedShipment()!.receiverName }}</span>
                </div>
                <div class="info-item">
                  <span class="label">Route:</span>
                  <span class="value">{{ selectedShipment()!.origin }} → {{ selectedShipment()!.destination }}</span>
                </div>
                <div class="info-item">
                  <span class="label">Poids:</span>
                  <span class="value">{{ selectedShipment()!.weight }} kg</span>
                </div>
              </div>
            </div>

            <!-- Client ID -->
            <div class="form-group">
              <label for="clientId">
                ID Client <span class="required">*</span>
              </label>
              <input 
                type="text" 
                id="clientId"
                class="form-control"
                formControlName="clientId"
                placeholder="ex: client-uuid-123">
              <div class="error-message" *ngIf="isFieldInvalid('clientId')">
                L'ID client est requis
              </div>
            </div>

            <!-- Amount Fields -->
            <div class="amount-section">
              <h4>💰 Montants</h4>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="subtotal">
                    Sous-total <span class="required">*</span>
                  </label>
                  <div class="input-with-unit">
                    <input 
                      type="number" 
                      id="subtotal"
                      class="form-control"
                      formControlName="subtotal"
                      placeholder="50000"
                      min="0"
                      step="100">
                    <span class="unit">FCFA</span>
                  </div>
                  <div class="error-message" *ngIf="isFieldInvalid('subtotal')">
                    Le sous-total doit être positif
                  </div>
                </div>

                <div class="form-group">
                  <label for="tax">TVA (optionnel)</label>
                  <div class="input-with-unit">
                    <input 
                      type="number" 
                      id="tax"
                      class="form-control"
                      formControlName="tax"
                      placeholder="9500"
                      min="0"
                      step="100">
                    <span class="unit">FCFA</span>
                  </div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="discount">Remise (optionnel)</label>
                  <div class="input-with-unit">
                    <input 
                      type="number" 
                      id="discount"
                      class="form-control"
                      formControlName="discount"
                      placeholder="5000"
                      min="0"
                      step="100">
                    <span class="unit">FCFA</span>
                  </div>
                </div>

                <div class="form-group">
                  <label for="dueDate">Date d'échéance</label>
                  <input 
                    type="date" 
                    id="dueDate"
                    class="form-control"
                    formControlName="dueDate">
                </div>
              </div>
            </div>

            <!-- Total Calculation -->
            <div class="total-box">
              <div class="total-row">
                <span class="label">Sous-total:</span>
                <span class="value">{{ formatCurrency(subtotal()) }}</span>
              </div>
              <div class="total-row" *ngIf="tax() > 0">
                <span class="label">+ TVA:</span>
                <span class="value">{{ formatCurrency(tax()) }}</span>
              </div>
              <div class="total-row" *ngIf="discount() > 0">
                <span class="label">- Remise:</span>
                <span class="value negative">{{ formatCurrency(discount()) }}</span>
              </div>
              <div class="total-row total">
                <span class="label">Total à payer:</span>
                <span class="value">{{ formatCurrency(calculatedTotal()) }}</span>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="close()">
              Annuler
            </button>
            <button 
              type="submit" 
              class="btn btn-primary"
              [disabled]="invoiceForm.invalid || isSubmitting()">
              <span *ngIf="!isSubmitting()">💾 Créer la facture</span>
              <span *ngIf="isSubmitting()">⏳ Création...</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      animation: fadeIn 0.3s ease;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      width: 90%;
      max-width: 700px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
      animation: slideUp 0.3s ease;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;

      h2 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
        color: #1f2937;
      }

      .modal-close {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: #6b7280;
        cursor: pointer;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        transition: all 0.2s;

        &:hover {
          background-color: #f3f4f6;
          color: #1f2937;
        }
      }
    }

    .modal-body {
      padding: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.25rem;

      label {
        display: block;
        font-weight: 500;
        color: #374151;
        margin-bottom: 0.5rem;

        .required {
          color: #dc2626;
        }
      }

      .form-control {
        width: 100%;
        padding: 0.75rem 1rem;
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        font-size: 1rem;
        transition: all 0.2s;

        &:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        &.ng-invalid.ng-touched {
          border-color: #dc2626;
        }
      }

      select.form-control {
        cursor: pointer;
        background: white;
      }

      .error-message {
        color: #dc2626;
        font-size: 0.875rem;
        margin-top: 0.25rem;
      }
    }

    .input-with-unit {
      position: relative;

      .unit {
        position: absolute;
        right: 1rem;
        top: 50%;
        transform: translateY(-50%);
        color: #6b7280;
        font-weight: 500;
        pointer-events: none;
      }

      input {
        padding-right: 4rem;
      }
    }

    .info-box {
      background-color: #f0f9ff;
      border: 1px solid #bae6fd;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1.5rem;

      h4 {
        margin: 0 0 0.75rem 0;
        font-size: 1rem;
        color: #0c4a6e;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
      }

      .info-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;

        .label {
          font-size: 0.75rem;
          color: #0369a1;
          font-weight: 500;
          text-transform: uppercase;
        }

        .value {
          color: #0c4a6e;
          font-weight: 600;
        }
      }
    }

    .amount-section {
      background-color: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 1.25rem;
      margin-bottom: 1.5rem;

      h4 {
        margin: 0 0 1rem 0;
        font-size: 1rem;
        color: #1f2937;
      }
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }

    .total-box {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      padding: 1.25rem;
      color: white;

      .total-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;

        &:not(:last-child) {
          border-bottom: 1px solid rgba(255, 255, 255, 0.2);
        }

        &.total {
          margin-top: 0.5rem;
          padding-top: 0.75rem;
          border-top: 2px solid rgba(255, 255, 255, 0.3);
          font-size: 1.25rem;
          font-weight: 700;
        }

        .label {
          font-weight: 500;
        }

        .value {
          font-weight: 600;
          font-size: 1.1rem;

          &.negative {
            color: #fca5a5;
          }
        }
      }
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 1.5rem;
      border-top: 1px solid #e5e7eb;

      button {
        padding: 0.625rem 1.25rem;

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 768px) {
      .modal-content {
        width: 95%;
        max-height: 95vh;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .info-grid {
        grid-template-columns: 1fr !important;
      }

      .modal-footer {
        flex-direction: column;

        button {
          width: 100%;
        }
      }
    }
  `]
})
export class CreateInvoiceModalComponent implements OnInit {
  isOpen = signal(false);
  shipments = signal<Shipment[]>([]);
  selectedShipment = signal<Shipment | null>(null);
  isSubmitting = signal(false);
  invoiceForm: FormGroup;

  // Computed values
  subtotal = computed(() => this.invoiceForm?.get('subtotal')?.value || 0);
  tax = computed(() => this.invoiceForm?.get('tax')?.value || 0);
  discount = computed(() => this.invoiceForm?.get('discount')?.value || 0);
  calculatedTotal = computed(() => {
    return this.subtotal() + this.tax() - this.discount();
  });

  constructor(
    private fb: FormBuilder,
    private billingService: BillingService,
    private shipmentService: ShipmentService,
    private toastr: ToastrService
  ) {
    this.invoiceForm = this.fb.group({
      shipmentId: ['', Validators.required],
      clientId: ['', Validators.required],
      subtotal: [0, [Validators.required, Validators.min(0)]],
      tax: [0, [Validators.min(0)]],
      discount: [0, [Validators.min(0)]],
      total: [0],
      dueDate: ['']
    });

    // Auto-calculate total when amounts change
    this.invoiceForm.get('subtotal')?.valueChanges.subscribe(() => this.updateTotal());
    this.invoiceForm.get('tax')?.valueChanges.subscribe(() => this.updateTotal());
    this.invoiceForm.get('discount')?.valueChanges.subscribe(() => this.updateTotal());
  }

  ngOnInit(): void {
    this.loadShipments();
  }

  loadShipments(): void {
    this.shipmentService.getAll().subscribe({
      next: (data) => {
        // Filter shipments that don't have invoices yet (optional)
        this.shipments.set(data);
      },
      error: () => {
        this.toastr.error('Erreur lors du chargement des colis');
      }
    });
  }

  onShipmentChange(event: Event): void {
    const shipmentId = (event.target as HTMLSelectElement).value;
    const shipment = this.shipments().find(s => s.id === shipmentId);
    this.selectedShipment.set(shipment || null);
    
    if (shipment) {
      // Auto-fill some fields based on shipment data
      const estimatedCost = this.calculateEstimatedCost(shipment);
      this.invoiceForm.patchValue({
        subtotal: estimatedCost,
        clientId: shipment.receiverPhone // Or use actual client ID if available
      });
    }
  }

  calculateEstimatedCost(shipment: Shipment): number {
    // Simple calculation based on weight
    // Adjust this logic based on your business rules
    const baseRate = 1000; // FCFA per kg
    return Math.round(shipment.weight * baseRate);
  }

  updateTotal(): void {
    const total = this.calculatedTotal();
    this.invoiceForm.patchValue({ total }, { emitEvent: false });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.invoiceForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  formatCurrency(amount: number): string {
    return amount.toLocaleString('fr-FR') + ' FCFA';
  }

  open(): void {
    this.isOpen.set(true);
    this.invoiceForm.reset();
    this.selectedShipment.set(null);
  }

  close(): void {
    this.isOpen.set(false);
    this.invoiceForm.reset();
    this.selectedShipment.set(null);
  }

  onSubmit(): void {
    if (this.invoiceForm.invalid) {
      Object.keys(this.invoiceForm.controls).forEach(key => {
        this.invoiceForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting.set(true);
    const formData = this.invoiceForm.value;

    // Ensure tax and discount have default values
    const invoiceData = {
      ...formData,
      tax: formData.tax || 0,
      discount: formData.discount || 0,
      total: this.calculatedTotal()
    };

    this.billingService.createInvoice(invoiceData).subscribe({
      next: (invoice) => {
        this.toastr.success('Facture créée avec succès');
        this.isSubmitting.set(false);
        this.close();
        // Emit event to parent component to refresh list
        window.location.reload(); // Or use a better state management
      },
      error: (error) => {
        this.toastr.error('Erreur lors de la création de la facture');
        this.isSubmitting.set(false);
      }
    });
  }
}