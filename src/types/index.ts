import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

export interface PaymentRequest {
  amount: number;
  currency: string;
  paymentMethod: string;
  description?: string;
  metadata?: Record<string, string>;
}

export interface PaymentResponse {
  success: boolean;
  message?: string;
  paymentId?: string;
  clientSecret?: string;
  status?: string;
}

export interface RefundRequest {
  paymentIntentId: string;
  amount?: number;
  reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
}

export interface RefundResponse {
  success: boolean;
  message?: string;
  refundId?: string;
  status?: string;
}

export interface PaymentStatusRequest {
  paymentIntentId: string;
}

export type LambdaEvent = APIGatewayProxyEvent;
export type LambdaResponse = APIGatewayProxyResult;
