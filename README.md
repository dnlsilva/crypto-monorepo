# Crypto Monorepo

A complete monorepo scaffold for building a custom blockchain with Tendermint consensus, ABCI application, relayer backend, and unified mobile/web applications.

## ⚠️ Important Disclaimer

**This is a development scaffold and specification template. It contains placeholder code and configurations that are NOT suitable for production use.**

- **No functional blockchain logic** - Implementation required
- **No private keys or secrets** - Generate your own securely
- **No real value handling** - Implement proper security measures
- **Development only** - Requires extensive testing and auditing before production

## Overview

This monorepo provides a complete development scaffold for a blockchain ecosystem including:

- **Custom Blockchain**: Tendermint Core + ABCI application
- **HTTP Relayer**: API gateway for blockchain interaction
- **Mobile/Web App**: React Native + Expo with web support
- **TypeScript SDK**: Client library for blockchain interaction
- **Shared Types**: Common type definitions and contracts
- **Docker Setup**: Development environment orchestration
- **CI/CD Pipeline**: Automated testing and deployment
- **Documentation**: Comprehensive guides and specifications

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Mobile/Web    │    │    Relayer API   │    │   Blockchain    │
│      Apps       │◄──►│    (Express)     │◄──►│  (Tendermint +  │
│  (React Native) │    │                  │    │   ABCI App)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                        │                       │
         ▼                        ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   TypeScript    │    │   HTTP/REST API  │    │    LevelDB      │
│      SDK        │    │   Authentication │    │   State Store   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+ (LTS recommended)
- pnpm 8+
- Docker & Docker Compose
- Git

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd crypto-monorepo
   ```

2. **Install dependencies:**
   ```bash
   pnpm -w install
   ```

3. **Initialize development chain:**
   ```bash
   ./scripts/init-chain.sh
   ```

4. **Start development environment:**
   ```bash
   # Start blockchain components
   cd docker/tendermint
   docker compose up -d

   # Start relayer (in another terminal)
   cd apps/relayer
   pnpm dev

   # Start mobile app (in another terminal)
   cd apps/mobile
   pnpm start
   ```

5. **Verify setup:**
   ```bash
   # Check blockchain health
   curl http://localhost:26657/health

   # Check relayer health
   curl http://localhost:3001/health
   ```

## Project Structure

```
crypto-monorepo/
├── apps/
│   ├── mobile/              # Expo React Native app
│   └── relayer/             # Express HTTP gateway
├── packages/
│   ├── shared/              # Shared TypeScript types
│   ├── sdk/                 # JS/TS SDK for blockchain
│   └── abci-app/            # ABCI blockchain application
├── docker/
│   └── tendermint/          # Docker Compose setup
├── scripts/
│   └── init-chain.sh        # Development chain initialization
├── docs/
│   ├── DEPLOYMENT.md        # Production deployment guide
│   ├── MONITORING.md        # Monitoring and alerting setup
│   └── TEST_PLAN.md         # Comprehensive testing strategy
├── .github/
│   ├── workflows/           # CI/CD pipelines
│   └── ISSUE_TEMPLATE/      # Issue templates
├── .env.example             # Environment variables template
├── SECURITY.md              # Security policy and reporting
├── CONTRIBUTING.md          # Contribution guidelines
├── CODE_OF_CONDUCT.md       # Community guidelines
└── LICENSE                  # Apache 2.0 license
```

## Components

### Mobile/Web Application (`apps/mobile`)

React Native + Expo application with web support providing:
- BIP-39 wallet creation and import
- QR code transaction generation and scanning
- Balance queries and transaction history
- Secure on-device transaction signing
- Cross-platform support (iOS, Android, Web)

**Key Features:**
- Secure mnemonic storage (Keychain/SecureStore)
- Biometric authentication
- QR code payments
- Transaction history
- Address book management

### Relayer Backend (`apps/relayer`)

Express.js HTTP API gateway providing:
- Transaction submission to blockchain
- Account balance and nonce queries
- Transaction status monitoring
- Admin endpoints for system management
- Rate limiting and security features

**API Endpoints:**
- `POST /api/v1/tx/send` - Submit signed transactions
- `GET /api/v1/account/:address/balance` - Query account balance
- `GET /api/v1/tx/:txHash` - Get transaction status
- `POST /api/v1/topup` - Admin top-up endpoint

### ABCI Application (`packages/abci-app`)

Custom blockchain application implementing:
- Transaction validation (`checkTx`)
- State transitions (`deliverTx`)
- State commitment (`commit`)
- Query interface for account data
- LevelDB state persistence

**Features:**
- Digital signature verification
- Balance and nonce management
- Replay attack prevention
- Deterministic state hashing
- Event emission for indexing

### TypeScript SDK (`packages/sdk`)

Client library providing:
- Wallet creation and import (BIP-39)
- Transaction signing and verification
- Relayer API integration
- QR code generation and parsing
- Address validation and formatting

### Shared Types (`packages/shared`)

Common TypeScript definitions:
- Transaction payload structures
- Signed transaction format
- QR code payload specification
- API request/response types
- Blockchain state interfaces

## Recommended Technology Stack

- **Runtime**: Node.js 18+ (LTS)
- **Language**: TypeScript 5+
- **Package Manager**: pnpm 8+
- **Build System**: Turborepo
- **Mobile Framework**: Expo SDK (stable)
- **Frontend**: React 18, React Native 0.71+
- **Cryptography**: ethers.js v6, bip39
- **Blockchain**: Tendermint Core v0.37+
- **Database**: LevelDB (or PostgreSQL)
- **Containerization**: Docker & Docker Compose

## Development Workflow

### Daily Development

```bash
# Start all development services
pnpm dev

