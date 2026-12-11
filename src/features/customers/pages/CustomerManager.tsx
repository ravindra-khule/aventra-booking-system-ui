import React, { useEffect, useMemo, useState } from 'react';
import { Customer } from '../types/customer.types';
import { Booking, BookingStatus } from '../../bookings/types/booking.types';
import { CustomerService } from '../services/customer.service';
import { BookingService } from '../../bookings/services/booking.service';
import { Search, User, Mail, Phone, MapPin, DollarSign, ShoppingBag, Calendar, Edit2, Save, X, Eye, ChevronDown, ChevronUp, CheckSquare, Square, Trash2 } from 'lucide-react';
import { Button, Badge, Card, Input } from '../../../shared/components/ui';
import { BulkActionsToolbar } from '../../../shared/components/BulkActionsToolbar';
import { Pagination } from '../../../shared/components/Pagination';
import { useBulkSelection } from '../../../shared/hooks/useBulkSelection';
import { useCurrency } from '../../../shared/hooks/useCurrency';
import { usePagination } from '../../../shared/hooks/usePagination';
import { formatCurrency, formatDate } from '../../../shared/utils';
import { useAuth } from '../../../../context/AuthContext';
import { useTranslation } from 'react-i18next';

export const CustomerManager = () => {
  const { t } = useTranslation();
  const { isSuperAdmin } = useAuth();
  const currency = useCurrency();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [bookingsFilter, setBookingsFilter] = useState<string>('ALL');
  const [activityFilter, setActivityFilter] = useState<string>('ALL');
  const [tripFilter, setTripFilter] = useState<string>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [tourFilter, setTourFilter] = useState<string>('ALL');
  const [dateField, setDateField] = useState<'LAST_BOOKING' | 'REGISTERED'>('LAST_BOOKING');
  const [dateFromFilter, setDateFromFilter] = useState<string>('');
  const [dateToFilter, setDateToFilter] = useState<string>('');
  const [minSpent, setMinSpent] = useState<string>('');
  const [maxSpent, setMaxSpent] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('DEFAULT');
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Bulk email modal state
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  // Bulk selection hook
  const bulkSelection = useBulkSelection(filteredCustomers);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await CustomerService.getAll();
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (error) {
      console.error('Failed to fetch customers', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    BookingService.getAll()
      .then(setAllBookings)
      .catch(err => console.error('Failed to fetch bookings for filters', err));
  }, []);

  const uniqueCountries = useMemo(
    () => Array.from(new Set(customers.map(c => c.country).filter(Boolean))).sort(),
    [customers]
  );

  const customerBookingsMap = useMemo(() => {
    const map = new Map<string, Booking[]>();
    allBookings.forEach(b => {
      const key = String(b.customerId);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(b);
    });
    return map;
  }, [allBookings]);

  const uniqueTours = useMemo(
    () => Array.from(new Set(
      allBookings.filter(b => b.status !== BookingStatus.CANCELLED).map(b => b.tourTitle)
    )).sort(),
    [allBookings]
  );

  const hasActiveFilters = bookingsFilter !== 'ALL' || activityFilter !== 'ALL' || tripFilter !== 'ALL' ||
    countryFilter !== 'ALL' || tourFilter !== 'ALL' || dateFromFilter !== '' || dateToFilter !== '' ||
    minSpent !== '' || maxSpent !== '' || sortBy !== 'DEFAULT';

  const clearFilters = () => {
    setBookingsFilter('ALL');
    setActivityFilter('ALL');
    setTripFilter('ALL');
    setCountryFilter('ALL');
    setTourFilter('ALL');
    setDateFromFilter('');
    setDateToFilter('');
    setMinSpent('');
    setMaxSpent('');
    setSortBy('DEFAULT');
  };

  useEffect(() => {
    let result = customers;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(c =>
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      );
    }

    if (bookingsFilter === 'WITH_BOOKINGS') {
      result = result.filter(c => c.totalBookings > 0);
    } else if (bookingsFilter === 'NO_BOOKINGS') {
      result = result.filter(c => c.totalBookings === 0);
    } else if (bookingsFilter === 'REPEAT') {
      result = result.filter(c => c.totalBookings >= 2);
    }

    if (activityFilter !== 'ALL') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 90);
      const cutoffStr = cutoff.toISOString().slice(0, 10);
      result = activityFilter === 'ACTIVE'
        ? result.filter(c => !!c.lastBookingDate && c.lastBookingDate.slice(0, 10) >= cutoffStr)
        : result.filter(c => !c.lastBookingDate || c.lastBookingDate.slice(0, 10) < cutoffStr);
    }

    if (tripFilter !== 'ALL') {
      const todayStr = new Date().toISOString().slice(0, 10);
      const hasUpcoming = (c: Customer) =>
        (customerBookingsMap.get(c.id) || []).some(
          b => b.tripDate >= todayStr && b.status !== BookingStatus.CANCELLED && b.status !== BookingStatus.COMPLETED
        );
      result = result.filter(c => (tripFilter === 'UPCOMING') === hasUpcoming(c));
    }

    if (countryFilter !== 'ALL') {
      result = result.filter(c => c.country === countryFilter);
    }

    if (tourFilter !== 'ALL') {
      result = result.filter(c =>
        (customerBookingsMap.get(c.id) || []).some(
          b => b.tourTitle === tourFilter && b.status !== BookingStatus.CANCELLED
        )
      );
    }

    const dateValue = (c: Customer) =>
      (dateField === 'REGISTERED' ? c.createdDate : c.lastBookingDate) || '';
    if (dateFromFilter) {
      result = result.filter(c => dateValue(c).slice(0, 10) >= dateFromFilter);
    }
    if (dateToFilter) {
      result = result.filter(c => dateValue(c).slice(0, 10) <= dateToFilter);
    }

    if (minSpent !== '') {
      result = result.filter(c => c.totalSpent >= Number(minSpent));
    }
    if (maxSpent !== '') {
      result = result.filter(c => c.totalSpent <= Number(maxSpent));
    }

    if (sortBy !== 'DEFAULT') {
      result = [...result].sort((a, b) => {
        switch (sortBy) {
          case 'NAME': return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
          case 'BOOKINGS': return b.totalBookings - a.totalBookings;
          case 'SPENT': return b.totalSpent - a.totalSpent;
          case 'RECENT_BOOKING': return (b.lastBookingDate || '').localeCompare(a.lastBookingDate || '');
          case 'NEWEST': return (b.createdDate || '').localeCompare(a.createdDate || '');
          default: return 0;
        }
      });
    }

    setFilteredCustomers(result);
  }, [search, bookingsFilter, activityFilter, tripFilter, countryFilter, tourFilter, dateField, dateFromFilter, dateToFilter, minSpent, maxSpent, sortBy, customers, customerBookingsMap]);

  // Pagination over the filtered result set (resets to page 1 when search changes)
  const {
    paginatedItems: paginatedCustomers,
    currentPage,
    perPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    setCurrentPage,
    setPerPage,
  } = usePagination(filteredCustomers, {
    perPage: 10,
    resetDeps: [search, bookingsFilter, activityFilter, tripFilter, countryFilter, tourFilter, dateFromFilter, dateToFilter, minSpent, maxSpent, sortBy],
  });

  const handleViewCustomer = async (customer: Customer) => {
    setSelectedCustomer(customer);
    const bookings = await CustomerService.getCustomerBookings(customer.id);
    setCustomerBookings(bookings);
  };

  const handleUpdateCustomer = async (updatedCustomer: Customer) => {
    try {
      await CustomerService.update(updatedCustomer.id, updatedCustomer);
      setCustomers(prev => prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
      setSelectedCustomer(updatedCustomer);
      alert(t('admin:customerUpdated'));
    } catch (error) {
      console.error('Failed to update customer', error);
      alert(t('admin:failedToUpdateCustomer'));
    }
  };

  const handleDeleteCustomer = async (customer: Customer) => {
    if (!isSuperAdmin) return;
    if (!window.confirm(t('admin:confirmDeleteCustomer', { name: `${customer.firstName} ${customer.lastName}` }))) {
      return;
    }
    try {
      await CustomerService.delete(customer.id);
      if (selectedCustomer?.id === customer.id) {
        setSelectedCustomer(null);
        setCustomerBookings([]);
      }
      await fetchCustomers();
    } catch (error) {
      console.error('Failed to delete customer', error);
      alert(error instanceof Error ? error.message : t('admin:failedToDeleteCustomer'));
    }
  };

  const handleExportSelected = () => {
    const selected = bulkSelection.getSelectedItems();
    if (selected.length === 0) return;

    const headers = [
      t('admin:id'),
      t('admin:firstName'),
      t('admin:lastName'),
      t('admin:email'),
      t('admin:phone'),
      t('admin:city'),
      t('admin:country'),
      t('admin:totalBookingsLabel'),
      t('admin:customersPage.csvTotalSpent'),
      t('admin:lastBooking'),
    ];
    const rows = selected.map(c => [
      c.id,
      c.firstName,
      c.lastName,
      c.email,
      c.phone,
      c.city,
      c.country,
      String(c.totalBookings),
      String(c.totalSpent),
      c.lastBookingDate ? new Date(c.lastBookingDate).toLocaleDateString() : '',
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSendBulkEmail = async () => {
    const selected = bulkSelection.getSelectedItems();
    if (selected.length === 0) {
      alert(t('admin:selectAtLeastOneCustomer'));
      return;
    }
    if (!emailSubject.trim() || !emailMessage.trim()) {
      alert(t('admin:enterSubjectAndMessage'));
      return;
    }

    setSendingEmail(true);
    try {
      const API_BASE = (import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:5500') as string;
      const emails = Array.from(new Set(selected.map(c => c.email).filter(Boolean)));

      const results = await Promise.allSettled(
        emails.map(email =>
          fetch(`${API_BASE}/api/emails/send.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: email,
              subject: emailSubject,
              data: { message: emailMessage },
            }),
          }).then(async res => {
            const json = await res.json().catch(() => ({}));
            if (!res.ok || !json.success) throw new Error(json.error || `Failed for ${email}`);
            return json;
          })
        )
      );

      const failed = results.filter(r => r.status === 'rejected').length;
      const sent = results.length - failed;

      if (failed === 0) {
        alert(t('admin:bulkEmailSentSuccess').replace('{count}', String(sent)));
      } else {
        alert(t('admin:bulkEmailSentPartial').replace('{sent}', String(sent)).replace('{failed}', String(failed)));
      }

      setShowEmailModal(false);
      setEmailSubject('');
      setEmailMessage('');
      bulkSelection.clearSelection();
    } catch (error) {
      console.error('Failed to send bulk email', error);
      alert(t('admin:bulkEmailSendFailed'));
    } finally {
      setSendingEmail(false);
    }
  };

  // Customer Details Panel Component
  const CustomerDetailsPanel = ({ 
    customer, 
    bookings, 
    onClose, 
    onUpdate 
  }: { 
    customer: Customer; 
    bookings: Booking[]; 
    onClose: () => void; 
    onUpdate: (c: Customer) => void;
  }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Customer>(customer);
    const [showBookings, setShowBookings] = useState(true);

    const handleSave = () => {
      onUpdate(formData);
      setIsEditing(false);
    };

    const handleCancel = () => {
      setFormData(customer);
      setIsEditing(false);
    };

    const getStatusColor = (status: string) => {
      switch(status) {
        case 'CONFIRMED': return 'bg-green-100 text-green-800';
        case 'PENDING': return 'bg-yellow-100 text-yellow-800';
        case 'CANCELLED': return 'bg-red-100 text-red-800';
        case 'COMPLETED': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    return (
      <div className="fixed inset-0 z-50 overflow-hidden">
        <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex">
          <div className="w-screen max-w-2xl">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
              {/* Header */}
              <div className="px-6 py-6 bg-blue-900 text-white flex justify-between items-start sticky top-0 z-10">
                <div>
                  <h2 className="text-2xl font-bold">{formData.firstName} {formData.lastName}</h2>
                  <p className="text-blue-200 text-sm mt-1">{t('admin:customerId')}: {customer.id}</p>
                </div>
                <button onClick={onClose} className="text-blue-200 hover:text-white">
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-gray-50 border-b">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <div className="flex items-center text-gray-500 text-sm mb-1">
                    <ShoppingBag className="h-4 w-4 mr-1" />
                    {t('admin:totalBookingsLabel')}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{customer.totalBookings}</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <div className="flex items-center text-gray-500 text-sm mb-1">
                    <DollarSign className="h-4 w-4 mr-1" />
                    {t('admin:totalSpent')}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{customer.totalSpent.toLocaleString()} {currency}</div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 px-6 py-6 space-y-6">
                {/* Edit Button */}
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" />
                    {t('admin:editCustomerDetails')}
                  </button>
                )}

                {/* Contact Information */}
                <div className="border rounded-xl p-6 bg-white shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2 text-blue-600" />
                    {t('admin:contactInformation')}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                          {t('admin:firstName')}
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          />
                        ) : (
                          <p className="text-gray-900 font-medium">{formData.firstName}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                          {t('admin:lastName')}
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          />
                        ) : (
                          <p className="text-gray-900 font-medium">{formData.lastName}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                        <Mail className="h-3 w-3 inline mr-1" />
                        {t('admin:email')}
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                      ) : (
                        <p className="text-gray-900">{formData.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                        <Phone className="h-3 w-3 inline mr-1" />
                        {t('admin:phone')}
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                      ) : (
                        <p className="text-gray-900">{formData.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                        <MapPin className="h-3 w-3 inline mr-1" />
                        {t('admin:address')}
                      </label>
                      {isEditing ? (
                        <>
                          <input
                            type="text"
                            placeholder={t('admin:streetAddress')}
                            value={formData.address}
                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-2"
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              placeholder={t('admin:zipCode')}
                              value={formData.zipCode}
                              onChange={(e) => setFormData({...formData, zipCode: e.target.value})}
                              className="border border-gray-300 rounded-lg px-3 py-2"
                            />
                            <input
                              type="text"
                              placeholder={t('admin:city')}
                              value={formData.city}
                              onChange={(e) => setFormData({...formData, city: e.target.value})}
                              className="border border-gray-300 rounded-lg px-3 py-2"
                            />
                            <input
                              type="text"
                              placeholder={t('admin:country')}
                              value={formData.country}
                              onChange={(e) => setFormData({...formData, country: e.target.value})}
                              className="border border-gray-300 rounded-lg px-3 py-2"
                            />
                          </div>
                        </>
                      ) : (
                        <p className="text-gray-900">
                          {formData.address}<br />
                          {formData.zipCode} {formData.city}<br />
                          {formData.country}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                        {t('admin:notes')}
                      </label>
                      {isEditing ? (
                        <textarea
                          value={formData.notes || ''}
                          onChange={(e) => setFormData({...formData, notes: e.target.value})}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[80px]"
                          placeholder={t('admin:addNotes')}
                        />
                      ) : (
                        <p className="text-gray-900">{formData.notes || t('admin:noNotes')}</p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {isEditing && (
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={handleSave}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Save className="h-4 w-4" />
                        {t('admin:saveChanges')}
                      </button>
                      <button
                        onClick={handleCancel}
                        className="flex-1 flex items-center justify-center gap-2 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                      >
                        <X className="h-4 w-4" />
                        {t('admin:cancelEdit')}
                      </button>
                    </div>
                  )}
                </div>

                {/* Customer Metadata */}
                <div className="border rounded-xl p-6 bg-white shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                    {t('admin:customerHistory')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">{t('admin:firstBooking')}:</span>
                      <p className="font-medium text-gray-900">{new Date(customer.createdDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">{t('admin:lastBooking')}:</span>
                      <p className="font-medium text-gray-900">
                        {customer.lastBookingDate ? new Date(customer.lastBookingDate).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Booking History */}
                <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
                  <button
                    onClick={() => setShowBookings(!showBookings)}
                    className="w-full px-6 py-4 bg-gray-50 border-b flex justify-between items-center hover:bg-gray-100 transition-colors"
                  >
                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                      <ShoppingBag className="h-5 w-5 mr-2 text-blue-600" />
                      {t('admin:bookingHistory')} ({bookings.length})
                    </h3>
                    {showBookings ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </button>
                  
                  {showBookings && (
                    <div className="p-6">
                      {bookings.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">{t('admin:noBookingsYet')}</p>
                      ) : (
                        <div className="space-y-4">
                          {bookings.map(booking => (
                            <div key={booking.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-bold text-gray-900">{booking.tourTitle}</h4>
                                  <p className="text-sm text-gray-500">{t('admin:bookingId')}: {booking.id}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                  {t(`admin:${booking.status.toLowerCase()}`, { defaultValue: booking.status })}
                                </span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-3">
                                <div>
                                  <span className="text-gray-500">{t('admin:bookingDate')}:</span>
                                  <p className="font-medium">{new Date(booking.bookingDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                  <span className="text-gray-500">{t('admin:tripDate')}:</span>
                                  <p className="font-medium">{new Date(booking.tripDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                  <span className="text-gray-500">{t('admin:participants')}:</span>
                                  <p className="font-medium">{booking.participants}</p>
                                </div>
                                <div>
                                  <span className="text-gray-500">{t('admin:totalAmount')}:</span>
                                  <p className="font-medium">{booking.totalAmount.toLocaleString()} {currency}</p>
                                </div>
                                <div>
                                  <span className="text-gray-500">{t('admin:paidAmount')}:</span>
                                  <p className="font-medium text-green-600">{booking.paidAmount.toLocaleString()} {currency}</p>
                                </div>
                                <div>
                                  <span className="text-gray-500">{t('admin:paymentStatus')}:</span>
                                  <p className="font-medium">{t(`admin:customersPage.paymentStatuses.${booking.paymentStatus.toLowerCase()}`, { defaultValue: booking.paymentStatus })}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return <div className="p-4 sm:p-8">{t('admin:customersPage.loadingCustomers')}</div>;
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('admin:customerManager')}</h1>
        <p className="text-gray-600">{t('admin:manageCustomerProfilesDesc')}</p>
      </div>

      {/* Search & Filters */}
      <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border">
        <div className="flex flex-wrap gap-3 items-center mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('admin:searchCustomers')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>

          {/* Filters */}
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={bookingsFilter}
            onChange={(e) => setBookingsFilter(e.target.value)}
          >
            <option value="ALL">{t('admin:allCustomers')}</option>
            <option value="WITH_BOOKINGS">{t('admin:withBookings')}</option>
            <option value="NO_BOOKINGS">{t('admin:noBookings')}</option>
            <option value="REPEAT">{t('admin:repeatCustomers')}</option>
          </select>
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
          >
            <option value="ALL">{t('admin:allActivity')}</option>
            <option value="ACTIVE">{t('admin:activeLast90Days')}</option>
            <option value="INACTIVE">{t('admin:inactive90Days')}</option>
          </select>
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={tripFilter}
            onChange={(e) => setTripFilter(e.target.value)}
          >
            <option value="ALL">{t('admin:allTrips')}</option>
            <option value="UPCOMING">{t('admin:upcomingTrip')}</option>
            <option value="NONE">{t('admin:noUpcomingTrip')}</option>
          </select>
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
          >
            <option value="ALL">{t('admin:allCountries')}</option>
            {uniqueCountries.map(country => <option key={country} value={country}>{country}</option>)}
          </select>
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={tourFilter}
            onChange={(e) => setTourFilter(e.target.value)}
          >
            <option value="ALL">{t('admin:allTours')}</option>
            {uniqueTours.map(tour => <option key={tour} value={tour}>{tour}</option>)}
          </select>

          {/* Date Range */}
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={dateField}
            onChange={(e) => setDateField(e.target.value as 'LAST_BOOKING' | 'REGISTERED')}
          >
            <option value="LAST_BOOKING">{t('admin:lastBooking')}</option>
            <option value="REGISTERED">{t('admin:registeredDate')}</option>
          </select>
          <input
            type="date"
            value={dateFromFilter}
            onChange={(e) => setDateFromFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-2 text-sm w-[130px]"
          />
          <span className="text-gray-400">{t('admin:to')}</span>
          <input
            type="date"
            value={dateToFilter}
            onChange={(e) => setDateToFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-2 text-sm w-[130px]"
          />

          {/* Spend Range */}
          <input
            type="number"
            min="0"
            placeholder={t('admin:minSpent')}
            value={minSpent}
            onChange={(e) => setMinSpent(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-2 text-sm w-[110px]"
          />
          <input
            type="number"
            min="0"
            placeholder={t('admin:maxSpent')}
            value={maxSpent}
            onChange={(e) => setMaxSpent(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-2 text-sm w-[110px]"
          />

          {/* Sort */}
          <select
            className="border border-gray-300 rounded-lg pl-2.5 pr-8 py-2 text-sm bg-white"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            title={t('admin:sortBy')}
          >
            <option value="DEFAULT">{t('admin:sortDefault')}</option>
            <option value="NAME">{t('admin:sortNameAZ')}</option>
            <option value="BOOKINGS">{t('admin:sortMostBookings')}</option>
            <option value="SPENT">{t('admin:sortHighestSpent')}</option>
            <option value="RECENT_BOOKING">{t('admin:sortRecentBooking')}</option>
            <option value="NEWEST">{t('admin:sortNewestCustomer')}</option>
          </select>

          {hasActiveFilters && (
            <Button
              onClick={clearFilters}
              variant="secondary-dark"
              size="sm"
              className="text-xs"
            >
              {t('admin:clearFilters')}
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
                label: t('admin:sendBulkEmail'),
                icon: <Mail className="h-4 w-4" />,
                variant: 'primary',
                onClick: () => setShowEmailModal(true)
              },
              {
                id: 'export',
                label: t('admin:exportCustomers'),
                icon: <ShoppingBag className="h-4 w-4" />,
                variant: 'secondary-dark',
                onClick: handleExportSelected
              }
            ]}
            onClearSelection={() => bulkSelection.clearSelection()}
          />
        )}
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{t('admin:totalCustomersLabel')}</p>
              <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
            </div>
            <User className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{t('admin:totalBookingsLabel')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {customers.reduce((sum, c) => sum + c.totalBookings, 0)}
              </p>
            </div>
            <ShoppingBag className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{t('admin:totalSpent')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {customers.reduce((sum, c) => sum + c.totalSpent, 0).toLocaleString()} {currency}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                  <button
                    onClick={() => bulkSelection.selectAll()}
                    className="inline-flex items-center justify-center h-5 w-5 hover:bg-gray-200 rounded"
                    title={bulkSelection.isAllSelected ? t('admin:deselectAllCustomers') : t('admin:selectAllCustomers')}
                  >
                    {bulkSelection.isAllSelected ? (
                      <CheckSquare className="h-5 w-5 text-blue-600" />
                    ) : (
                      <Square className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:customerTableHeader')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:contactTableHeader')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:locationTableHeader')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:bookings')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:totalSpent')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:lastBooking')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin:actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    {t('admin:noCustomersFound')}
                  </td>
                </tr>
              ) : (
                paginatedCustomers.map(customer => (
                  <tr 
                    key={customer.id} 
                    className={`hover:bg-gray-50 transition-colors ${bulkSelection.isSelected(customer.id) ? 'bg-blue-50' : ''}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => bulkSelection.toggleSelection(customer.id)}
                        className="inline-flex items-center justify-center h-5 w-5 hover:bg-gray-200 rounded"
                      >
                        {bulkSelection.isSelected(customer.id) ? (
                          <CheckSquare className="h-5 w-5 text-blue-600" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-gray-900">
                          {customer.firstName} {customer.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{customer.id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900 flex items-center">
                          <Mail className="h-3 w-3 mr-1 text-gray-400" />
                          {customer.email}
                        </div>
                        <div className="text-gray-500 flex items-center mt-1">
                          <Phone className="h-3 w-3 mr-1 text-gray-400" />
                          {customer.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{customer.city}</div>
                      <div className="text-sm text-gray-500">{customer.country}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm font-medium text-gray-900">
                        <ShoppingBag className="h-4 w-4 mr-1 text-blue-600" />
                        {customer.totalBookings}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {customer.totalSpent.toLocaleString()} {currency}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {customer.lastBookingDate 
                          ? new Date(customer.lastBookingDate).toLocaleDateString() 
                          : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewCustomer(customer)}
                        className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        <Eye className="h-4 w-4" />
                        {t('admin:view')}
                      </button>
                      <button
                        onClick={() => handleDeleteCustomer(customer)}
                        disabled={!isSuperAdmin}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-red-600"
                        title={isSuperAdmin ? t('admin:deleteCustomer') : t('admin:onlySuperAdminCanDelete')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t('admin:delete')}
                      </button>
                      </div>
                    </td>
                  </tr>
                ))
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

      {/* Customer Details Panel */}
      {selectedCustomer && (
        <CustomerDetailsPanel
          customer={selectedCustomer}
          bookings={customerBookings}
          onClose={() => {
            setSelectedCustomer(null);
            setCustomerBookings([]);
          }}
          onUpdate={handleUpdateCustomer}
        />
      )}

      {/* Bulk Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-500 bg-opacity-75" onClick={() => !sendingEmail && setShowEmailModal(false)}></div>
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {t('admin:sendEmailToCustomers').replace('{count}', String(new Set(bulkSelection.getSelectedItems().map(c => c.email).filter(Boolean)).size))}
                </h2>
                <p className="text-sm text-gray-500">
                  {t('admin:customersSelected').replace('{count}', String(bulkSelection.selectedCount))}
                </p>
              </div>
              <button onClick={() => setShowEmailModal(false)} disabled={sendingEmail} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin:emailSubject')}</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder={t('admin:emailSubjectPlaceholder')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin:emailMessage')}</label>
                <textarea
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder={t('admin:emailMessagePlaceholder')}
                  rows={6}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <button
                onClick={() => setShowEmailModal(false)}
                disabled={sendingEmail}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                {t('admin:cancel')}
              </button>
              <button
                onClick={handleSendBulkEmail}
                disabled={sendingEmail}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                {sendingEmail ? t('admin:sendingEmails') : t('admin:sendEmail')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
