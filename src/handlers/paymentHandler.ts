import { LambdaEvent, LambdaResponse } from '../types';
import { StripeService } from '../services/stripeService';
import { validatePaymentInput, validateRefundInput, validatePaymentStatusInput } from '../utils/validator';
import { success, error } from '../utils/response';

function getStripeService(): StripeService {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    throw new Error('STRIPE_SECRET_KEY environment variable is not configured.');
  }
  return new StripeService(stripeSecretKey);
}

function parseBody(event: LambdaEvent): unknown {
  if (!event.body) {
    throw new Error('Request body is missing.');
  }
  try {
    return JSON.parse(event.body);
  } catch {
    throw new Error('Invalid JSON in request body.');
  }
}

/**
 * POST /payment
 * Creates a Stripe PaymentIntent and confirms it.
 */
export const handlePayment = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    const body = parseBody(event);
    validatePaymentInput(body);

    const { amount, currency, paymentMethod, description, metadata } = body as any;
    const stripeService = getStripeService();

    const paymentIntent = await stripeService.createPaymentIntent(
      amount,
      currency,
      paymentMethod,
      description,
      metadata
    );

    const confirmedPaymentIntent = await stripeService.confirmPayment(paymentIntent.id);

    return success({
      success: true,
      paymentId: confirmedPaymentIntent.id,
      clientSecret: confirmedPaymentIntent.client_secret,
      status: confirmedPaymentIntent.status,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
    const statusCode = message.includes('Invalid') || message.includes('missing') ? 400 : 500;
    return error(message, statusCode);
  }
};

/**
 * GET /payment/status
 * Retrieves the status of a PaymentIntent.
 */
export const getPaymentStatus = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    const paymentIntentId = event.pathParameters?.id;
    if (!paymentIntentId) {
      return error('Payment intent ID is required.', 400);
    }

    const stripeService = getStripeService();
    const paymentIntent = await stripeService.getPaymentIntent(paymentIntentId);

    return success({
      success: true,
      paymentId: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
    return error(message, 500);
  }
};

/**
 * POST /payment/refund
 * Creates a refund for a PaymentIntent.
 */
export const handleRefund = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    const body = parseBody(event);
    validateRefundInput(body);

    const { paymentIntentId, amount, reason } = body as any;
    const stripeService = getStripeService();

    const refund = await stripeService.createRefund(paymentIntentId, amount, reason);

    return success({
      success: true,
      refundId: refund.id,
      status: refund.status,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
    const statusCode = message.includes('Invalid') || message.includes('missing') ? 400 : 500;
    return error(message, statusCode);
  }
};
