/**
 * Invoice Service - Invoice management backed by the real PHP API.
 *
 * Invoices are generated from bookings on the backend
 * (api/invoice-get.php, api/invoices-list.php, api/invoice-send.php);
 * this service maps them onto the Invoice view-model used by the
 * finance components.
 */

import {
  Invoice,
  InvoiceStatus,
  InvoiceFilters,
  InvoiceStats,
  CreateInvoiceInput,
  UpdateInvoiceInput,
  RecordPaymentInput,
  SendInvoiceOptions,
  PaymentReminderOptions,
  InvoiceExportOptions,
  InvoiceTemplate,
  PaymentMethod,
} from '../types/invoice.types';
import { getActiveCurrency } from '../../../shared/utils';
import {
  BookingInvoiceService,
  BookingInvoice,
} from '../../bookings/services/invoice.service';

const getApiUrl = (): string =>
  (import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:5500') as string;

const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const DUE_DAYS = 30;

const addDays = (dateIso: string, days: number): string => {
  const d = new Date(dateIso);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

/** Map backend payment/booking status to the UI InvoiceStatus enum. */
const mapInvoiceStatus = (b: BookingInvoice, dueDate: string): InvoiceStatus => {
  const pay = (b.paymentStatus || '').toLowerCase();
  const booking = (b.bookingStatus || '').toLowerCase();
  const today = new Date().toISOString().split('T')[0];

  if (pay === 'refunded') return InvoiceStatus.REFUNDED;
  if (booking === 'cancelled' || booking === 'refunded') return InvoiceStatus.CANCELLED;
  if (pay === 'paid') return InvoiceStatus.PAID;
  if (b.balance > 0 && dueDate < today) return InvoiceStatus.OVERDUE;
  return b.sentAt ? InvoiceStatus.SENT : InvoiceStatus.DRAFT;
};

/** Map a backend invoice payload onto the UI Invoice view-model. */
const mapToInvoice = (b: BookingInvoice): Invoice => {
  const dueDate = addDays(b.issueDate, DUE_DAYS);
  return {
    id: String(b.booking.id),
    invoiceNumber: b.invoiceNumber,
    bookingId: String(b.booking.id),
    issueDate: b.issueDate,
    dueDate,
    paidDate: b.paymentStatus === 'paid' ? b.sentAt || b.issueDate : undefined,
    status: mapInvoiceStatus(b, dueDate),
    recipient: {
      name: b.customer.name || '',
      email: b.customer.email || '',
      phone: b.customer.phone || undefined,
      address: b.customer.address || '',
      zipCode: '',
      city: '',
      country: '',
    },
    lineItems: b.items.map((it, i) => ({
      id: `line-${i}`,
      description: it.description,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      taxRate: 0,
      amount: it.amount,
      taxAmount: 0,
      total: it.amount,
    })),
    subtotal: b.subtotal,
    totalTax: 0,
    totalAmount: b.total,
    paidAmount: b.paid,
    paymentDetails:
      b.paid > 0
        ? {
            method: PaymentMethod.STRIPE,
            paidAmount: b.paid,
            paidDate: b.paymentStatus === 'paid' ? b.sentAt || undefined : undefined,
            transactionId: b.booking.reference,
          }
        : undefined,
    discountAmount: b.discount > 0 ? b.discount : undefined,
    discountReason: b.promoCode ? `Promo code ${b.promoCode}` : undefined,
    currency: b.currency || getActiveCurrency(),
    reference: b.booking.reference,
    remindersSent: 0,
    createdAt: b.issueDate,
    createdBy: 'system',
    updatedAt: b.issueDate,
    sentAt: b.sentAt || undefined,
  };
};

const defaultTemplate: InvoiceTemplate = {
  id: 'template-1',
  name: 'Default Template',
  isDefault: true,
  primaryColor: '#2563eb',
  headerText: 'Swett Tours',
  footerText: 'Thank you for choosing Swett Tours!',
  termsAndConditions: 'Payment due within 30 days. Late payments may incur additional fees.',
};

class InvoiceServiceClass {
  // Get all invoices with optional filtering
  async getInvoices(filters?: InvoiceFilters): Promise<Invoice[]> {
    const response = await fetch(`${getApiUrl()}/api/invoices-list.php`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Failed to load invoices (HTTP ${response.status})`);
    }

    let filtered: Invoice[] = (data.data || []).map(mapToInvoice);

    if (filters) {
      if (filters.status && filters.status.length > 0) {
        filtered = filtered.filter(inv => filters.status!.includes(inv.status));
      }
      if (filters.dateFrom) {
        filtered = filtered.filter(inv => inv.issueDate >= filters.dateFrom!);
      }
      if (filters.dateTo) {
        filtered = filtered.filter(inv => inv.issueDate <= filters.dateTo!);
      }
      if (filters.bookingId) {
        filtered = filtered.filter(inv => inv.bookingId === filters.bookingId);
      }
      if (filters.minAmount !== undefined) {
        filtered = filtered.filter(inv => inv.totalAmount >= filters.minAmount!);
      }
      if (filters.maxAmount !== undefined) {
        filtered = filtered.filter(inv => inv.totalAmount <= filters.maxAmount!);
      }
      if (filters.currency) {
        filtered = filtered.filter(inv => inv.currency === filters.currency);
      }
      if (filters.search) {
        const search = filters.search.toLowerCase();
        filtered = filtered.filter(
          inv =>
            inv.invoiceNumber.toLowerCase().includes(search) ||
            inv.recipient.name.toLowerCase().includes(search) ||
            inv.recipient.email.toLowerCase().includes(search) ||
            (inv.reference || '').toLowerCase().includes(search)
        );
      }
    }

    // Sort by issue date (newest first)
    return filtered.sort(
      (a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
    );
  }

  // Get single invoice by booking id
  async getInvoiceById(id: string): Promise<Invoice | null> {
    const data = await BookingInvoiceService.getInvoice(id);
    return mapToInvoice(data);
  }

  // Generate the invoice for a booking (materializes it on the backend)
  async generateFromBooking(bookingId: string): Promise<Invoice> {
    return this.getInvoiceById(bookingId) as Promise<Invoice>;
  }

  // Create invoice — only booking-derived invoices are supported
  async createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
    if (!input.bookingId) {
      throw new Error(
        'Manual invoices are not supported yet - create the invoice from a booking instead.'
      );
    }
    const invoice = await this.getInvoiceById(input.bookingId);
    if (!invoice) {
      throw new Error('Booking not found');
    }
    return invoice;
  }

  // Update invoice - booking-derived invoices are read-only
  async updateInvoice(_id: string, _input: UpdateInvoiceInput): Promise<Invoice> {
    throw new Error('Invoices are generated from bookings and cannot be edited directly.');
  }

  // Delete invoice - booking-derived invoices are managed via the booking
  async deleteInvoice(_id: string): Promise<void> {
    throw new Error('Invoices are generated from bookings and cannot be deleted directly.');
  }

  // Download the invoice PDF generated by the backend
  async downloadInvoicePdf(invoice: Invoice): Promise<void> {
    await BookingInvoiceService.downloadInvoicePdf(invoice.bookingId || invoice.id);
  }

  // Send invoice via email (PDF attached)
  async sendInvoice(id: string, _options: SendInvoiceOptions): Promise<Invoice> {
    await BookingInvoiceService.sendInvoiceEmail(id);
    const invoice = await this.getInvoiceById(id);
    if (!invoice) {
      throw new Error('Invoice not found after sending');
    }
    return invoice;
  }

  // Record payment -> marks the booking payment as paid
  async recordPayment(id: string, _payment: RecordPaymentInput): Promise<Invoice> {
    const response = await fetch(`${getApiUrl()}/api/bookings-update.php`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ id, paymentStatus: 'paid' }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to record payment');
    }
    const invoice = await this.getInvoiceById(id);
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    return invoice;
  }

  // Send payment reminder via the booking notification system
  async sendPaymentReminder(options: PaymentReminderOptions): Promise<Invoice> {
    const response = await fetch(`${getApiUrl()}/api/bookings-notify.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ bookingId: Number(options.invoiceId), event: 'payment_reminder' }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to send payment reminder');
    }
    const invoice = await this.getInvoiceById(options.invoiceId);
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    invoice.remindersSent += 1;
    return invoice;
  }

  // Overdue invoices (derived from the live list)
  async checkOverdueInvoices(): Promise<Invoice[]> {
    const all = await this.getInvoices();
    return all.filter(inv => inv.status === InvoiceStatus.OVERDUE);
  }

  // Get invoice statistics
  async getInvoiceStats(): Promise<InvoiceStats> {
    const invoices = await this.getInvoices();

    const stats: InvoiceStats = {
      total: invoices.length,
      draft: 0,
      sent: 0,
      paid: 0,
      overdue: 0,
      cancelled: 0,
      totalRevenue: 0,
      paidRevenue: 0,
      outstandingRevenue: 0,
      overdueRevenue: 0,
      averageInvoiceValue: 0,
      averagePaymentTime: 0,
    };

    let totalPaymentTime = 0;
    let paidInvoicesCount = 0;

    for (const invoice of invoices) {
      if (invoice.status === InvoiceStatus.DRAFT) stats.draft++;
      else if (invoice.status === InvoiceStatus.SENT) stats.sent++;
      else if (invoice.status === InvoiceStatus.PAID) stats.paid++;
      else if (invoice.status === InvoiceStatus.OVERDUE) stats.overdue++;
      else if (invoice.status === InvoiceStatus.CANCELLED) stats.cancelled++;

      stats.totalRevenue += invoice.totalAmount;
      stats.paidRevenue += invoice.paidAmount;

      if (invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.CANCELLED) {
        const outstanding = invoice.totalAmount - invoice.paidAmount;
        stats.outstandingRevenue += outstanding;
        if (invoice.status === InvoiceStatus.OVERDUE) {
          stats.overdueRevenue += outstanding;
        }
      }

      if (invoice.status === InvoiceStatus.PAID && invoice.paidDate) {
        const issueDate = new Date(invoice.issueDate);
        const paidDate = new Date(invoice.paidDate);
        const daysToPay = Math.floor(
          (paidDate.getTime() - issueDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        totalPaymentTime += daysToPay;
        paidInvoicesCount++;
      }
    }

    stats.averageInvoiceValue = stats.total > 0 ? stats.totalRevenue / stats.total : 0;
    stats.averagePaymentTime = paidInvoicesCount > 0 ? totalPaymentTime / paidInvoicesCount : 0;

    return stats;
  }

  // Export invoices (CSV)
  async exportInvoices(options: InvoiceExportOptions): Promise<Blob> {
    const invoices = await this.getInvoices(options.filters);
    const selected = options.invoiceIds?.length
      ? invoices.filter(inv => options.invoiceIds!.includes(inv.id))
      : invoices;

    if (options.format === 'CSV') {
      const headers = [
        'Invoice Number',
        'Booking',
        'Customer',
        'Email',
        'Issue Date',
        'Due Date',
        'Status',
        'Total',
        'Paid',
        'Balance',
        'Currency',
      ];
      const rows = selected.map(inv => [
        inv.invoiceNumber,
        inv.reference || '',
        inv.recipient.name,
        inv.recipient.email,
        inv.issueDate,
        inv.dueDate,
        inv.status,
        String(inv.totalAmount),
        String(inv.paidAmount),
        String(inv.totalAmount - inv.paidAmount),
        inv.currency,
      ]);
      const csv = [headers, ...rows]
        .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
        .join('\n');
      return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    }

    throw new Error(`Export format ${options.format} is not supported - use CSV or Download PDF per invoice.`);
  }

  // Get invoice templates (static default)
  async getTemplates(): Promise<InvoiceTemplate[]> {
    return [{ ...defaultTemplate }];
  }

  // Create or update template (single default template)
  async saveTemplate(template: Partial<InvoiceTemplate>): Promise<InvoiceTemplate> {
    return { ...defaultTemplate, ...template } as InvoiceTemplate;
  }
}

export const InvoiceService = new InvoiceServiceClass();
