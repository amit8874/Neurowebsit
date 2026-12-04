import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

const currency = 'INR';
const currencyFactor = 100;
const signaturePattern = /^[a-f\d]{64}$/i;
const orderPattern = /^order_[a-zA-Z0-9]+$/;
const paymentPattern = /^pay_[a-zA-Z0-9]+$/;
const types = new Set(['stroke', 'aneurysm', 'avm', 'carotid', 'mri', 'general']);
const confirmedBookingFields = ['name', 'phone', 'email', 'consultationMode', 'consultationType', 'date', 'timeSlot', 'notes'];

class CheckoutError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function normalizeBooking(input = {}, { allowPast = false } = {}) {
  const booking = Object.fromEntries(confirmedBookingFields.map(field => [
    field, typeof input?.[field] === 'string' ? input[field].trim() : ''
  ]));
  const { name, phone, email, consultationMode, consultationType, date, timeSlot, notes } = booking;
  const slot = /^(\d{2}):00-(\d{2}):00$/.exec(timeSlot);
  const hour = Number(slot?.[1]);
  const end = Number(slot?.[2]);
  const online = consultationMode === 'online';
  if (!name || name.length > 160 || !/^[+\d\s()-]{7,24}$/.test(phone) ||
      email.length > 254 || notes.length > 4000 ||
      !['offline', 'online'].includes(consultationMode) || !types.has(consultationType) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      (!allowPast && date < new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' })) ||
      hour < (online ? 11 : 10) || hour >= (online ? 19 : 17) || end !== hour + 1) {
    throw new CheckoutError(400, 'Check the appointment details and select a valid appointment slot.');
  }
  const filesCount = Number.isSafeInteger(input?.filesCount) && input.filesCount >= 0 ? input.filesCount : 0;
  return { ...booking, filesCount };
}

function matchesSignature(secret, message, signature) {
  if (typeof signature !== 'string' || !signaturePattern.test(signature)) return false;
  const expected = createHmac('sha256', secret).update(message).digest();
  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}

export function mountBookingPayments(app, { findSlot, saveBooking, env = process.env, request = fetch }) {
  function credentials() {
    const keyId = (env.RAZORPAY_KEY_ID || env.VITE_RAZORPAY_KEY_ID || '').trim();
    const secret = env.RAZORPAY_KEY_SECRET?.trim();
    const mode = env.RAZORPAY_BOOKING_MODE === 'test' ? 'test' : 'live';
    if (!keyId.startsWith(`rzp_${mode}_`) || !secret) {
      throw new CheckoutError(503, 'Online appointment payment is temporarily unavailable. Please contact the clinic.');
    }
    return { keyId, secret, mode };
  }

  async function razorpay(path, { method = 'GET', body, keyId, secret }) {
    const response = await request(`https://api.razorpay.com/v1/${path}`, {
      method,
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}`,
        'Content-Type': 'application/json'
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) {
      console.error('Razorpay appointment API returned HTTP', response.status);
      throw new CheckoutError(502, 'The payment service could not verify this request. Please try checking again.');
    }
    return response.json();
  }

  function handle(action) {
    return async (req, res) => {
      res.set('Cache-Control', 'no-store');
      try {
        await action(req, res);
      } catch (error) {
        if (error instanceof CheckoutError) {
          return res.status(error.status).json({ success: false, error: error.message });
        }
        console.error('Appointment checkout request failed:', error.name);
        res.status(503).json({ success: false, error: 'The booking service is temporarily unavailable.' });
      }
    };
  }

  app.post('/api/bookings/order', handle(async (req, res) => {
    const access = credentials();
    const booking = normalizeBooking(req.body?.booking);
    const amount = Math.round(Number(env.RAZORPAY_BOOKING_FEE || 500) * currencyFactor);
    if (!Number.isSafeInteger(amount) || amount < currencyFactor) {
      throw new CheckoutError(503, 'The consultation fee could not be verified. Please contact the clinic.');
    }
    if (req.body?.displayedAmount !== amount) {
      throw new CheckoutError(409, 'The consultation fee has changed. Refresh the site and review the new fee before paying.');
    }
    if (await findSlot(booking)) {
      throw new CheckoutError(409, 'This appointment slot is already booked. Please choose another slot.');
    }

    const receipt = `appt_${randomUUID().replaceAll('-', '')}`;
    const order = await razorpay('orders', { ...access, method: 'POST', body: { amount, currency, receipt } });
    if (!orderPattern.test(order.id) || order.amount !== amount || order.currency !== currency) {
      throw new CheckoutError(502, 'The payment service returned an invalid order.');
    }
    const proof = createHmac('sha256', access.secret)
      .update(JSON.stringify(['appointment', order.id, amount, booking]))
      .digest('hex');
    res.json({ success: true, orderId: order.id, keyId: access.keyId, amount, proof });
  }));

  app.post('/api/bookings/confirm', handle(async (req, res) => {
    const access = credentials();
    const { orderId, amount, proof, checkout } = req.body || {};
    const booking = normalizeBooking(req.body?.booking, { allowPast: true });
    const paymentId = checkout?.razorpay_payment_id;
    if (!orderPattern.test(orderId) || !paymentPattern.test(paymentId) || checkout?.razorpay_order_id !== orderId ||
        !Number.isSafeInteger(amount) ||
        !matchesSignature(access.secret, JSON.stringify(['appointment', orderId, amount, booking]), proof) ||
        !matchesSignature(access.secret, `${orderId}|${paymentId}`, checkout?.razorpay_signature)) {
      throw new CheckoutError(400, 'The payment details could not be verified. Contact the clinic before paying again.');
    }

    const payment = await razorpay(`payments/${paymentId}`, access);
    if (payment.id !== paymentId || payment.order_id !== orderId || payment.amount !== amount ||
        payment.currency !== currency || payment.amount_refunded > 0) {
      throw new CheckoutError(409, 'The payment does not match this reservation. Contact the clinic before paying again.');
    }
    if (payment.status === 'authorized') {
      return res.status(202).json({ success: false, pending: true });
    }
    if (payment.status !== 'captured' || payment.captured !== true) {
      throw new CheckoutError(409, 'The payment is not confirmed. Contact the clinic before paying again.');
    }

    const record = {
      ...booking,
      id: `DM-${orderId.slice(6)}`,
      paymentId,
      orderId,
      feePaid: `₹${amount / currencyFactor}`,
      status: 'Paid & Confirmed',
      timestamp: new Date().toISOString()
    };
    const outcome = await saveBooking(record);
    if (outcome === 'unavailable') {
      throw new CheckoutError(409, 'This slot was taken while payment was processing. Contact the clinic with your payment reference before paying again.');
    }
    res.json({ success: true, id: record.id, feePaid: record.feePaid, notify: outcome === 'saved' });
  }));
}
