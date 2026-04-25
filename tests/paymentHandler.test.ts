import { handlePayment, getPaymentStatus, handleRefund } from '../src/handlers/paymentHandler';
import { LambdaEvent } from '../src/types';

// Mock the StripeService
jest.mock('../src/services/stripeService', () => {
  return {
    StripeService: jest.fn().mockImplementation(() => ({
      createPaymentIntent: jest.fn().mockResolvedValue({
        id: 'pi_test_123',
        client_secret: 'cs_test_secret',
        status: 'requires_confirmation',
      }),
      confirmPayment: jest.fn().mockResolvedValue({
        id: 'pi_test_123',
        client_secret: 'cs_test_secret',
        status: 'succeeded',
      }),
      getPaymentIntent: jest.fn().mockResolvedValue({
        id: 'pi_test_123',
        status: 'succeeded',
        amount: 1000,
        currency: 'usd',
      }),
      createRefund: jest.fn().mockResolvedValue({
        id: 're_test_123',
        status: 'succeeded',
      }),
    })),
  };
});

const mockEvent = (body: object | null, pathParameters?: Record<string, string>): LambdaEvent =>
  ({
    body: body ? JSON.stringify(body) : null,
    pathParameters: pathParameters || null,
    headers: {},
    multiValueHeaders: {},
    httpMethod: 'POST',
    isBase64Encoded: false,
    path: '/payment',
    queryStringParameters: null,
    multiValueQueryStringParameters: null,
    stageVariables: null,
    requestContext: {} as any,
    resource: '',
  } as LambdaEvent);

describe('handlePayment', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, STRIPE_SECRET_KEY: 'sk_test_placeholder' };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return 200 on successful payment', async () => {
    const event = mockEvent({ amount: 1000, currency: 'usd', paymentMethod: 'pm_card_visa' });
    const result = await handlePayment(event);
    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.success).toBe(true);
    expect(body.paymentId).toBe('pi_test_123');
    expect(body.status).toBe('succeeded');
  });

  it('should return 400 when body is missing', async () => {
    const event = mockEvent(null);
    const result = await handlePayment(event);
    expect(result.statusCode).toBe(400);
  });

  it('should return 400 for invalid amount', async () => {
    const event = mockEvent({ amount: -10, currency: 'usd', paymentMethod: 'pm_card_visa' });
    const result = await handlePayment(event);
    expect(result.statusCode).toBe(400);
  });

  it('should return 500 when STRIPE_SECRET_KEY is not set', async () => {
    delete process.env.STRIPE_SECRET_KEY;
    const event = mockEvent({ amount: 1000, currency: 'usd', paymentMethod: 'pm_card_visa' });
    const result = await handlePayment(event);
    expect(result.statusCode).toBe(500);
  });
});

describe('getPaymentStatus', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, STRIPE_SECRET_KEY: 'sk_test_placeholder' };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return 200 with payment status', async () => {
    const event = mockEvent(null, { id: 'pi_test_123' });
    const result = await getPaymentStatus(event);
    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.status).toBe('succeeded');
  });

  it('should return 400 when id is missing', async () => {
    const event = mockEvent(null);
    const result = await getPaymentStatus(event);
    expect(result.statusCode).toBe(400);
  });
});

describe('handleRefund', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, STRIPE_SECRET_KEY: 'sk_test_placeholder' };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return 200 on successful refund', async () => {
    const event = mockEvent({ paymentIntentId: 'pi_test_123' });
    const result = await handleRefund(event);
    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body);
    expect(body.success).toBe(true);
    expect(body.refundId).toBe('re_test_123');
  });

  it('should return 400 for invalid refund input', async () => {
    const event = mockEvent({ paymentIntentId: '' });
    const result = await handleRefund(event);
    expect(result.statusCode).toBe(400);
  });
});
