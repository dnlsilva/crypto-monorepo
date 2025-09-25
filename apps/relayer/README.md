# @crypto-monorepo/relayer

HTTP relayer gateway for the custom blockchain. Acts as a bridge between client applications and the Tendermint blockchain.

## Overview

The relayer provides REST API endpoints for:
- Submitting signed transactions to the blockchain
- Querying account balances and transaction status  
- Admin endpoints for top-ups and monitoring
- Health checks and statistics

## Features

- **Transaction Relay**: Accept signed transactions and submit them to Tendermint
- **Account Queries**: Query account balances and nonces from the ABCI app
- **Transaction Status**: Check transaction status and block inclusion
- **Admin Interface**: Secure endpoints for top-ups and system monitoring
- **Security**: Rate limiting, authentication, and audit logging
- **Monitoring**: Health checks and performance metrics

## API Endpoints

### Public Endpoints

#### `POST /api/v1/tx/send`
Submit a signed transaction to the blockchain.

**Request Body:**
```json
{
  "payload": {
    "from": "0x1234567890123456789012345678901234567890",
    "to": "0x0987654321098765432109876543210987654321",
    "amount": "1000000000000000000",
    "nonce": 1,
    "timestamp": 1634567890123,
    "memo": "Payment for services"
  },
  "signature": "0xabcdef...",
  "publicKey": "0x123456..."
}
```

**Response:**
```json
{
  "status": "accepted",
  "txHash": "0xfedcba9876543210..."
}
```

#### `GET /api/v1/account/:address/balance`
Query account balance and nonce.

**Response:**
```json
{
  "address": "0x1234567890123456789012345678901234567890",
  "balance": "5000000000000000000",
  "nonce": 2
}
```

#### `GET /api/v1/tx/:txHash`
Query transaction status and details.

**Response:**
```json
{
  "txHash": "0xfedcba9876543210...",
  "status": "included",
  "blockHeight": 12345,
  "rawTx": { /* original transaction */ }
}
```

### Admin Endpoints (Require Authentication)

#### `POST /api/v1/topup`
Credit user accounts after off-chain payments.

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "address": "0x1234567890123456789012345678901234567890",
  "amount": "10000000000000000000",
  "paymentRef": "stripe_pi_1234567890",
  "paymentTimestamp": 1634567890000,
  "provider": "stripe",
  "metadata": {
    "customerId": "cus_1234567890"
  }
}
```

#### `GET /api/v1/admin/stats`
Get system statistics and monitoring data.

**Headers:**
```
Authorization: Bearer <admin-token>
```

## Configuration

Configure the relayer using environment variables:

```bash
# Server configuration
RELAYER_PORT=3001
RELAYER_HOST=localhost

# Blockchain connection
TENDERMINT_RPC=http://localhost:26657

# Security
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key

# Logging
LOG_LEVEL=info
```

## Development

### Prerequisites
- Node.js 18+
- TypeScript 5+
- Running Tendermint node with ABCI app

### Setup
```bash
cd apps/relayer
pnpm install
```

### Development Mode
```bash
pnpm dev
```

### Production Build
```bash
pnpm build
pnpm start
```

## Security Features

### Rate Limiting
- Configurable rate limits per IP address
- Separate limits for different endpoint types
- Protection against DDoS attacks

### Authentication
- JWT-based authentication for admin endpoints
- API key support for service integrations
- Secure token validation and refresh

### Audit Logging
- Complete audit trail for all top-up transactions
- Request/response logging with sanitization
- Compliance-ready log format

### Input Validation
- Schema validation for all API endpoints
- Address format validation
- Transaction signature verification
- Amount and nonce validation

## Integration with Blockchain

### Tendermint Integration
- Direct RPC calls to Tendermint node
- Transaction broadcasting via `broadcast_tx_sync`
- Block and transaction queries via RPC endpoints

### ABCI App Queries
- Account state queries via ABCI query interface
- Transaction status lookups
- Application state monitoring

## Error Handling

The relayer provides detailed error responses:

```json
{
  "error": "Invalid transaction format",
  "code": "INVALID_TX_FORMAT",
  "details": {
    "field": "signature",
    "message": "Invalid signature format"
  }
}
```

Common error codes:
- `INVALID_TX_FORMAT` - Malformed transaction
- `INSUFFICIENT_BALANCE` - Account balance too low
- `INVALID_NONCE` - Incorrect nonce value
- `SIGNATURE_VERIFICATION_FAILED` - Invalid signature
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `UNAUTHORIZED` - Missing or invalid authentication

## Monitoring and Metrics

### Health Checks
- `/health` endpoint for load balancer health checks
- Database connectivity checks
- Blockchain node connectivity checks

### Metrics Collection
- Request/response times
- Error rates by endpoint
- Transaction throughput
- Account query performance

### Alerting
- High error rate alerts
- Blockchain node connectivity alerts
- Database performance alerts
- Security event notifications

## Deployment

### Docker Deployment
```bash
docker build -t crypto-relayer .
docker run -p 3001:3001 -e TENDERMINT_RPC=http://tendermint:26657 crypto-relayer
```

### Production Considerations
- Use HTTPS with valid SSL certificates
- Configure reverse proxy (nginx/Apache)
- Set up log rotation and monitoring
- Configure backup and disaster recovery
- Implement proper secret management

### Scaling
- Horizontal scaling with load balancer
- Database read replicas for queries
- Caching layer for frequently accessed data
- Connection pooling for Tendermint RPC

## Testing

### Unit Tests
```bash
pnpm test
```

### Integration Tests
```bash
pnpm test:integration
```

### Load Testing
```bash
# TODO: Implement load testing scripts
pnpm test:load
```

## Troubleshooting

### Common Issues

1. **Connection Refused to Tendermint**
   - Check if Tendermint node is running
   - Verify RPC endpoint configuration
   - Check firewall settings

2. **Transaction Rejected**
   - Verify transaction signature
   - Check account balance and nonce
   - Validate transaction format

3. **High Memory Usage**
   - Check for memory leaks in request handling
   - Monitor database connection pool
   - Review caching strategy

### Debug Mode
```bash
LOG_LEVEL=debug pnpm dev
```

## Contributing

1. Follow TypeScript best practices
2. Add unit tests for new features
3. Update API documentation
4. Test with real blockchain integration
5. Follow security guidelines for sensitive operations
