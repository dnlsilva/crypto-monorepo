# Tendermint Docker Development Environment

This directory contains Docker Compose configuration for running a local development blockchain using Tendermint Core and the custom ABCI application.

## Overview

The development environment consists of:
- **Tendermint Core**: Consensus engine and blockchain infrastructure
- **ABCI App**: Custom application logic for transaction processing
- **Persistent Storage**: Data volumes for blockchain and application state

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- ABCI application built (see `packages/abci-app/`)
- Basic understanding of Tendermint and ABCI

### Starting the Development Chain

1. **Initialize the environment:**
   ```bash
   cd docker/tendermint
   ./init-dev-chain.sh  # See scripts/ directory for this file
   ```

2. **Start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Verify the chain is running:**
   ```bash
   curl http://localhost:26657/health
   curl http://localhost:26657/status
   ```

4. **View logs:**
   ```bash
   docker-compose logs -f tendermint
   docker-compose logs -f abci-app
   ```

## Service Configuration

### Tendermint Core

**Ports:**
- `26656`: P2P networking (for connecting to other nodes)
- `26657`: RPC API (for client connections and queries)
- `26660`: Prometheus metrics (for monitoring)

**Configuration Files:**
- `config/config.toml`: Tendermint node configuration
- `config/genesis.json`: Genesis state and initial parameters
- `config/node_key.json`: Node identity key (generated automatically)
- `config/priv_validator_key.json`: Validator signing key (generated automatically)

**Key Configuration Options to Customize:**
```toml
# config/config.toml
[rpc]
laddr = "tcp://0.0.0.0:26657"
cors_allowed_origins = ["*"]  # Restrict in production

[p2p]
laddr = "tcp://0.0.0.0:26656"
external_address = "localhost:26656"

[consensus]
timeout_commit = "1s"  # Fast block times for development

[mempool]
size = 5000
cache_size = 10000
```

### ABCI Application

**Ports:**
- `26658`: ABCI interface (Tendermint connects here)

**Environment Variables:**
- `NODE_ENV=development`: Enable debug logging and development features
- `ABCI_HOST=0.0.0.0`: Listen on all interfaces
- `ABCI_PORT=26658`: ABCI server port
- `DB_PATH=/app/data/leveldb`: Database storage path
- `LOG_LEVEL=debug`: Detailed logging for development

## Genesis File Configuration

The genesis file defines the initial state of the blockchain. Key sections to configure:

### Chain Information
```json
{
  "chain_id": "crypto-monorepo-dev",
  "initial_height": "1",
  "genesis_time": "2024-01-01T00:00:00Z"
}
```

### Consensus Parameters
```json
{
  "consensus_params": {
    "block": {
      "max_bytes": "22020096",
      "max_gas": "-1",
      "time_iota_ms": "1000"
    },
    "evidence": {
      "max_age_num_blocks": "100000",
      "max_age_duration": "172800000000000"
    },
    "validator": {
      "pub_key_types": ["ed25519"]
    }
  }
}
```

### Initial Validators
```json
{
  "validators": [
    {
      "address": "VALIDATOR_ADDRESS_HEX",
      "pub_key": {
        "type": "tendermint/PubKeyEd25519",
        "value": "VALIDATOR_PUBKEY_BASE64"
      },
      "power": "10",
      "name": "validator-dev"
    }
  ]
}
```

### Application State
```json
{
  "app_state": {
    "accounts": [
      {
        "address": "0x1234567890123456789012345678901234567890",
        "balance": "1000000000000000000000",
        "nonce": 0
      }
    ],
    "total_supply": "1000000000000000000000"
  }
}
```

## Development Workflow

### 1. Generate Local Genesis and Keys

**IMPORTANT: This is for development only. Never use these keys in production.**

```bash
# Generate validator keys
tendermint gen_validator > config/priv_validator_key.json

# Generate node key
tendermint gen_node_key > config/node_key.json

# Create basic genesis file
tendermint testnet --v 1 --o config/ --populate-persistent-peers=false

# Customize genesis.json with initial accounts and app state
# See genesis.json.template for example structure
```

### 2. Development Commands

```bash
# Start services in detached mode
docker-compose up -d

# View real-time logs
docker-compose logs -f

# Stop services
docker-compose down

# Reset all data (WARNING: deletes blockchain state)
docker-compose down -v
rm -rf data/

# Rebuild ABCI app
docker-compose build abci-app
docker-compose up -d abci-app

# Execute commands inside containers
docker-compose exec tendermint sh
docker-compose exec abci-app sh
```

### 3. Testing Blockchain Functionality

