# Stripe Payment Gateway on AWS Lambda

A production-ready Stripe payment gateway built as a serverless REST API on AWS Lambda. This project handles payment intent creation, confirmation, status retrieval, and refunds using the Stripe SDK, deployed via the Serverless Framework.

## Tech Stack

- **Runtime:** Node.js 18
- **Language:** TypeScript 4
- **Payment Provider:** Stripe SDK 10
- **Cloud:** AWS Lambda + API Gateway
- **Framework:** Serverless Framework 4
- **Local Development:** Serverless Offline
- **Testing:** Jest with ts-jest

## Architecture Overview

```
Client Request
      |
      v
 API Gateway (REST)
      |
      v
 AWS Lambda (Node.js 18)
      |
      v
 Stripe Service Layer
      |
      v
 Stripe API
```

All requests flow through API Gateway, which routes them to Lambda functions. Each Lambda handler validates the input, delegates to the Stripe service layer, and returns a structured JSON response with CORS headers.

## API Endpoints

### Create Payment

**POST** `/payment`

Creates a Stripe PaymentIntent and immediately confirms it.

**Request Body:**
```json
{
  "amount": 1000,
  "currency": "usd",
  "paymentMethod": "pm_card_visa",
  "description": "Order #1234",
  "metadata": {
    "orderId": "1234"
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `amount` | number | Yes | Amount in smallest currency unit (e.g., cents for USD) |
| `currency` | string | Yes | Three-letter ISO currency code (e.g., `usd`, `eur`, `gbp`) |
| `paymentMethod` | string | Yes | Stripe payment method ID (e.g., `pm_card_visa`) |
| `description` | string | No | Description of the payment |
| `metadata` | object | No | Key-value pairs for additional data |

**Response (200):**
```json
{
  "success": true,
  "paymentId": "pi_3abc123",
  "clientSecret": "pi_3abc123_secret_xyz",
  "status": "succeeded"
}
```

### Get Payment Status

**GET** `/payment/{id}`

Retrieves the current status of a PaymentIntent.

**Response (200):**
```json
{
  "success": true,
  "paymentId": "pi_3abc123",
  "status": "succeeded",
  "amount": 1000,
  "currency": "usd"
}
```

### Create Refund

**POST** `/payment/refund`

Refunds a previously completed payment.

**Request Body:**
```json
{
  "paymentIntentId": "pi_3abc123",
  "amount": 500,
  "reason": "requested_by_customer"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `paymentIntentId` | string | Yes | ID of the PaymentIntent to refund |
| `amount` | number | No | Partial refund amount (omit for full refund) |
| `reason` | string | No | One of: `duplicate`, `fraudulent`, `requested_by_customer` |

**Response (200):**
```json
{
  "success": true,
  "refundId": "re_abc123",
  "status": "succeeded"
}
```

### Error Responses

All endpoints return errors in this format:
```json
{
  "error": "Description of what went wrong."
}
```

| Status Code | Meaning |
|-------------|---------|
| 400 | Validation error (invalid input) |
| 500 | Server error (Stripe failure, missing config) |

## Setup Instructions

### Prerequisites

- Node.js 18 or later
- npm
- AWS account with credentials configured (`aws configure`)
- Stripe account with API keys

### 1. Clone the Repository

```bash
git clone https://github.com/mohitmail85/stripe-payment-gateway-lambda.git
cd stripe-payment-gateway-lambda
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file and fill in your Stripe secret key:

```bash
cp .env.example .env
```

Edit `.env`:
```
STRIPE_SECRET_KEY=sk_test_your_actual_key_here
```

### 4. Build the Project

```bash
npm run build
```

### 5. Run Tests

```bash
npm test
```

## Local Development

Start the API locally using Serverless Offline:

```bash
npm run offline
```

This compiles TypeScript and starts a local server at `http://localhost:3000`. You can test endpoints with curl or any HTTP client:

```bash
curl -X POST http://localhost:3000/payment \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1000,
    "currency": "usd",
    "paymentMethod": "pm_card_visa"
  }'
```

Make sure `STRIPE_SECRET_KEY` is set in your environment or `.env` file before running.

## Deployment

### Deploy to Dev

```bash
npm run deploy
```

### Deploy to Production

```bash
npm run deploy:prod
```

### Deploy to a Specific Region

```bash
npx serverless deploy --stage prod --region eu-west-1
```

After deployment, Serverless Framework outputs the API Gateway endpoint URLs.

## Project Structure

```
stripe-payment-gateway-lambda/
├── src/
│   ├── handlers/
│   │   └── paymentHandler.ts     # Lambda function handlers
│   ├── services/
│   │   └── stripeService.ts      # Stripe SDK wrapper service
│   ├── models/
│   │   └── payment.ts            # Payment data model
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces and types
│   └── utils/
│       ├── validator.ts          # Input validation functions
│       └── response.ts           # HTTP response helpers
├── tests/
│   ├── paymentHandler.test.ts    # Handler unit tests
│   └── validator.test.ts         # Validator unit tests
├── serverless.yml                # Serverless Framework configuration
├── tsconfig.json                 # TypeScript compiler configuration
├── jest.config.js                # Jest test configuration
├── package.json                  # Dependencies and scripts
├── .env.example                  # Environment variable template
├── .gitignore                    # Git ignore rules
└── README.md                     # This file
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `STRIPE_SECRET_KEY` | Yes | Your Stripe secret API key (starts with `sk_test_` or `sk_live_`) |
| `NODE_ENV` | No | Environment name (`dev`, `prod`). Defaults to `dev`. |

Get your Stripe API keys from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys).

## License

This project is licensed under the MIT License.
