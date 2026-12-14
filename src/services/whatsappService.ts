import { Booking } from '../models/types';
import { formatCurrency } from '../utils/formatters';

export const generateWhatsAppBookingLink = (
  param1: string | Partial<Booking> | any,
  param2?: string | Partial<Booking> | any
): string => {
  let whatsappNumber = '';
  let booking: Partial<Booking> = {};

  if (typeof param1 === 'string') {
    whatsappNumber = param1;
    booking = param2 || {};
  } else if (typeof param2 === 'string') {
    whatsappNumber = param2;
    booking = param1 || {};
  } else {
    booking = param1 || {};
  }

  const cleanPhone = (whatsappNumber || '').replace(/\D/g, '');
  if (!cleanPhone) return '#';

  const text = `*🚕 NEW TRIP BOOKING INQUIRY - RAMDEV TOURS & TRAVELS*
━━━━━━━━━━━━━━━━━━━━━
*Booking No:* ${booking.bookingNumber || 'New Online Request'}
*Customer:* ${booking.customerName || 'Customer'}
*Mobile:* ${booking.mobileNumber || ''}

*Trip Type:* ${booking.tripType ? String(booking.tripType).toUpperCase() : 'ONE-WAY'}
*Vehicle Category:* ${booking.vehicleCategory || 'Sedan'}
*Pickup:* ${booking.pickupLocation || 'Not specified'}
*Drop:* ${booking.dropLocation || 'Not specified'}
*Start Date:* ${booking.tripStartDate || ''} at ${booking.tripStartTime || ''}
${booking.returnDate ? `*Return Date:* ${booking.returnDate} at ${booking.returnTime || ''}\n` : ''}*Passengers:* ${booking.passengers || 1}
${booking.estimatedDistance ? `*Est. Distance:* ~${booking.estimatedDistance} km\n` : ''}*Est. Total Fare:* ${formatCurrency(booking.estimatedFare || 0)}

*Note:* Please confirm vehicle availability & driver assignment.`;

  return `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encodeURIComponent(text)}`;
};

export const generateWhatsAppAdminFollowupLink = (
  customerWhatsapp: string,
  booking: Booking
): string => {
  const cleanPhone = (customerWhatsapp || '').replace(/\D/g, '');
  if (!cleanPhone) return '#';
  const text = `*Namaste ${booking.customerName} ji! 🙏*

Thank you for booking with *RAMDEV Tours & Travels*.
Regarding your trip inquiry (*${booking.bookingNumber}*):

📍 *Route:* ${booking.pickupLocation} ➔ ${booking.dropLocation}
📅 *Date:* ${booking.tripStartDate} (${booking.tripStartTime})
🚗 *Car Category:* ${booking.vehicleCategory}
💰 *Est. Fare:* ${formatCurrency(booking.estimatedFare)}

We have received your request and would like to confirm your trip details. Please let us know if you have any questions!`;

  return `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encodeURIComponent(text)}`;
};

export const generateDirectWhatsAppInquiryLink = (
  whatsappNumber: string = '',
  message: string = 'Hello RAMDEV Tours & Travels, I would like to inquire about booking a cab for an upcoming trip.'
): string => {
  const cleanPhone = (whatsappNumber || '').replace(/\D/g, '');
  if (!cleanPhone) return '#';
  return `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encodeURIComponent(message)}`;
};

export const generateWhatsAppInquiryLink = generateDirectWhatsAppInquiryLink;
