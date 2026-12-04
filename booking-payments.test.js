import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';
import { mountBookingPayments } from './booking-payments.js';

const orderId = 'order_fixture';
const paymentId = 'pay_fixture';
const secret = 'test-fixture-secret';
const booking = {
  name: 'Staging Patient',
  phone: '0000000000',
  consultationMode: 'offline',
  consultationType: 'general',
  date: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
  timeSlot: '14:00-15:00'
};

test('appointment checkout verifies the order, payment capture and booking write', async t => {
  const app = express();
  app.use(express.json());
  const saved = [];
  let occupied = false;
  let payment = {
    id: paymentId, order_id: orderId, currency: 'INR', amount: 50_000,
    status: 'authorized', captured: false, amount_refunded: 0
  };
  let calls = 0;

  mountBookingPayments(app, {
    env: { RAZORPAY_BOOKING_MODE: 'test', RAZORPAY_KEY_ID: 'rzp_test_fixture', RAZORPAY_KEY_SECRET: secret },
    findSlot: async () => occupied,
    async saveBooking(record) {
      if (occupied) return 'unavailable';
      if (saved.length) return 'existing';
      saved.push(record);
      return 'saved';
    },
    async request(url, options) {
      calls++;
      if (url.endsWith('/orders')) {
        const order = JSON.parse(options.body);
        assert.equal(order.amount, 50_000);
        assert.equal(order.currency, 'INR');
        assert.equal(order.notes, undefined);
        return Response.json({ ...order, id: orderId });
      }
      assert.ok(url.endsWith(`/payments/${paymentId}`));
      return Response.json(payment);
    }
  });

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const post = async (path, body) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/bookings/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
  };

  const priceChanged = await post('order', { booking, displayedAmount: 1 });
  assert.equal(priceChanged.status, 409);
  assert.equal(calls, 0);

  occupied = true;
  assert.equal((await post('order', { booking, displayedAmount: 50_000 })).status, 409);
  occupied = false;

  const order = await post('order', { booking, displayedAmount: 50_000 });
  assert.equal(order.status, 200);
  assert.equal(order.body.orderId, orderId);

  const confirmation = {
    booking,
    ...order.body,
    checkout: {
      razorpay_payment_id: paymentId,
      razorpay_order_id: orderId,
      razorpay_signature: createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex')
    }
  };

  const changedSlot = { ...confirmation, booking: { ...booking, timeSlot: '15:00-16:00' } };
  assert.equal((await post('confirm', changedSlot)).status, 400);
  const forged = { ...confirmation, checkout: { ...confirmation.checkout, razorpay_signature: 'a'.repeat(64) } };
  assert.equal((await post('confirm', forged)).status, 400);
  assert.equal(calls, 1);

  assert.deepEqual(await post('confirm', confirmation), { status: 202, body: { success: false, pending: true } });
  assert.equal(saved.length, 0);

  payment = { ...payment, status: 'captured', captured: true, amount: 1 };
  assert.equal((await post('confirm', confirmation)).status, 409);
  assert.equal(saved.length, 0);

  payment.amount = 50_000;
  occupied = true;
  assert.equal((await post('confirm', confirmation)).status, 409);
  assert.equal(saved.length, 0);
  occupied = false;

  const confirmed = await post('confirm', confirmation);
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.body.notify, true);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].paymentId, paymentId);
  assert.equal(saved[0].feePaid, '₹500');

  const repeated = await post('confirm', confirmation);
  assert.equal(repeated.body.id, confirmed.body.id);
  assert.equal(repeated.body.notify, false);
  assert.equal(saved.length, 1);
});
