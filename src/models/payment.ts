export class Payment {
  amount: number;
  currency: string;
  paymentMethod: string;
  description?: string;
  metadata?: Record<string, string>;

  constructor(
    amount: number,
    currency: string,
    paymentMethod: string,
    description?: string,
    metadata?: Record<string, string>
  ) {
    this.amount = amount;
    this.currency = currency;
    this.paymentMethod = paymentMethod;
    this.description = description;
    this.metadata = metadata;
  }
}
