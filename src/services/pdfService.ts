import { jsPDF } from 'jspdf';
import type { OrderRecord, PaymentRecord, QuotationRecord, WebsiteSettings } from '../types';
import { formatNaira, formatTimestamp } from '../types';

function drawBrandHeader(doc: jsPDF, settings: WebsiteSettings, title: string, refCode: string) {
  doc.setFillColor(88, 29, 50); // Deep Wine #581D32
  doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(201, 163, 92); // Champagne Gold #C9A35C
  doc.rect(0, 32, 210, 1.5, 'F');

  doc.setTextColor(255, 249, 240);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.text(settings.businessName || 'MISS DAILY KAY', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(235, 215, 175);
  doc.text(settings.slogan || 'Creating Beautiful Moments, Delicious Experiences and Lasting Impressions.', 14, 22);
  doc.text(`Tel / WhatsApp: ${settings.phone || '08156751979'}  |  ${settings.address || 'Nigeria'}`, 14, 28);

  doc.setTextColor(41, 35, 35);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title, 14, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Reference: ${refCode}`, 140, 46);
}

export function downloadOrderPdf(order: OrderRecord, settings: WebsiteSettings) {
  const doc = new jsPDF();
  drawBrandHeader(doc, settings, 'ORDER SUMMARY & INVOICE', order.orderRef);

  let y = 58;
  doc.setFontSize(10);
  doc.text(`Customer: ${order.customerName}`, 14, y);
  doc.text(`Date: ${formatTimestamp(order.createdAt)}`, 130, y);
  y += 6;
  doc.text(`Phone: ${order.phone}  |  WhatsApp: ${order.whatsapp}`, 14, y);
  doc.text(`Status: ${order.status} (${order.paymentStatus})`, 130, y);
  y += 6;
  doc.text(
    `Fulfilment: ${order.fulfilmentType === 'delivery' ? 'Delivery' : 'Pickup'} (${order.preferredDate} ${order.preferredTime})`,
    14,
    y
  );
  if (order.deliveryAddress) {
    y += 6;
    doc.text(`Address: ${order.deliveryAddress.slice(0, 90)}`, 14, y);
  }

  y += 10;
  doc.setFillColor(244, 235, 221);
  doc.rect(14, y, 182, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Item', 16, y + 5.5);
  doc.text('Qty', 120, y + 5.5);
  doc.text('Unit (NGN)', 142, y + 5.5);
  doc.text('Total (NGN)', 170, y + 5.5);
  y += 12;

  doc.setFont('helvetica', 'normal');
  const items = order.items || [];
  for (const item of items) {
    const label = `${item.productName}${item.size ? ` (${item.size})` : ''}${item.variation ? ` - ${item.variation}` : ''}`.slice(0, 56);
    doc.text(label, 16, y);
    doc.text(String(item.quantity), 122, y);
    doc.text(item.unitPrice > 0 ? formatNaira(item.unitPrice) : 'Quote', 142, y);
    doc.text(item.lineTotal > 0 ? formatNaira(item.lineTotal) : 'Quote', 170, y);
    y += 7;
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
  }

  y += 6;
  doc.line(14, y, 196, y);
  y += 8;
  doc.text(`Subtotal: ${formatNaira(order.subtotal)}`, 140, y);
  y += 6;
  doc.text(`Discount: ${formatNaira(order.discountTotal)}`, 140, y);
  y += 6;
  doc.text(`Delivery Fee: ${formatNaira(order.deliveryFee)}`, 140, y);
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Total: ${order.totalAmount > 0 ? formatNaira(order.totalAmount) : 'Pending Owner Quote'}`, 140, y);
  y += 7;
  doc.setFontSize(10);
  doc.text(`Amount Paid: ${formatNaira(order.amountPaid)}  |  Balance: ${formatNaira(order.balanceDue)}`, 14, y);

  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const splitInstr = doc.splitTextToSize(`Payment Instructions: ${settings.paymentInstructions}`, 180);
  doc.text(splitInstr, 14, y);

  doc.save(`${order.orderRef}-summary.pdf`);
}

export function downloadQuotationPdf(quote: QuotationRecord, settings: WebsiteSettings) {
  const doc = new jsPDF();
  drawBrandHeader(doc, settings, 'OFFICIAL EVENT & SERVICE QUOTATION', quote.quoteRef);

  let y = 58;
  doc.setFontSize(10);
  doc.text(`Prepared For: ${quote.customerName}`, 14, y);
  doc.text(`Valid Until: ${quote.validityDate}`, 140, y);
  y += 6;
  doc.text(`Phone: ${quote.phone}${quote.email ? `  |  ${quote.email}` : ''}`, 14, y);
  doc.text(`Status: ${quote.status}`, 140, y);
  y += 6;
  doc.text(`Event / Service: ${quote.eventTitle}${quote.eventDate ? ` (${quote.eventDate})` : ''}`, 14, y);

  y += 10;
  doc.setFillColor(244, 235, 221);
  doc.rect(14, y, 182, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Service / Product Description', 16, y + 5.5);
  doc.text('Qty', 120, y + 5.5);
  doc.text('Unit (NGN)', 142, y + 5.5);
  doc.text('Total (NGN)', 170, y + 5.5);
  y += 12;

  doc.setFont('helvetica', 'normal');
  for (const item of quote.items) {
    doc.text(item.description.slice(0, 56), 16, y);
    doc.text(String(item.quantity), 122, y);
    doc.text(formatNaira(item.unitPrice), 142, y);
    doc.text(formatNaira(item.lineTotal), 170, y);
    y += 7;
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
  }

  y += 6;
  doc.line(14, y, 196, y);
  y += 7;
  doc.text(`Labour Charge: ${formatNaira(quote.labourCharge)}`, 135, y);
  y += 6;
  doc.text(`Transportation Charge: ${formatNaira(quote.transportCharge)}`, 135, y);
  y += 6;
  doc.text(`Additional Costs: ${formatNaira(quote.additionalCosts)}`, 135, y);
  y += 6;
  doc.text(`Discount: -${formatNaira(quote.discount)}`, 135, y);
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Grand Total: ${formatNaira(quote.grandTotal)}`, 135, y);

  if (quote.terms) {
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Terms & Conditions:', 14, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(doc.splitTextToSize(quote.terms, 180), 14, y);
  }

  doc.save(`${quote.quoteRef}-quotation.pdf`);
}

export function downloadPaymentReceiptPdf(payment: PaymentRecord, settings: WebsiteSettings) {
  const doc = new jsPDF();
  drawBrandHeader(doc, settings, 'OFFICIAL PAYMENT RECEIPT', payment.receiptRef);

  let y = 60;
  doc.setFontSize(11);
  doc.text(`Received From: ${payment.customerName}`, 14, y);
  y += 8;
  doc.text(`Reference (${payment.targetType.toUpperCase()}): ${payment.targetRef}`, 14, y);
  y += 8;
  doc.text(`Payment Category: ${payment.paymentKind} via ${payment.method}`, 14, y);
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Amount Confirmed: ${formatNaira(payment.amount)}`, 14, y);
  y += 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Verification Status: ${payment.verifiedByAdmin ? 'Verified by Administration' : 'Pending Verification'}`, 14, y);
  y += 7;
  doc.text(`Recorded Date: ${formatTimestamp(payment.createdAt)}`, 14, y);
  if (payment.referenceNote) {
    y += 7;
    doc.text(`Notes: ${payment.referenceNote}`, 14, y);
  }

  doc.save(`${payment.receiptRef}-receipt.pdf`);
}
