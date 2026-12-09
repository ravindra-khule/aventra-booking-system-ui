import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { StripeWrapper } from '../components/StripeWrapper';
import { Booking, BookingStatus, PaymentStatus, PayerDetails, Traveler } from '../types/booking.types';
import { BookingService } from '../services/booking.service';
import { BookingInvoiceService } from '../services/invoice.service';
import { validateBookingEdit } from '../services/booking.validation';
import { Search, Filter, MoreHorizontal, Download, Eye, X, CreditCard, User, Users, Calendar, Edit2, Save, Trash, Mail, CheckSquare, Square, FileText } from 'lucide-react';
import { Button, Badge, Input, Select } from '../../../shared/components/ui';
import { BulkActionsToolbar, BulkAction } from '../../../shared/components/BulkActionsToolbar';
import { Pagination } from '../../../shared/components/Pagination';
import { useBulkSelection } from '../../../shared/hooks/useBulkSelection';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { usePagination } from '../../../shared/hooks/usePagination';
import { formatCurrency, formatDate } from '../../../shared/utils';
import { useToast } from '../../../shared/context/ToastContext';
import { useAuth } from '../../../../context/AuthContext';
import { useTranslation } from 'react-i18next';

export const BookingManager = () => {
    const { t } = useTranslation('admin');
    useCurrency(); // re-render when the site currency changes
    // CSV Export Handler
    const handleExportCSV = () => {
      if (!filteredBookings.length) {
        toast.error(t('bookingsPage.noBookingsToExport'));
        return;
      }
      // Define CSV headers
      const headers = [
        t('bookingId'),
        t('bookingsPage.csv.customerName'),
        t('bookingsPage.csv.customerEmail'),
        t('tour'),
        t('tripDate'),
        t('status'),
        t('paymentStatus'),
        t('paidAmount'),
        t('totalAmount'),
        t('bookingsPage.csv.promoCode'),
        t('bookingsPage.csv.discountAmount')
      ];
      // Map bookings to CSV rows
      const rows = filteredBookings.map(b => [
        b.id,
        b.customerName,
        b.payer?.email || '',
        b.tourTitle,
        b.tripDate,
        b.status,
        b.paymentStatus,
        b.paidAmount,
        b.totalAmount,
        b.promoCode || '',
        b.discountAmount || ''
      ]);
      // Build CSV string
      const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
        .join('\r\n');
      // Create blob and trigger download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bookings.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(t('bookingsPage.csvExported'));
    };
  const toast = useToast();
  const { isSuperAdmin } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  
  // Bulk selection hook
  const bulkSelection = useBulkSelection(filteredBookings);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [tourFilter, setTourFilter] = useState<string>('ALL');
  const [dateFromFilter, setDateFromFilter] = useState<string>('');
  const [dateToFilter, setDateToFilter] = useState<string>('');

  const fetchBookings = () => {
    BookingService.getAll().then((data) => {
      console.log('Bookings loaded:', data.length);
      setBookings(data);
    }).catch((error) => {
      console.error('Failed to load bookings:', error);
      toast.error(t('bookingsPage.loadError'));
    });
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleDeleteBooking = async (booking: Booking) => {
    if (!isSuperAdmin) return;
    if (!window.confirm(t('bookingsPage.confirmDelete', { id: booking.id }))) {
      return;
    }
    try {
      await BookingService.delete(booking.id);
      if (selectedBooking?.id === booking.id) {
        setSelectedBooking(null);
      }
      fetchBookings();
      toast.success(t('bookingsPage.deleteSuccess'));
    } catch (error) {
      console.error('Failed to delete booking:', error);
      toast.error(error instanceof Error ? error.message : t('bookingsPage.deleteFailed'));
    }
  };

  const handleBulkDelete = async () => {
    if (!isSuperAdmin) return;
    const selected = bulkSelection.getSelectedItems();
    try {
      await Promise.all(selected.map((b) => BookingService.delete(b.id)));
      bulkSelection.clearSelection();
      fetchBookings();
      toast.success(t('bookingsPage.bulkDeleteSuccess', { count: selected.length }));
    } catch (error) {
      console.error('Failed to delete bookings:', error);
      toast.error(error instanceof Error ? error.message : t('bookingsPage.bulkDeleteFailed'));
      fetchBookings();
    }
  };

  useEffect(() => {
    let result = bookings;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(b => 
        b.customerName.toLowerCase().includes(q) || 
        b.id.toLowerCase().includes(q) ||
        b.tourTitle.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(b => b.status === statusFilter);
    }

    if (paymentFilter !== 'ALL') {
      result = result.filter(b => b.paymentStatus === paymentFilter);
    }

    if (tourFilter !== 'ALL') {
      result = result.filter(b => b.tourTitle === tourFilter);
    }

    if (dateFromFilter) {
      result = result.filter(b => b.tripDate >= dateFromFilter);
    }

    if (dateToFilter) {
      result = result.filter(b => b.tripDate <= dateToFilter);
    }

    setFilteredBookings(result);
  }, [search, statusFilter, paymentFilter, tourFilter, dateFromFilter, dateToFilter, bookings]);

  // Pagination over the filtered result set (resets to page 1 when filters change)
  const {
    paginatedItems: paginatedBookings,
    currentPage,
    perPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    setCurrentPage,
    setPerPage,
  } = usePagination(filteredBookings, {
    perPage: 10,
    resetDeps: [search, statusFilter, paymentFilter, tourFilter, dateFromFilter, dateToFilter],
  });

  // Get unique tour titles for filter dropdown
  const uniqueTours = Array.from(new Set(bookings.map(b => b.tourTitle))).sort();

  const handleBookingUpdate = async (updatedBooking: Booking) => {
     // Update local state immediately for responsiveness
     setBookings(prev => prev.map(b => b.id === updatedBooking.id ? updatedBooking : b));
     setSelectedBooking(updatedBooking);
     // Persist
     try {
       await BookingService.update(updatedBooking.id, updatedBooking);
       toast.success(t('bookingsPage.updateSuccess'));
     } catch (e) {
       console.error("Failed to update booking", e);
       toast.error(t('bookingsPage.updateFailed'));
     }
  };

  const handleRowInvoiceDownload = async (booking: Booking) => {
    try {
      await BookingInvoiceService.downloadInvoicePdf(booking.id);
      toast.success(t('bookingsPage.invoiceDownloaded'));
    } catch (e) {
      console.error('Failed to download invoice', e);
      toast.error(e instanceof Error ? e.message : t('bookingsPage.invoiceDownloadFailed'));
    }
  };

  const handleToggleBookingSelection = (bookingId: string) => {
    bulkSelection.toggleSelection(bookingId);
  };

  const handleSelectAll = () => {
    bulkSelection.selectAll();
  };

  const handleSendEmails = async () => {
    if (bulkSelection.selectedCount === 0) {
      toast.error(t('bookingsPage.selectAtLeastOne'));
      return;
    }

    if (!emailSubject.trim() || !emailMessage.trim()) {
      toast.error(t('enterSubjectAndMessage'));
      return;
    }

    setSendingEmail(true);
    try {
      // Get selected bookings
      const selectedBookingsData = bulkSelection.getSelectedItems();
      
      // Collect unique emails
      const emailsSet = new Set<string>();
      selectedBookingsData.forEach(booking => {
        emailsSet.add(booking.payer.email);
      });

      // Call API to send emails
      for (const email of emailsSet) {
        await BookingService.sendBulkEmail({
          email,
          subject: emailSubject,
          message: emailMessage,
          bookingCount: selectedBookingsData.filter(b => b.payer.email === email).length
        });
      }

      toast.success(t('bookingsPage.emailSent', { count: emailsSet.size }));
      setShowEmailModal(false);
      setEmailSubject('');
      setEmailMessage('');
      bulkSelection.clearSelection();
    } catch (e) {
      console.error("Failed to send emails", e);
      toast.error(t('bulkEmailSendFailed'));
    } finally {
      setSendingEmail(false);
    }
  };

  const getStatusVariant = (status: BookingStatus): 'success' | 'warning' | 'danger' | 'info' | 'default' => {
    switch(status) {
      case BookingStatus.CONFIRMED: return 'success';
      case BookingStatus.PENDING: return 'warning';
      case BookingStatus.CANCELLED: return 'danger';
      case BookingStatus.COMPLETED: return 'info';
      default: return 'default';
    }
  };

  const getPaymentVariant = (status: PaymentStatus): 'info' | 'warning' | 'danger' | 'default' => {
    switch(status) {
        case PaymentStatus.PAID: return 'info';
        case PaymentStatus.PARTIAL: return 'warning';
        case PaymentStatus.UNPAID: return 'danger';
        case PaymentStatus.REFUNDED: return 'default';
        default: return 'default';
    }
  };

  const statusLabel = (status: string) => t(status.toLowerCase(), { defaultValue: status });
  const paymentStatusLabel = (status: string) => t(`bookingsPage.paymentStatuses.${status}`, { defaultValue: status });

  // Email Modal
  const EmailModal = () => {
    if (!showEmailModal) return null;

    const selectedCount = bulkSelection.selectedCount;
    const customerCount = new Set(
      bulkSelection.getSelectedItems()
        .map(b => b.payer.email)
    ).size;

    return createPortal(
      <div style={ {
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0, 
        backgroundColor: 'rgba(0, 0, 0, 0.5)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px'
      }}>
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '8px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          maxWidth: '600px',
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Header */}
          <div style={{
            padding: '24px',
            borderBottom: '1px solid var(--color-border)',
            flexShrink: 0
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
              {t('bookingsPage.sendEmailToCustomers', { count: customerCount })}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
              {t('bookingsPage.bookingsSelected', { count: selectedCount })}
            </p>
          </div>

          {/* Content */}
          <div style={{
            padding: '24px',
            flex: 1,
            overflowY: 'auto'
          }}>
            {/* Email Subject */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: 'var(--color-text-body)' }}>
                {t('emailSubject')}
              </label>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => {
                  setEmailSubject(e.target.value);
                }}
                placeholder={t('bookingsPage.emailSubjectPlaceholder')}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Email Message */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: 'var(--color-text-body)' }}>
                {t('emailMessage')}
              </label>
              <textarea
                value={emailMessage}
                onChange={(e) => {
                  setEmailMessage(e.target.value);
                }}
                placeholder={t('emailMessagePlaceholder')}
                rows={6}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                  resize: 'none'
                }}
              />
            </div>

            {/* Recipients Info */}
            <div style={{
              backgroundColor: 'var(--tint-blue-50)',
              border: '1px solid var(--tint-blue-200)',
              borderRadius: '6px',
              padding: '16px',
              fontSize: '14px',
              color: 'var(--tint-blue-text-800)'
            }}>
              <strong>{t('bookingsPage.recipients')}</strong> {t('bookingsPage.recipientsInfo', { count: customerCount })}
            </div>
          </div>

          {/* Footer */}
          <div style={{
            padding: '24px',
            borderTop: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface-muted)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            flexShrink: 0
          }}>
            <button
              type="button"
              onClick={() => setShowEmailModal(false)}
              disabled={sendingEmail}
              style={{
                padding: '10px 16px',
                borderRadius: '6px',
                border: '1px solid var(--color-border-light)',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-body)',
                fontWeight: '500',
                cursor: sendingEmail ? 'not-allowed' : 'pointer',
                opacity: sendingEmail ? 0.5 : 1
              }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={handleSendEmails}
              disabled={sendingEmail}
              style={{
                padding: '10px 16px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#dc2626',
                color: '#fff',
                fontWeight: '500',
                cursor: sendingEmail ? 'not-allowed' : 'pointer',
                opacity: sendingEmail ? 0.5 : 1
              }}
            >
              {sendingEmail ? t('sendingEmails') : t('sendEmail')}
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  // Sidebar / Modal for details
  const BookingDetailsPanel = ({ booking, onClose, onUpdate }: { booking: Booking, onClose: () => void, onUpdate: (b: Booking) => void }) => {
     if (!booking) return null;
     
     const [isEditing, setIsEditing] = useState(false);
     const [formData, setFormData] = useState<Booking>(booking);
     const [invoiceBusy, setInvoiceBusy] = useState<'pdf' | 'email' | null>(null);

     const remainingAmount = formData.totalAmount - formData.paidAmount;

     const handleDownloadInvoice = async () => {
        setInvoiceBusy('pdf');
        try {
            await BookingInvoiceService.downloadInvoicePdf(formData.id);
            toast.success(t('bookingsPage.invoiceDownloaded'));
        } catch (e) {
            console.error('Failed to download invoice', e);
            toast.error(e instanceof Error ? e.message : t('bookingsPage.invoiceDownloadFailed'));
        } finally {
            setInvoiceBusy(null);
        }
     };

     const handleEmailInvoice = async () => {
        setInvoiceBusy('email');
        try {
            const result = await BookingInvoiceService.sendInvoiceEmail(formData.id);
            toast.success(t('bookingsPage.invoiceEmailed', { invoiceNumber: result.invoiceNumber, to: result.to }));
        } catch (e) {
            console.error('Failed to email invoice', e);
            toast.error(e instanceof Error ? e.message : t('bookingsPage.invoiceEmailFailed'));
        } finally {
            setInvoiceBusy(null);
        }
     };

     const handleSave = () => {
        const validationError = validateBookingEdit(formData);
        if (validationError) {
           toast.error(validationError);
           return;
        }
        onUpdate(formData);
        setIsEditing(false);
     };

     const handleCancel = () => {
        setFormData(booking); // Reset
        setIsEditing(false);
     };

     const handleChange = (field: keyof Booking, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
     };

     const handlePayerChange = (field: keyof PayerDetails, value: string) => {
        setFormData(prev => ({
            ...prev,
            payer: { ...prev.payer, [field]: value }
        }));
     };

     const handleTravelerChange = (index: number, field: keyof Traveler, value: string) => {
        const newTravelers = [...formData.travelers];
        newTravelers[index] = { ...newTravelers[index], [field]: value };
        setFormData(prev => ({ ...prev, travelers: newTravelers }));
     };

     return (
      <div className="fixed inset-0 z-50 overflow-hidden">
        <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex">
          <div className="w-screen max-w-md">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
                        <div className="px-6 py-6 bg-gray-900 text-white flex justify-between items-start sticky top-0 z-10">
                           <div>
                                <h2 className="text-xl font-bold">{formData.tourTitle}</h2>
                                <p className="text-gray-400 text-sm mt-1">{t('bookingsPage.ref')} {formData.id}</p>
                           </div>
                           <Button onClick={onClose} variant="secondary" className="text-gray-400 hover:text-white !p-2">
                               <X className="h-6 w-6" />
                           </Button>
                        </div>
                        
                        <div className="flex-1 px-6 py-6 space-y-8 pb-20">
                            
                            {/* Actions Toolbar */}
                            <div className="flex flex-wrap justify-end gap-2">
                                {isEditing ? (
                                    <>
                                        <Button onClick={handleCancel} variant="secondary" size="sm">{t('cancel')}</Button>
                                        <Button onClick={handleSave} variant="primary" size="sm" icon={<Save className="h-4 w-4" />}>
                                            {t('saveChanges')}
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button
                                            onClick={handleDownloadInvoice}
                                            variant="secondary"
                                            size="sm"
                                            icon={<FileText className="h-4 w-4" />}
                                            disabled={invoiceBusy !== null}
                                        >
                                            {invoiceBusy === 'pdf' ? t('bookingsPage.downloading') : t('bookingsPage.invoicePdf')}
                                        </Button>
                                        <Button
                                            onClick={handleEmailInvoice}
                                            variant="secondary"
                                            size="sm"
                                            icon={<Mail className="h-4 w-4" />}
                                            disabled={invoiceBusy !== null}
                                        >
                                            {invoiceBusy === 'email' ? t('sendingEmails') : t('bookingsPage.emailInvoice')}
                                        </Button>
                                        <button
                                            onClick={() => handleDeleteBooking(formData)}
                                            disabled={!isSuperAdmin}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-red-50"
                                            title={isSuperAdmin ? t('bookingsPage.deleteBooking') : t('onlySuperAdminCanDelete')}
                                        >
                                            <Trash className="h-4 w-4" />
                                            {t('delete')}
                                        </button>
                                        <Button onClick={() => setIsEditing(true)} variant="secondary" size="sm" icon={<Edit2 className="h-4 w-4" />}>
                                            {t('bookingsPage.editBooking')}
                                        </Button>
                                    </>
                                )}
                            </div>

                            {/* Status Section */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="border rounded-xl p-4 bg-gray-50 text-center">
                                    <label className="text-xs uppercase text-gray-500 font-bold tracking-wide block mb-2">{t('bookingsPage.bookingStatus')}</label>
                                    {isEditing ? (
                                        <Select
                                            value={formData.status}
                                            onChange={e => handleChange('status', e.target.value)}
                                            options={Object.values(BookingStatus).map(s => ({ value: s, label: statusLabel(s) }))}
                                            fullWidth
                                        />
                                    ) : (
                                        <Badge variant={getStatusVariant(formData.status)} size="lg">
                                            {statusLabel(formData.status)}
                                        </Badge>
                                    )}
                                </div>

                                <div className="border rounded-xl p-4 bg-gray-50 text-center">
                                    <label className="text-xs uppercase text-gray-500 font-bold tracking-wide block mb-2">{t('paymentStatus')}</label>
                                    {isEditing ? (
                                        <Select
                                            value={formData.paymentStatus}
                                            onChange={e => handleChange('paymentStatus', e.target.value)}
                                            options={Object.values(PaymentStatus).map(s => ({ value: s, label: paymentStatusLabel(s) }))}
                                            fullWidth
                                        />
                                    ) : (
                                        <Badge variant={getPaymentVariant(formData.paymentStatus)} size="lg">
                                            {paymentStatusLabel(formData.paymentStatus)}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            {/* Financials */}
                            <div className="border rounded-xl p-4 bg-gray-50">
                                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center">
                                    <CreditCard className="h-4 w-4 mr-2" /> {t('bookingsPage.financials')}
                                </h3>
                                <div className="space-y-2 text-sm">
                                    {/* Show promo code discount if applied */}
                                    {formData.promoCode && formData.discountAmount && (
                                        <>
                                            <div className="flex justify-between text-purple-600 bg-purple-50 -mx-4 px-4 py-2 rounded">
                                                <span className="flex items-center gap-1 font-medium">
                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                                    </svg>
                                                    {t('bookingsPage.promoCodeApplied')}
                                                </span>
                                            </div>
                                            <div className="bg-purple-50 -mx-4 px-4 pb-3 space-y-1">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600 text-xs">{t('code')}:</span>
                                                    <span className="font-mono font-bold text-purple-700 text-sm">{formData.promoCode}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600 text-xs">{t('bookingsPage.discount')}:</span>
                                                    <span className="font-bold text-purple-700">-{formatCurrency(formData.discountAmount)}</span>
                                                </div>
                                            </div>
                                            <div className="border-t border-gray-200 pt-2"></div>
                                        </>
                                    )}
                                    
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">{t('totalAmount')}</span>
                                        <span className="font-medium">{formatCurrency(formData.totalAmount)}</span>
                                    </div>
                                    <div className="flex justify-between text-green-600">
                                        <span>{t('paidAmount')}</span>
                                        <span className="font-bold">-{formatCurrency(formData.paidAmount)}</span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900">
                                        <span>{t('bookingsPage.remainingDue')}</span>
                                        <span>{formatCurrency(remainingAmount)}</span>
                                    </div>
                                    <div className="pt-2 mt-2 border-t border-gray-200">
                                        <span className="text-xs text-gray-400">{t('bookingsPage.stripeTransactionId')}</span>
                                        <p className="font-mono text-xs text-gray-600 truncate">{formData.transactionId || t('bookingsPage.notAvailable')}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment collection - only when there is an outstanding amount */}
                            {remainingAmount > 0 && !isEditing && (
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center">
                                        <CreditCard className="h-4 w-4 mr-2" /> {t('bookingsPage.collectPayment')}
                                    </h3>
                                    <StripeWrapper
                                        booking={formData}
                                        onPaymentSuccess={(updatedBooking) => {
                                            setFormData(updatedBooking);
                                            onUpdate(updatedBooking);
                                        }}
                                    />
                                </div>
                            )}

                            {/* Payer Details */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center">
                                    <User className="h-4 w-4 mr-2" /> {t('bookingsPage.payerDetails')}
                                </h3>
                                <div className="bg-white border rounded-lg p-4 space-y-3 text-sm">
                                    {isEditing ? (
                                        <>
                                            <div>
                                                <label className="block text-xs text-gray-500">{t('firstName')}</label>
                                                <input type="text" className="w-full border p-1 rounded" value={formData.payer.firstName} onChange={e => handlePayerChange('firstName', e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500">{t('lastName')}</label>
                                                <input type="text" className="w-full border p-1 rounded" value={formData.payer.lastName} onChange={e => handlePayerChange('lastName', e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500">{t('bookingsPage.email')}</label>
                                                <input type="text" className="w-full border p-1 rounded" value={formData.payer.email} onChange={e => handlePayerChange('email', e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500">{t('bookingsPage.phone')}</label>
                                                <input type="text" className="w-full border p-1 rounded" value={formData.payer.phone} onChange={e => handlePayerChange('phone', e.target.value)} />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <p><span className="text-gray-500 block text-xs">{t('bookingsPage.name')}</span> {formData.payer.firstName} {formData.payer.lastName}</p>
                                            <p><span className="text-gray-500 block text-xs">{t('bookingsPage.email')}</span> {formData.payer.email}</p>
                                            <p><span className="text-gray-500 block text-xs">{t('bookingsPage.phone')}</span> {formData.payer.phone}</p>
                                            <p><span className="text-gray-500 block text-xs">{t('address')}</span> {formData.payer.address}, {formData.payer.zipCode} {formData.payer.city}, {formData.payer.country}</p>
                                        </>
                                    )}
                                </div>
                            </div>

                             {/* Travelers */}
                             <div>
                                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center">
                                    <Users className="h-4 w-4 mr-2" /> {t('bookingsPage.travelers')} ({formData.participants})
                                </h3>
                                <div className="space-y-3">
                                    {formData.travelers.map((traveler, idx) => (
                                        <div key={idx} className="bg-white border rounded-lg p-3 text-sm">
                                            {isEditing ? (
                                                <div className="space-y-2">
                                                    <div className="font-bold text-xs text-gray-400 uppercase">{t('bookingsPage.travelerN', { number: idx + 1 })}</div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        <input type="text" placeholder={t('firstName')} className="border p-1 rounded text-xs" value={traveler.firstName} onChange={e => handleTravelerChange(idx, 'firstName', e.target.value)} />
                                                        <input type="text" placeholder={t('lastName')} className="border p-1 rounded text-xs" value={traveler.lastName} onChange={e => handleTravelerChange(idx, 'lastName', e.target.value)} />
                                                    </div>
                                                    <input type="text" placeholder={t('bookingsPage.ssn')} className="w-full border p-1 rounded text-xs" value={traveler.ssn} onChange={e => handleTravelerChange(idx, 'ssn', e.target.value)} />
                                                    <input type="text" placeholder={t('roomPref')} className="w-full border p-1 rounded text-xs" value={traveler.roomPreference} onChange={e => handleTravelerChange(idx, 'roomPreference', e.target.value)} />
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="font-bold text-gray-900">{traveler.firstName} {traveler.lastName}</span>
                                                        {traveler.isPayer && <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">{t('bookingsPage.payer')}</span>}
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600">
                                                        <div>
                                                            <span className="block text-gray-400">{t('bookingsPage.ssnDob')}</span>
                                                            {traveler.ssn}
                                                        </div>
                                                        <div>
                                                            <span className="block text-gray-400">{t('bookingsPage.phone')}</span>
                                                            {traveler.phone}
                                                        </div>
                                                        <div className="col-span-2 mt-1">
                                                            <span className="block text-gray-400">{t('bookingsPage.roomPreference')}</span>
                                                            {traveler.roomPreference || t('bookingsPage.none')}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Trip Info */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center">
                                    <Calendar className="h-4 w-4 mr-2" /> {t('bookingsPage.tripDetails')}
                                </h3>
                                <div className="bg-white border rounded-lg p-4 text-sm space-y-2">
                                     <p><span className="text-gray-500 block text-xs">{t('tour')}</span> {formData.tourTitle}</p>
                                     <p><span className="text-gray-500 block text-xs">{t('bookingsPage.startDate')}</span> {formData.tripDate}</p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
     );
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap gap-3 justify-between items-center mb-8">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('allBookings')}</h1>
            <p className="text-gray-500">{t('bookingsPage.subtitle')}</p>
        </div>
        <Button variant="secondary-dark" icon={<Download className="h-4 w-4" />} onClick={handleExportCSV}>
          {t('bookingsPage.exportCsv')}
        </Button>
      </div>


      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200">
          {/* Search & Filters - Single Line */}
          <div className="flex flex-wrap gap-3 items-center mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={t('bookingsPage.searchPlaceholder')}
                className="pl-10 pr-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Filters */}
            <select
              className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">{t('allStatus')}</option>
              {Object.values(BookingStatus).map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
            </select>
            <select
              className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="ALL">{t('bookingsPage.allPayments')}</option>
              {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{paymentStatusLabel(s)}</option>)}
            </select>
            <select
              className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
              value={tourFilter}
              onChange={(e) => setTourFilter(e.target.value)}
            >
              <option value="ALL">{t('allTours')}</option>
              {uniqueTours.map(tour => <option key={tour} value={tour}>{tour}</option>)}
            </select>

            {/* Date Range */}
            <label className="text-sm text-gray-600 font-medium whitespace-nowrap">{t('tripDate')}:</label>
            <input
              type="date"
              value={dateFromFilter}
              onChange={(e) => setDateFromFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-2 py-2 text-sm w-[130px]"
              placeholder={t('bookingsPage.from')}
            />
            <span className="text-gray-400">{t('to')}</span>
            <input
              type="date"
              value={dateToFilter}
              onChange={(e) => setDateToFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-2 py-2 text-sm w-[130px]"
              placeholder={t('bookingsPage.to')}
            />
            {(dateFromFilter || dateToFilter) && (
              <Button
                onClick={() => {
                  setDateFromFilter('');
                  setDateToFilter('');
                }}
                variant="secondary-dark"
                size="sm"
                className="text-xs"
              >
                {t('bookingsPage.clearDates')}
              </Button>
            )}
          </div>

          {/* Bulk Actions Toolbar */}
          {bulkSelection.selectedCount > 0 && (
            <BulkActionsToolbar
              selectedCount={bulkSelection.selectedCount}
              actions={[
                {
                  id: 'send-email',
                  label: t('sendEmail'),
                  icon: <Mail className="h-4 w-4" />,
                  variant: 'primary',
                  onClick: () => setShowEmailModal(true)
                },
                {
                  id: 'delete',
                  label: t('delete'),
                  icon: <Trash className="h-4 w-4" />,
                  variant: 'danger',
                  confirm: true,
                  confirmMessage: t('bookingsPage.confirmBulkDelete', { count: bulkSelection.selectedCount }),
                  disabled: !isSuperAdmin,
                  onClick: handleBulkDelete
                }
              ]}
              onClearSelection={() => bulkSelection.clearSelection()}
            />
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                  <button
                    onClick={handleSelectAll}
                    className="inline-flex items-center justify-center h-5 w-5 hover:bg-gray-200 rounded"
                    title={bulkSelection.isAllSelected ? t('deselectAllWaitlist') : t('selectAllWaitlist')}
                  >
                    {bulkSelection.isAllSelected ? (
                      <CheckSquare className="h-5 w-5 text-blue-600" />
                    ) : (
                      <Square className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('bookingId')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('customer')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('tour')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('tripDate')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('status')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('bookingsPage.payment')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('bookingsPage.paidTotal')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky right-0 z-10 bg-gray-50">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedBookings.length > 0 ? paginatedBookings.map((booking) => (
                <tr 
                  key={booking.id} 
                  className={`hover:bg-gray-50 transition ${bulkSelection.isSelected(booking.id) ? 'bg-blue-50' : ''}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleBookingSelection(booking.id)}
                      className="inline-flex items-center justify-center h-5 w-5 hover:bg-gray-200 rounded"
                    >
                      {bulkSelection.isSelected(booking.id) ? (
                        <CheckSquare className="h-5 w-5 text-blue-600" />
                      ) : (
                        <Square className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                    {booking.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                    <div className="text-sm font-medium text-gray-900 inline">{booking.customerName}</div>
                    <span className="text-sm text-gray-500 mx-2">—</span>
                    <span className="text-sm text-gray-500 inline">{booking.payer.email}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap cursor-pointer flex items-center gap-2" onClick={() => setSelectedBooking(booking)}>
                    <div className="text-sm text-gray-900 truncate">{booking.tourTitle}</div>
                    {booking.promoCode && (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 flex-shrink-0">
                        <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        {booking.promoCode}
                      </span>
                    )}
                    {booking.discountAmount && (
                      <span className="text-xs text-purple-600 font-medium flex-shrink-0">{t('bookingsPage.saved')}: {formatCurrency(booking.discountAmount)}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                    {booking.tripDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getStatusVariant(booking.status)} size="sm">
                      {statusLabel(booking.status)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getPaymentVariant(booking.paymentStatus)} size="sm">
                      {paymentStatusLabel(booking.paymentStatus)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="text-gray-900 font-medium inline">{formatCurrency(booking.paidAmount)} <span className="text-gray-400 font-normal">/ {formatCurrency(booking.totalAmount)}</span>
                      {booking.totalAmount - booking.paidAmount > 0 && (
                          <span className="text-xs text-red-500 ml-2">{t('bookingsPage.due')}: {formatCurrency(booking.totalAmount - booking.paidAmount)}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium sticky right-0 bg-white border-l border-gray-200">
                    <div className="relative inline-block text-left">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenActionMenu(openActionMenu === booking.id ? null : booking.id);
                        }}
                        className="p-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                        title={t('actions')}
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                      {openActionMenu === booking.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenActionMenu(null);
                            }}
                          />
                          <div className="absolute right-0 z-20 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                            <button
                              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenActionMenu(null);
                                setSelectedBooking(booking);
                              }}
                            >
                              <Eye className="h-4 w-4 text-blue-500" />
                              {t('view')}
                            </button>
                            <button
                              disabled={!isSuperAdmin}
                              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                              title={isSuperAdmin ? undefined : t('onlySuperAdminCanDelete')}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenActionMenu(null);
                                handleDeleteBooking(booking);
                              }}
                            >
                              <Trash className="h-4 w-4" />
                              {t('delete')}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                        {t('bookingsPage.noBookingsFound')}
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          perPage={perPage}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={setCurrentPage}
          onPerPageChange={setPerPage}
        />
      </div>

      {/* Slide-over Modal */}
      {selectedBooking && <BookingDetailsPanel booking={selectedBooking} onClose={() => setSelectedBooking(null)} onUpdate={handleBookingUpdate} />}
      
      {/* Email Modal */}
      <EmailModal />
    </div>
  );
};
