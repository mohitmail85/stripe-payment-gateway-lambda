import { PaymentRequest, RefundRequest, PaymentStatusRequest } from '../types';

const SUPPORTED_CURRENCIES = [
  'usd', 'eur', 'gbp', 'cad', 'aud', 'jpy', 'inr', 'sgd', 'hkd', 'nzd',
  'sek', 'nok', 'dkk', 'chf', 'brl', 'mxn', 'pln', 'czk', 'ron', 'bgn',
];

export function validatePaymentInput(data: unknown): data is PaymentRequest {
  if (!data || typeof data !== 'object') {
    throw new Error('Request body must be a valid JSON object.');
  }

  const { amount, currency, paymentMethod } = data as Record<string, unknown>;

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw new Error('Invalid amount. It must be a positive number.');
  }

  if (amount > 99999999) {
    throw new Error('Amount exceeds the maximum allowed value.');
  }

  if (typeof currency !== 'string' || currency.length !== 3) {
    throw new Error('Invalid currency. It must be a 3-letter currency code.');
  }

  if (!SUPPORTED_CURRENCIES.includes(currency.toLowerCase())) {
    throw new Error(`Unsupported currency: ${currency}. Supported currencies: ${SUPPORTED_CURRENCIES.join(', ')}`);
  }

  if (typeof paymentMethod !== 'string' || paymentMethod.trim().length === 0) {
    throw new Error('Invalid payment method. It must be a non-empty string.');
  }

  return true;
}

export function validateRefundInput(data: unknown): data is RefundRequest {
  if (!data || typeof data !== 'object') {
    throw new Error('Request body must be a valid JSON object.');
  }

  const { paymentIntentId, amount, reason } = data as Record<string, unknown>;

  if (typeof paymentIntentId !== 'string' || paymentIntentId.trim().length === 0) {
    throw new Error('Invalid paymentIntentId. It must be a non-empty string.');
  }

  if (amount !== undefined) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      throw new Error('Invalid refund amount. It must be a positive number.');
    }
  }

  if (reason !== undefined) {
    const validReasons = ['duplicate', 'fraudulent', 'requested_by_customer'];
    if (!validReasons.includes(reason as string)) {
      throw new Error(`Invalid reason. Must be one of: ${validReasons.join(', ')}`);
    }
  }

  return true;
}

export function validatePaymentStatusInput(data: unknown): data is PaymentStatusRequest {
  if (!data || typeof data !== 'object') {
    throw new Error('Request body must be a valid JSON object.');
  }

  const { paymentIntentId } = data as Record<string, unknown>;

  if (typeof paymentIntentId !== 'string' || paymentIntentId.trim().length === 0) {
    throw new Error('Invalid paymentIntentId. It must be a non-empty string.');
  }

  return true;
}
