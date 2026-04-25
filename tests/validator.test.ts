import { validatePaymentInput, validateRefundInput, validatePaymentStatusInput } from '../src/utils/validator';

describe('validatePaymentInput', () => {
  it('should accept valid payment input', () => {
    const input = { amount: 1000, currency: 'usd', paymentMethod: 'pm_card_visa' };
    expect(validatePaymentInput(input)).toBe(true);
  });

  it('should reject null input', () => {
    expect(() => validatePaymentInput(null)).toThrow('Request body must be a valid JSON object.');
  });

  it('should reject negative amount', () => {
    const input = { amount: -100, currency: 'usd', paymentMethod: 'pm_card_visa' };
    expect(() => validatePaymentInput(input)).toThrow('Invalid amount');
  });

  it('should reject zero amount', () => {
    const input = { amount: 0, currency: 'usd', paymentMethod: 'pm_card_visa' };
    expect(() => validatePaymentInput(input)).toThrow('Invalid amount');
  });

  it('should reject amount exceeding maximum', () => {
    const input = { amount: 100000000, currency: 'usd', paymentMethod: 'pm_card_visa' };
    expect(() => validatePaymentInput(input)).toThrow('Amount exceeds');
  });

  it('should reject invalid currency length', () => {
    const input = { amount: 1000, currency: 'us', paymentMethod: 'pm_card_visa' };
    expect(() => validatePaymentInput(input)).toThrow('Invalid currency');
  });

  it('should reject unsupported currency', () => {
    const input = { amount: 1000, currency: 'xyz', paymentMethod: 'pm_card_visa' };
    expect(() => validatePaymentInput(input)).toThrow('Unsupported currency');
  });

  it('should reject empty payment method', () => {
    const input = { amount: 1000, currency: 'usd', paymentMethod: '' };
    expect(() => validatePaymentInput(input)).toThrow('Invalid payment method');
  });

  it('should reject non-string payment method', () => {
    const input = { amount: 1000, currency: 'usd', paymentMethod: 123 };
    expect(() => validatePaymentInput(input)).toThrow('Invalid payment method');
  });
});

describe('validateRefundInput', () => {
  it('should accept valid refund input', () => {
    const input = { paymentIntentId: 'pi_abc123' };
    expect(validateRefundInput(input)).toBe(true);
  });

  it('should accept refund input with optional fields', () => {
    const input = { paymentIntentId: 'pi_abc123', amount: 500, reason: 'duplicate' as const };
    expect(validateRefundInput(input)).toBe(true);
  });

  it('should reject empty paymentIntentId', () => {
    const input = { paymentIntentId: '' };
    expect(() => validateRefundInput(input)).toThrow('Invalid paymentIntentId');
  });

  it('should reject invalid reason', () => {
    const input = { paymentIntentId: 'pi_abc123', reason: 'invalid_reason' };
    expect(() => validateRefundInput(input)).toThrow('Invalid reason');
  });
});

describe('validatePaymentStatusInput', () => {
  it('should accept valid payment status input', () => {
    const input = { paymentIntentId: 'pi_abc123' };
    expect(validatePaymentStatusInput(input)).toBe(true);
  });

  it('should reject empty paymentIntentId', () => {
    const input = { paymentIntentId: '' };
    expect(() => validatePaymentStatusInput(input)).toThrow('Invalid paymentIntentId');
  });
});
