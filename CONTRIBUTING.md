# Contributing to Crypto Monorepo

Thank you for your interest in contributing to the crypto monorepo! This document provides guidelines and instructions for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contributing Process](#contributing-process)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Documentation](#documentation)
- [Security Guidelines](#security-guidelines)
- [Community and Support](#community-and-support)

## Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for details.

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18 or higher (LTS recommended)
- **pnpm**: Version 8 or higher
- **Git**: Latest version
- **Docker**: For running blockchain components
- **Docker Compose**: For orchestrating services

### Repository Structure

```
crypto-monorepo/
├── apps/
│   ├── mobile/          # React Native mobile app
│   └── relayer/         # HTTP API gateway
├── packages/
│   ├── shared/          # Shared TypeScript types
│   ├── sdk/             # JavaScript/TypeScript SDK
│   └── abci-app/        # ABCI blockchain application
├── docker/              # Docker configurations
├── scripts/             # Development and deployment scripts
├── docs/                # Documentation
└── .github/             # GitHub workflows and templates
```

### First-Time Setup

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/your-username/crypto-monorepo.git
   cd crypto-monorepo
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/original-org/crypto-monorepo.git
   ```
4. **Install dependencies**:
   ```bash
   pnpm install
   ```
5. **Build all packages**:
   ```bash
   pnpm build
   ```
6. **Run tests** to ensure everything works:
   ```bash
   pnpm test
   ```

## Development Setup

### Environment Configuration

1. **Copy environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Initialize development blockchain**:
   ```bash
   ./scripts/init-chain.sh
   ```

3. **Start development services**:
   ```bash
   # Start blockchain components
   cd docker/tendermint
   docker-compose up -d

   # Start relayer (in another terminal)
   cd apps/relayer
   pnpm dev

   # Start mobile app (in another terminal)
   cd apps/mobile
   pnpm start
   ```

### Development Workflow

1. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following the coding standards

3. **Run tests** frequently:
   ```bash
   pnpm test
   pnpm lint
   ```

4. **Commit your changes** with descriptive messages:
   ```bash
   git add .
   git commit -m "feat(component): add new feature description"
   ```

5. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request** on GitHub

## Contributing Process

### Types of Contributions

We welcome various types of contributions:

- **Bug fixes**: Fix issues and improve stability
- **New features**: Add functionality that benefits users
- **Documentation**: Improve or add documentation
- **Performance improvements**: Optimize code and systems
- **Security enhancements**: Improve security measures
- **Tests**: Add or improve test coverage
- **Refactoring**: Improve code quality and maintainability

### Pull Request Process

1. **Check existing issues** to see if your contribution addresses a known problem
2. **Create an issue** if one doesn't exist (for non-trivial changes)
3. **Follow the branch naming convention**:
   - `feature/description` - New features
   - `fix/description` - Bug fixes
   - `docs/description` - Documentation updates
   - `refactor/description` - Code refactoring
   - `test/description` - Test improvements

4. **Write clear commit messages** following conventional commits:
   ```
   type(scope): description

   Examples:
   feat(mobile): add QR code scanning functionality
   fix(relayer): resolve transaction validation issue
   docs(readme): update installation instructions
   test(sdk): add unit tests for wallet creation
   ```

5. **Ensure CI passes** - all tests, linting, and security checks must pass

6. **Request review** from maintainers

7. **Address feedback** promptly and professionally

### Pull Request Requirements

Before submitting a PR, ensure:

- [ ] Code follows the established style guide
- [ ] All tests pass (`pnpm test`)
- [ ] Linting passes (`pnpm lint`)
- [ ] Security checks pass
- [ ] Documentation is updated (if applicable)
- [ ] CHANGELOG is updated (for user-facing changes)
- [ ] Breaking changes are clearly documented
- [ ] Commit messages follow conventional commit format

### Review Process

1. **Automated checks** run first (CI/CD pipeline)
2. **Code review** by at least one maintainer
3. **Security review** for security-related changes
4. **Testing** on development environment
5. **Approval** and merge by maintainers

## Coding Standards

### TypeScript/JavaScript

- **Use TypeScript** for all new code
- **Follow strict TypeScript** configuration
- **Use ESLint** and **Prettier** for code formatting
- **Prefer functional programming** patterns where appropriate
- **Use meaningful variable** and function names
- **Add JSDoc comments** for public APIs

### Code Style

```typescript
// Good: Clear, descriptive names
interface UserTransactionRequest {
  fromAddress: string;
  toAddress: string;
  amount: string;
  memo?: string;
}

// Good: Proper error handling
async function validateTransaction(tx: SignedTx): Promise<ValidationResult> {
  try {
    const isValidSignature = await verifySignature(tx);
    if (!isValidSignature) {
      return { isValid: false, error: 'Invalid signature' };
    }
    return { isValid: true };
  } catch (error) {
    logger.error('Transaction validation failed', { error, txHash: tx.hash });
    throw new ValidationError('Failed to validate transaction');
  }
}

// Good: Use async/await instead of promises
async function fetchAccountBalance(address: string): Promise<string> {
  const response = await apiClient.get(`/account/${address}/balance`);
  return response.data.balance;
}
```

### File Organization

```
src/
├── components/          # Reusable components
├── services/            # Business logic services
├── utils/               # Utility functions
├── types/               # Type definitions
├── constants/           # Application constants
├── hooks/               # Custom React hooks (mobile app)
└── __tests__/           # Test files
```

### Naming Conventions

- **Files**: kebab-case (`transaction-validator.ts`)
- **Directories**: kebab-case (`user-management/`)
- **Classes**: PascalCase (`TransactionValidator`)
- **Functions/Variables**: camelCase (`validateTransaction`)
- **Constants**: SCREAMING_SNAKE_CASE (`MAX_TRANSACTION_SIZE`)
- **Types/Interfaces**: PascalCase (`UserTransaction`)

## Testing Requirements

### Test Coverage

- **Unit tests**: 90%+ coverage for critical components
- **Integration tests**: Cover API endpoints and service interactions
- **E2E tests**: Cover critical user journeys
- **Security tests**: Cover authentication and validation logic

### Testing Guidelines

```typescript
// Good: Descriptive test names and comprehensive coverage
describe('TransactionValidator', () => {
  describe('validateSignature', () => {
    it('should accept valid signatures', async () => {
      const validTx = createValidTransaction();
      const result = await validator.validateSignature(validTx);
      expect(result.isValid).toBe(true);
    });

    it('should reject invalid signatures', async () => {
      const invalidTx = createInvalidTransaction();
      const result = await validator.validateSignature(invalidTx);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid signature');
    });

    it('should handle malformed signature data', async () => {
      const malformedTx = { ...createValidTransaction(), signature: 'invalid' };
      const result = await validator.validateSignature(malformedTx);
      expect(result.isValid).toBe(false);
    });
  });
});
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Run tests in watch mode
pnpm test:watch

# Run specific test files
pnpm test packages/sdk

# Run integration tests
pnpm test:integration

# Run E2E tests
pnpm test:e2e
```

## Documentation

### Documentation Standards

- **Keep documentation up-to-date** with code changes
- **Write clear, concise explanations** with examples
- **Use proper Markdown formatting**
- **Include code examples** for APIs and complex features
- **Document breaking changes** and migration guides

### Types of Documentation

1. **API Documentation**: Document all public APIs with examples
2. **User Guides**: Step-by-step instructions for users
3. **Developer Guides**: Technical documentation for contributors
4. **Architecture Documentation**: System design and architecture
5. **Security Documentation**: Security practices and considerations

### Documentation Requirements

- **README updates** for new packages or significant changes
- **API documentation** for new endpoints or SDK functions
- **Migration guides** for breaking changes
- **Security considerations** for security-related changes
- **Examples and tutorials** for new features

## Security Guidelines

### Security First

- **Never commit secrets** (private keys, passwords, API keys)
- **Use environment variables** for configuration
- **Validate all inputs** and sanitize outputs
- **Follow secure coding practices**
- **Report security issues** privately (see SECURITY.md)

### Security Checklist

- [ ] No hardcoded secrets or credentials
- [ ] Input validation implemented
- [ ] Proper error handling (no information leakage)
- [ ] Authentication and authorization properly implemented
- [ ] Dependencies are up-to-date and secure
- [ ] Security tests cover new functionality

### Cryptographic Guidelines

- **Use established libraries** (don't implement crypto yourself)
- **Use secure random number generation**
- **Properly handle key material** (never log or expose)
- **Validate cryptographic operations**
- **Follow industry best practices**

## Community and Support

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General discussions and questions
- **Discord/Slack**: Real-time community chat (if available)
- **Email**: gleidson10daniel@gmail.com for security issues

### Getting Help

1. **Check existing documentation** and README files
2. **Search existing issues** for similar problems
3. **Ask in GitHub Discussions** for general questions
4. **Create an issue** for bugs or feature requests
5. **Join community chat** for real-time help

### Community Guidelines

- **Be respectful** and professional in all interactions
- **Help others** when you can
- **Provide constructive feedback** on PRs and issues
- **Follow the Code of Conduct** at all times
- **Share knowledge** and contribute to discussions

## Release Process

### Versioning

We use [Semantic Versioning](https://semver.org/):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Release Schedule

- **Regular releases**: Monthly minor releases
- **Patch releases**: As needed for critical fixes
- **Major releases**: Quarterly or as needed

### Changelog

All notable changes are documented in CHANGELOG.md following [Keep a Changelog](https://keepachangelog.com/) format.

## Recognition

### Contributors

We recognize contributors in several ways:
- **Contributors section** in README
- **Release notes** mention significant contributions
- **GitHub achievements** and contribution graphs
- **Community recognition** in discussions and social media

### Maintainers

Maintainers are community members who have demonstrated:
- Consistent, high-quality contributions
- Good understanding of the codebase
- Helpful community participation
- Alignment with project values

## Questions?

If you have questions about contributing:

1. **Check this document** first
2. **Search existing issues** and discussions
3. **Ask in GitHub Discussions**
4. **Create an issue** with the `question` label
5. **Contact maintainers** directly if needed

---

**Thank you for contributing to the crypto monorepo!**

Your contributions help build a more secure, efficient, and user-friendly blockchain system for everyone.

Last updated: [Date]
Version: 1.0
