import { CheckCircle2 } from 'lucide-react';

export default function BookingComplete() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}>
      <section className="glass-panel" aria-labelledby="confirmation-title" style={{ maxWidth: '36rem', padding: '40px 28px', textAlign: 'center' }}>
        <CheckCircle2 size={48} aria-hidden="true" style={{ color: 'var(--accent-teal)', marginBottom: '16px' }} />
        <h1 id="confirmation-title">Your appointment is confirmed</h1>
        <p>Thank you for booking with Dr. Dewansh Mishra. Your consultation fee and appointment have been recorded.</p>
        <p>Keep your Razorpay payment receipt for reference. If you have previous scans or reports, please have them ready for your consultation.</p>
        <a href="/" className="btn btn-primary" style={{ marginTop: '20px' }}>Back to home</a>
      </section>
    </main>
  );
}
