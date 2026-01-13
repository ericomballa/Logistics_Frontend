import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Invoice, Payment } from '../models/invoice.model';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';

export interface CreateInvoiceDto {
  shipmentId: string;
  clientId: string;
  subtotal: number;
  tax?: number;
  discount?: number;
  total: number;
  dueDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BillingService {
  private apiUrl = `${environment.apiUrl}/billing/`;
  constructor(private api: ApiService,private http: HttpClient) {}

  calculateCost(data: any): Observable<any> {
    return this.api.post<any>('billing/calculate', data);
  }

  getAllInvoices(filters?: any): Observable<Invoice[]> {
    return this.api.get<Invoice[]>('billing/invoices', filters);
  }

  getInvoice(id: string): Observable<Invoice> {
    return this.api.get<Invoice>(`billing/invoices/${id}`);
  }

  // createInvoice(data: Partial<Invoice>): Observable<Invoice> {
  //   return this.api.post<Invoice>('billing/invoices', data);
  // }

  addPayment(data: Partial<Payment>): Observable<Payment> {
    return this.api.post<Payment>('billing/payments', data);
  }

  getInvoiceStats(): Observable<any> {
    return this.api.get<any>('billing/invoices/stats');
  }

  getPaymentStats(): Observable<any> {
    return this.api.get<any>('billing/payments/stats');
  }

   // NEW METHOD: Create invoice
  createInvoice(invoiceData: CreateInvoiceDto): Observable<Invoice> {
    return this.http.post<Invoice>(this.apiUrl + 'invoices', invoiceData);
  }

  // Additional useful methods
  updateInvoice(id: string, invoiceData: Partial<Invoice>): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.apiUrl}/${id}`, invoiceData);
  }

  deleteInvoice(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  recordPayment(invoiceId: string, paymentData: {
    amount: number;
    paymentMethod: string;
    transactionReference?: string;
  }): Observable<Invoice> {
    return this.http.post<Invoice>(
      `${this.apiUrl}/${invoiceId}/payments`,
      paymentData
    );
  }

  downloadInvoicePDF(invoiceId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/invoices/${invoiceId}/pdf`, {
      responseType: 'blob'
    });
  }
}