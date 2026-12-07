import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { API_BASE } from '../utils/apiConfig';
import { sendDoctorEmail } from '../utils/emailService';

async function trackPaidAppointment(paymentId) {
  if (typeof paymentId !== 'string' || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) return;

  try {
    // Give Ads a stable deduplication key without exposing the Razorpay reference.
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(paymentId));
    const transactionId = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    window.dataLayer ??= [];
    window.dataLayer.push({
      event: 'paid_appointment_confirmed',
      appointment_transaction_id: transactionId,
    });
  } catch {
    // Analytics must never interfere with the booking confirmation.
  }
}

export async function finishCheckoutBooking({ booking, slotLabel }) {
  try {
    const response = await fetch(`${API_BASE}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
      keepalive: true,
      signal: AbortSignal.timeout(15_000)
    });
    if (!response.ok || !(await response.json()).success) return false;
  } catch (error) {
    console.error('Failed to save booking after checkout:', error.name);
    return false;
  }

  const mode = booking.consultationMode === 'online' ? 'Online Video' : 'In-Person OPD';
  const bookingDetails = {
    bookingId: booking.id,
    consultationMode: booking.consultationMode,
    specialization: booking.consultationTypeLabel,
    date: booking.date,
    timeSlot: slotLabel,
    feePaid: booking.feePaid,
    paymentId: booking.paymentId
  };
  const messageBody = [
    `Booking reference: ${booking.id}`,
    `Patient: ${booking.name}`,
    `Phone: ${booking.phone}`,
    `Email: ${booking.email || 'Not provided'}`,
    `Consultation: ${mode} – ${booking.consultationTypeLabel}`,
    `Date and time: ${booking.date} at ${slotLabel}`,
    `Payment reference: ${booking.paymentId}`,
    `Consultation fee: ${booking.feePaid}`,
    `Clinical notes: ${booking.notes || 'None provided'}`,
    `Files attached: ${booking.filesCount || 0}`
  ].join('\n');

  void sendDoctorEmail({
    subjectLine: `NEW APPOINTMENT BOOKING: ${booking.name} (${mode})`,
    patientName: booking.name,
    patientPhone: booking.phone,
    patientEmail: booking.email,
    messageBody,
    bookingDetails
  });

  void trackPaidAppointment(booking.paymentId);
  return true;
}

export default function BookingComplete({ bookingResult }) {
  const [saved, setSaved] = useState(bookingResult ? null : undefined);

  useEffect(() => {
    if (!bookingResult) return;
    let active = true;
    bookingResult.then(result => {
      if (active) setSaved(result);
    });
    return () => { active = false; };
  }, [bookingResult]);

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}>
      <section className="glass-panel" aria-labelledby="confirmation-title" style={{ maxWidth: '36rem', padding: '40px 28px', textAlign: 'center' }}>
        <CheckCircle2 size={48} aria-hidden="true" style={{ color: 'var(--accent-teal)', marginBottom: '16px' }} />
        <h1 id="confirmation-title">Thank you</h1>
        <p>Razorpay reported that your payment was successful. Please keep your Razorpay payment reference.</p>
        <p role="status">
          {saved === null && 'We’re saving your appointment details.'}
          {saved === true && 'Your appointment details have been recorded.'}
          {saved === false && 'We couldn’t verify that the appointment was saved. Please contact the clinic with your payment reference before making another payment.'}
          {saved === undefined && 'Please contact the clinic if you need to check your appointment details.'}
        </p>
        {saved !== null && (
          <a href="/" className="btn btn-primary" style={{ marginTop: '20px' }}>Back to home</a>
        )}
      </section>
    </main>
  );
}