# Run tests
pnpm test

# Lint code
pnpm lint

# Build all packages
pnpm build

# Clean build artifacts
pnpm clean
```

### Package-Specific Commands

```bash
# Work with specific packages
pnpm --filter shared build
pnpm --filter relayer dev
pnpm --filter mobile test

# Add dependencies to specific packages
pnpm --filter sdk add ethers
pnpm --filter mobile add react-native-qrcode-svg
```

### Testing

```bash
# Run all tests
pnpm test

# Run specific test types
pnpm test:unit
pnpm test:integration
pnpm test:e2e

# Run tests with coverage
pnpm test:coverage
```

## Security Considerations

### Development Security

- **No secrets in code** - Use environment variables
- **Local development only** - Not suitable for production
- **Placeholder keys** - Generate your own validator keys
- **Input validation** - Implement proper validation
- **Secure storage** - Use appropriate storage mechanisms

### Production Security

Before production deployment:

1. **Security audit** - Conduct thorough security review
2. **Key management** - Implement proper key rotation
3. **Network security** - Configure firewalls and VPNs
4. **Monitoring** - Set up comprehensive monitoring
5. **Backup strategy** - Implement reliable backup procedures
6. **Compliance** - Ensure regulatory compliance

See [SECURITY.md](SECURITY.md) for detailed security guidelines.

## Deployment

### Development Deployment

```bash
# Start local blockchain
docker compose -f docker/tendermint/docker-compose.yml up -d

# Deploy relayer
cd apps/relayer && pnpm start

# Build mobile app
cd apps/mobile && pnpm build
```

### Production Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for comprehensive production deployment instructions including:

- VPS setup and configuration
- SSL certificate installation
- Database setup and backups
- Monitoring and alerting
- Security hardening
- Disaster recovery procedures

## Monitoring

Comprehensive monitoring setup including:

- **Metrics**: Prometheus + Grafana dashboards
- **Logging**: ELK stack or similar
- **Alerting**: Critical system alerts
- **Performance**: API and blockchain performance monitoring
- **Security**: Security event monitoring

See [docs/MONITORING.md](docs/MONITORING.md) for detailed monitoring setup.

## Testing Strategy

Comprehensive testing including:

- **Unit Tests**: 95%+ coverage for critical components
- **Integration Tests**: API and blockchain integration
- **E2E Tests**: Complete user journey testing
- **Security Tests**: Vulnerability and penetration testing
- **Performance Tests**: Load and stress testing

See [docs/TEST_PLAN.md](docs/TEST_PLAN.md) for detailed testing strategy.

## Contributing

We welcome contributions! Please read our [Contributing Guide](CONTRIBUTING.md) for details on:

- Development setup
- Coding standards
- Pull request process
- Testing requirements
- Security guidelines

## Community

- **Code of Conduct**: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- **Security Policy**: [SECURITY.md](SECURITY.md)
- **Issue Tracker**: GitHub Issues
- **Discussions**: GitHub Discussions

## Branching Strategy

- **main**: Production-ready code
- **develop**: Integration branch for features
- **feature/***: New feature development
- **fix/***: Bug fixes
- **release/***: Release preparation

## Release Process

We use semantic versioning (semver):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

## License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **Tendermint**: Consensus engine and blockchain infrastructure
- **Cosmos SDK**: Inspiration for ABCI application patterns
- **React Native**: Cross-platform mobile development
- **Expo**: Mobile development toolchain
- **TypeScript**: Type-safe JavaScript development

## Support

- **Documentation**: Check the docs/ directory
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Ask questions in GitHub Discussions
- **Security**: Report security issues to gleidson10daniel@gmail.com

## Roadmap

### Phase 1: Core Implementation ✅
- [x] Monorepo scaffold structure
- [x] Type definitions and contracts
- [x] Development environment setup
- [x] Documentation and guidelines

### Phase 2: Implementation (TODO)
- [ ] ABCI application implementation
- [ ] Relayer API implementation
- [ ] Mobile app implementation
- [ ] SDK implementation
- [ ] Comprehensive testing

### Phase 3: Production Readiness (TODO)
- [ ] Security audit and hardening
- [ ] Performance optimization
- [ ] Production deployment automation
- [ ] Monitoring and alerting setup
- [ ] Documentation completion

### Phase 4: Advanced Features (TODO)
- [ ] Multi-signature support
- [ ] Governance mechanisms
- [ ] Staking and delegation
- [ ] Cross-chain compatibility
- [ ] Advanced mobile features

---

**⚠️ Remember: This is a development scaffold. Implement proper security measures, conduct thorough testing, and ensure regulatory compliance before any production use.**