```bash
# Check node status
curl http://localhost:26657/status | jq

# Query ABCI app
curl "http://localhost:26657/abci_query?path=\"/account/0x1234...\""

# Submit transaction (requires properly signed transaction)
curl -X POST http://localhost:26657/broadcast_tx_sync \
  -H "Content-Type: application/json" \
  -d '{"tx":"BASE64_ENCODED_TRANSACTION"}'

# Check mempool
curl http://localhost:26657/num_unconfirmed_txs

# Get latest block
curl http://localhost:26657/block | jq
```

## Troubleshooting

### Common Issues

1. **"Connection refused" errors:**
   - Check if services are running: `docker-compose ps`
   - Verify port mappings in docker-compose.yml
   - Check firewall settings

2. **ABCI app fails to start:**
   - Check ABCI app logs: `docker-compose logs abci-app`
   - Verify database permissions and paths
   - Ensure TypeScript compilation succeeded

3. **Tendermint initialization fails:**
   - Remove existing data: `docker-compose down -v`
   - Check genesis.json syntax: `tendermint validate-genesis config/genesis.json`
   - Verify validator keys exist and are valid

4. **Transactions rejected:**
   - Check ABCI app logs for validation errors
   - Verify transaction format matches expected schema
   - Ensure account has sufficient balance and correct nonce

### Debug Mode

Enable verbose logging:
```bash
# Set environment variables
export LOG_LEVEL=debug
export TENDERMINT_LOG_LEVEL=debug

# Or modify docker-compose.yml:
environment:
  - LOG_LEVEL=debug
  - TENDERMINT_LOG_LEVEL=debug
```

### Health Checks

```bash
# Tendermint health
curl http://localhost:26657/health

# ABCI app health (if implemented)
curl http://localhost:26658/health

# Check if services are responding
docker-compose exec tendermint nc -z localhost 26657
docker-compose exec abci-app nc -z localhost 26658
```

## Data Management

### Backup and Restore

```bash
# Backup blockchain data
docker-compose down
tar -czf blockchain-backup.tar.gz data/

# Restore from backup
docker-compose down -v
tar -xzf blockchain-backup.tar.gz
docker-compose up -d
```

### Reset Development Chain

```bash
# Complete reset (WARNING: loses all data)
docker-compose down -v
rm -rf data/
./init-dev-chain.sh
docker-compose up --build
```

## Security Considerations

### Development vs Production

**Development (this setup):**
- Uses generated validator keys
- Exposes RPC without authentication
- Single validator setup
- Debug logging enabled
- No TLS/SSL encryption

**Production requirements:**
- Secure key management (HSM, KMS)
- Authentication for RPC endpoints
- Multiple validators for decentralization
- Minimal logging for security
- TLS/SSL encryption
- Network security (firewall, VPN)
- Regular backups and disaster recovery
- Monitoring and alerting

### Key Management

**NEVER commit these files to version control:**
- `config/priv_validator_key.json`
- `config/node_key.json`
- Any files containing private keys or secrets

**For production:**
- Use hardware security modules (HSM)
- Implement key rotation procedures
- Use secure key backup strategies
- Consider multi-signature setups

## Monitoring

### Metrics Collection

Tendermint exposes Prometheus metrics on port 26660:
```bash
curl http://localhost:26660/metrics
```

Key metrics to monitor:
- `tendermint_consensus_height`: Current block height
- `tendermint_consensus_validators`: Number of validators
- `tendermint_mempool_size`: Transactions in mempool
- `tendermint_p2p_peers`: Connected peers

### Log Analysis

Important log patterns to monitor:
- Block production: `committed state`
- Transaction processing: `executed block`
- Network issues: `connection refused`, `timeout`
- Consensus problems: `vote`, `proposal`

## Integration Testing

### Test Transaction Flow

1. **Prepare test data:**
   ```bash
   # Create test accounts in genesis.json
   # Generate test transactions using SDK
   ```

2. **Submit transactions:**
   ```bash
   # Use relayer API or direct RPC calls
   # Monitor transaction status
   ```

3. **Verify state changes:**
   ```bash
   # Query account balances
   # Check transaction inclusion in blocks
   ```

## Next Steps

After setting up the development environment:

1. **Build and test ABCI app**: See `packages/abci-app/README.md`
2. **Set up relayer**: See `apps/relayer/README.md`
3. **Test with mobile app**: See `apps/mobile/README.md`
4. **Review deployment docs**: See `docs/DEPLOYMENT.md`
5. **Set up monitoring**: See `docs/MONITORING.md`
