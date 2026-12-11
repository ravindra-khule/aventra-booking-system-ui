/**
 * InvoicePreview Component - Preview and print invoice
 */

import React, { useRef } from 'react';
import { Download, Send, X, Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Invoice } from '../types/invoice.types';
import { useCompanyLogo } from '../../../shared/hooks';

interface InvoicePreviewProps {
  invoice: Invoice;
  onClose?: () => void;
  onSend?: (invoice: Invoice) => void;
  onDownload?: (invoice: Invoice) => void;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  invoice,
  onClose,
  onSend,
  onDownload,
}) => {
  const { t } = useTranslation('admin');
  const logo = useCompanyLogo();
  const printRef = useRef<HTMLDivElement>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('sv-SE', {
      style: 'currency',
      currency: invoice.currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('sv-SE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header with Actions */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 print:hidden">
          <h2 className="text-xl font-bold text-gray-900">{t('financePage.invoices.preview.title')}</h2>
          <div className="flex flex-wrap gap-2">
            {onSend && (
              <button
                onClick={() => onSend(invoice)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                {t('send')}
              </button>
            )}
            {onDownload && (
              <button
                onClick={() => onDownload(invoice)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {t('financePage.invoices.preview.downloadPdf')}
              </button>
            )}
            <button
              onClick={handlePrint}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              {t('financePage.invoices.preview.print')}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Invoice Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-8" ref={printRef}>
          <div className="max-w-3xl mx-auto bg-white">
            {/* Company Header */}
            <div className="mb-8">
              <img src={logo} alt={t('financePage.invoices.preview.logoAlt')} className="h-12 w-auto mb-2" />
              <p className="text-gray-600">{t('financePage.invoices.preview.tagline')}</p>
            </div>

            {/* Invoice Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase mb-2">{t('financePage.invoices.preview.billTo')}</h3>
                <div className="text-gray-900">
                  <p className="font-medium">{invoice.recipient.name}</p>
                  {invoice.recipient.email && <p className="text-sm">{invoice.recipient.email}</p>}
                  {invoice.recipient.phone && <p className="text-sm">{invoice.recipient.phone}</p>}
                  {invoice.recipient.address && <p className="text-sm mt-1">{invoice.recipient.address}</p>}
                  {(invoice.recipient.zipCode || invoice.recipient.city) && (
                    <p className="text-sm">
                      {invoice.recipient.zipCode} {invoice.recipient.city}
                    </p>
                  )}
                  {invoice.recipient.country && <p className="text-sm">{invoice.recipient.country}</p>}
                  {invoice.recipient.vatNumber && (
                    <p className="text-sm mt-1">{t('financePage.invoices.preview.vat')}: {invoice.recipient.vatNumber}</p>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">{t('financePage.invoices.preview.invoiceHeading')}</h2>
                  <p className="text-lg font-semibold text-blue-600">{invoice.invoiceNumber}</p>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-end gap-4">
                    <span className="text-gray-600 font-medium">{t('financePage.invoices.preview.issueDate')}</span>
                    <span className="text-gray-900">{formatDate(invoice.issueDate)}</span>
                  </div>
                  <div className="flex justify-end gap-4">
                    <span className="text-gray-600 font-medium">{t('financePage.invoices.preview.dueDate')}</span>
                    <span className="text-gray-900">{formatDate(invoice.dueDate)}</span>
                  </div>
                  {invoice.reference && (
                    <div className="flex justify-end gap-4">
                      <span className="text-gray-600 font-medium">{t('financePage.invoices.preview.reference')}</span>
                      <span className="text-gray-900">{invoice.reference}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mb-8 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-3 text-sm font-semibold text-gray-700 uppercase">
                      {t('financePage.invoices.preview.description')}
                    </th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-700 uppercase">
                      {t('financePage.invoices.preview.qty')}
                    </th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-700 uppercase">
                      {t('financePage.invoices.preview.unitPrice')}
                    </th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-700 uppercase">
                      {t('financePage.invoices.preview.tax')}
                    </th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-700 uppercase">
                      {t('financePage.invoices.preview.total')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lineItems.map((item) => (
                    <tr key={item.id} className="border-b border-gray-200">
                      <td className="py-3 text-gray-900">{item.description}</td>
                      <td className="py-3 text-right text-gray-900">{item.quantity}</td>
                      <td className="py-3 text-right text-gray-900">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-3 text-right text-gray-600 text-sm">
                        {item.taxRate}%
                      </td>
                      <td className="py-3 text-right font-medium text-gray-900">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-8">
              <div className="w-full max-w-80">
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-700">
                    <span>{t('financePage.invoices.preview.subtotal')}</span>
                    <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>{t('financePage.invoices.preview.taxLabel')}</span>
                    <span className="font-medium">{formatCurrency(invoice.totalTax)}</span>
                  </div>
                  {invoice.discountAmount && invoice.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>
                        {t('financePage.invoices.preview.discount')}
                        {invoice.discountReason && (
                          <span className="text-xs ml-1">({invoice.discountReason})</span>
                        )}
                        :
                      </span>
                      <span className="font-medium">-{formatCurrency(invoice.discountAmount)}</span>
                    </div>
                  )}
                  <div className="border-t-2 border-gray-300 pt-2 mt-2">
                    <div className="flex justify-between text-xl font-bold text-gray-900">
                      <span>{t('financePage.invoices.preview.totalLabel')}</span>
                      <span>{formatCurrency(invoice.totalAmount)}</span>
                    </div>
                  </div>
                  {invoice.paidAmount > 0 && (
                    <>
                      <div className="flex justify-between text-green-600 font-medium">
                        <span>{t('financePage.invoices.preview.paid')}</span>
                        <span>-{formatCurrency(invoice.paidAmount)}</span>
                      </div>
                      {invoice.paidAmount < invoice.totalAmount && (
                        <div className="flex justify-between text-lg font-bold text-red-600">
                          <span>{t('financePage.invoices.preview.amountDue')}</span>
                          <span>{formatCurrency(invoice.totalAmount - invoice.paidAmount)}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">{t('financePage.invoices.preview.notes')}</h4>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoice.notes}</p>
              </div>
            )}

            {/* Payment Information */}
            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">{t('financePage.invoices.preview.paymentInfo')}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-gray-600">
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('financePage.invoices.preview.bankDetails')}</p>
                  <p>{t('financePage.invoices.preview.bank')}: Swedbank</p>
                  <p>{t('financePage.invoices.preview.account')}: 1234-567890</p>
                  <p>IBAN: SE45 5000 0000 0583 9825 7466</p>
                  <p>BIC/SWIFT: SWEDSESS</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('financePage.invoices.preview.paymentTerms')}</p>
                  <p>{t('financePage.invoices.preview.paymentTermsText')}</p>
                  <p className="mt-2">{t('financePage.invoices.preview.referenceNote')}</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
              <p>{t('financePage.invoices.preview.thanks')}</p>
              <p className="mt-2">
                {t('financePage.invoices.preview.questions')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          ${printRef.current && `#${printRef.current.id}`} * {
            visibility: visible;
          }
        }
      `}</style>
    </div>
  );
};
