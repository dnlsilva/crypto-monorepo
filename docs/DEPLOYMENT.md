# Deployment Guide

This document provides step-by-step instructions for deploying the crypto monorepo to production environments.

## ⚠️ Important Security Warning

**NEVER run this blockchain with real value unless you have:**
- Conducted thorough security audits
- Implemented proper key management
- Ensured compliance with applicable laws and regulations
- Tested extensively in staging environments
- Set up proper monitoring and incident response procedures

## Overview

The deployment consists of:
- **Tendermint nodes**: Consensus and blockchain infrastructure
- **ABCI application**: Custom transaction processing logic
- **Relayer service**: HTTP API gateway
- **Database**: Persistent storage for blockchain state
- **Monitoring**: Metrics collection and alerting
- **Load balancer**: Traffic distribution and TLS termination

## Production Architecture

```
Internet
    ↓
[Load Balancer + TLS]
    ↓
[Relayer Service] ←→ [Tendermint Node 1] ←→ [ABCI App 1]
                      ↕                      ↕
                 [Tendermint Node 2] ←→ [ABCI App 2]
                      ↕                      ↕
                 [Tendermint Node 3] ←→ [ABCI App 3]
                      ↓
                [Monitoring Stack]
```

## Infrastructure Requirements

### Recommended Server Specifications

#### Validator Nodes (3+ nodes for production)
- **CPU**: 4+ cores (Intel/AMD 64-bit)
- **RAM**: 8GB+ (16GB recommended)
- **Storage**: 500GB+ SSD (NVMe preferred)
- **Network**: 1Gbps+ connection, low latency
- **OS**: Ubuntu 20.04 LTS or similar

#### Relayer Services (2+ instances for redundancy)
- **CPU**: 2+ cores
- **RAM**: 4GB+ (8GB recommended)
- **Storage**: 100GB+ SSD
- **Network**: 1Gbps+ connection
- **OS**: Ubuntu 20.04 LTS or similar

#### Database (if using external database)
- **CPU**: 4+ cores
- **RAM**: 16GB+ (32GB recommended)
- **Storage**: 1TB+ SSD with high IOPS
- **Network**: Low latency connection to ABCI apps
- **Backup**: Automated backup solution

## VPS Provider Setup

### Recommended Providers
- **Hetzner**: Cost-effective, good performance
- **DigitalOcean**: Easy to use, good documentation
- **Vultr**: Global presence, competitive pricing
- **AWS/GCP/Azure**: Enterprise features, higher cost

### Server Provisioning Steps

1. **Create VPS instances:**
   ```bash
   # Example with Hetzner Cloud CLI
   hcloud server create --type cx31 --image ubuntu-20.04 --name validator-1
   hcloud server create --type cx31 --image ubuntu-20.04 --name validator-2
   hcloud server create --type cx31 --image ubuntu-20.04 --name validator-3
   hcloud server create --type cx21 --image ubuntu-20.04 --name relayer-1
   ```

2. **Configure SSH access:**
   ```bash
   # Copy SSH keys to servers
   ssh-copy-id root@validator-1-ip
   ssh-copy-id root@validator-2-ip
   ssh-copy-id root@validator-3-ip
   ssh-copy-id root@relayer-1-ip
   ```

3. **Update systems:**
   ```bash
   # Run on each server
   apt update && apt upgrade -y
   apt install -y curl wget git build-essential
   ```

## Firewall Configuration

### Validator Node Firewall Rules
```bash
# Allow SSH (change port if using non-standard)
ufw allow 22/tcp

# Allow Tendermint P2P (between validators only)
ufw allow from VALIDATOR_2_IP to any port 26656
ufw allow from VALIDATOR_3_IP to any port 26656

# Allow Tendermint RPC (from relayer only)
ufw allow from RELAYER_IP to any port 26657

# Allow ABCI (localhost only)
ufw allow from 127.0.0.1 to any port 26658

# Enable firewall
ufw --force enable
```

### Relayer Node Firewall Rules
```bash
# Allow SSH
ufw allow 22/tcp

# Allow HTTP/HTTPS (from load balancer or public)
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3001/tcp  # Relayer port

# Enable firewall
ufw --force enable
```

## TLS/SSL Certificate Setup

### Using Let's Encrypt (Recommended)
```bash
# Install Certbot
apt install -y certbot nginx

# Configure Nginx
cat > /etc/nginx/sites-available/relayer << 'EOF'
server {
    listen 80;
    server_name your-domain.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/relayer /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

# Obtain certificate
certbot --nginx -d your-domain.com
```

## Docker Services Deployment

### 1. Prepare Docker Environment
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Create deployment directory
mkdir -p /opt/crypto-monorepo
cd /opt/crypto-monorepo
```

### 2. Production Docker Compose
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  tendermint:
    image: tendermint/tendermint:v0.37.2
    container_name: tendermint
    restart: unless-stopped
    ports:
      - "26656:26656"  # P2P
      - "26657:26657"  # RPC
    volumes:
      - /opt/crypto-data/tendermint:/tendermint
    environment:
      - TMHOME=/tendermint
    command: tendermint node --home /tendermint --proxy_app=tcp://abci-app:26658
    logging:
      driver: "json-file"
      options:
        max-size: "100m"
        max-file: "3"

  abci-app:
    build:
      context: ./packages/abci-app
    container_name: abci-app
    restart: unless-stopped
    ports:
      - "127.0.0.1:26658:26658"
    volumes:
      - /opt/crypto-data/abci:/app/data
    environment:
      - NODE_ENV=production
      - DB_PATH=/app/data/leveldb
      - LOG_LEVEL=info
    logging:
      driver: "json-file"
      options:
        max-size: "100m"
        max-file: "3"

  relayer:
    build:
      context: ./apps/relayer
    container_name: relayer
    restart: unless-stopped
    ports:
      - "127.0.0.1:3001:3001"
    environment:
      - NODE_ENV=production
      - TENDERMINT_RPC=http://tendermint:26657
      - RELAYER_PORT=3001
    depends_on:
      - tendermint
    logging:
      driver: "json-file"
      options:
        max-size: "100m"
        max-file: "3"

volumes:
  tendermint_data:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /opt/crypto-data/tendermint
  abci_data:
    driver: local
    driver_opts:
      type: none
      o: bind
      device: /opt/crypto-data/abci
```

### 3. Deploy Services
```bash
# Create data directories
mkdir -p /opt/crypto-data/tendermint
mkdir -p /opt/crypto-data/abci

# Set proper permissions
chown -R 1000:1000 /opt/crypto-data

# Deploy services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f
```

## Systemd Service Configuration

### Alternative: Systemd Services (without Docker)

#### Tendermint Service
```bash
# /etc/systemd/system/tendermint.service
[Unit]
Description=Tendermint Core
After=network.target

[Service]
Type=simple
User=tendermint
Group=tendermint
WorkingDirectory=/opt/tendermint
ExecStart=/usr/local/bin/tendermint node --home /opt/tendermint/data
Restart=always
RestartSec=3
LimitNOFILE=4096
Environment=TMHOME=/opt/tendermint/data

[Install]
WantedBy=multi-user.target
```

#### ABCI App Service
```bash
# /etc/systemd/system/abci-app.service
[Unit]
Description=ABCI Application
After=network.target

[Service]
Type=simple
User=abci
Group=abci
WorkingDirectory=/opt/abci-app
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=3
Environment=NODE_ENV=production
Environment=DB_PATH=/opt/abci-app/data
Environment=LOG_LEVEL=info

[Install]
WantedBy=multi-user.target
```

#### Enable and Start Services
```bash
systemctl daemon-reload
systemctl enable tendermint abci-app
systemctl start tendermint abci-app
systemctl status tendermint abci-app
```

## Backup Strategy

### Automated Backup Script
```bash
#!/bin/bash
# /opt/scripts/backup-blockchain.sh

BACKUP_DIR="/opt/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
TENDERMINT_DATA="/opt/crypto-data/tendermint"
ABCI_DATA="/opt/crypto-data/abci"

# Create backup directory
mkdir -p "$BACKUP_DIR/$TIMESTAMP"

# Stop services
docker-compose -f /opt/crypto-monorepo/docker-compose.prod.yml stop

# Backup data
tar -czf "$BACKUP_DIR/$TIMESTAMP/tendermint-data.tar.gz" -C "$TENDERMINT_DATA" .
tar -czf "$BACKUP_DIR/$TIMESTAMP/abci-data.tar.gz" -C "$ABCI_DATA" .

# Start services
docker-compose -f /opt/crypto-monorepo/docker-compose.prod.yml start

# Upload to remote storage (optional)
# aws s3 cp "$BACKUP_DIR/$TIMESTAMP" s3://your-backup-bucket/crypto-monorepo/ --recursive

# Clean old backups (keep last 7 days)
find "$BACKUP_DIR" -type d -mtime +7 -exec rm -rf {} +

echo "Backup completed: $BACKUP_DIR/$TIMESTAMP"
```

### Cron Job for Automated Backups
```bash
# Add to crontab: crontab -e
# Backup every day at 2 AM
0 2 * * * /opt/scripts/backup-blockchain.sh >> /var/log/blockchain-backup.log 2>&1
```

## Validator Key Management

### Secure Key Generation (Offline)
```bash
# Generate keys on secure, offline machine
tendermint gen_validator > priv_validator_key.json
tendermint gen_node_key > node_key.json

# Extract public key for genesis
cat priv_validator_key.json | jq -r '.pub_key'

# Securely transfer to production server
# Use encrypted USB drive or secure file transfer
```

### Key Rotation Procedure
```bash
# 1. Generate new validator key
tendermint gen_validator > new_priv_validator_key.json

# 2. Update genesis file with new public key
# 3. Coordinate with other validators
# 4. Stop validator
# 5. Replace key file
# 6. Start validator
# 7. Monitor for successful participation
```

## Health Checks and Monitoring

### Service Health Checks
```bash
#!/bin/bash
# /opt/scripts/health-check.sh

# Check Tendermint
if curl -f http://localhost:26657/health > /dev/null 2>&1; then
    echo "✅ Tendermint is healthy"
else
    echo "❌ Tendermint is unhealthy"
    # Send alert
fi

# Check ABCI App
if nc -z localhost 26658; then
    echo "✅ ABCI App is responding"
else
    echo "❌ ABCI App is not responding"
    # Send alert
fi

# Check Relayer
if curl -f http://localhost:3001/health > /dev/null 2>&1; then
    echo "✅ Relayer is healthy"
else
    echo "❌ Relayer is unhealthy"
    # Send alert
fi
```

## Disaster Recovery

### Recovery Procedures

1. **Single Node Failure:**
   ```bash
   # Restore from backup
   docker-compose stop
   tar -xzf backup-file.tar.gz -C /opt/crypto-data/
   docker-compose start
   ```

2. **Complete Network Failure:**
   ```bash
   # Coordinate with other validators
   # Restore from latest common backup
   # Restart network with proper genesis
   ```

3. **Data Corruption:**
   ```bash
   # Stop affected services
   # Restore from backup
   # Verify data integrity
   # Restart services
   # Monitor for proper synchronization
   ```

## Security Checklist

- [ ] Firewall configured and enabled
- [ ] TLS/SSL certificates installed and auto-renewing
- [ ] SSH key-based authentication (no passwords)
- [ ] Regular security updates applied
- [ ] Monitoring and alerting configured
- [ ] Backup strategy implemented and tested
- [ ] Validator keys stored securely
- [ ] Network isolation between services
- [ ] Log rotation and retention configured
- [ ] Incident response procedures documented

## Troubleshooting

### Common Issues

1. **Tendermint won't start:**
   - Check genesis file validity
   - Verify validator keys
   - Check network connectivity
   - Review logs for errors

2. **ABCI app connection failed:**
   - Verify ABCI app is running
   - Check port accessibility
   - Review ABCI app logs
   - Verify database permissions

3. **High memory usage:**
   - Monitor database size
   - Check for memory leaks
   - Adjust cache settings
   - Consider scaling resources

4. **Slow transaction processing:**
   - Monitor network latency
   - Check database performance
   - Review consensus timeouts
   - Analyze transaction validation

### Log Locations
- Tendermint: `/opt/crypto-data/tendermint/tendermint.log`
- ABCI App: Container logs via `docker-compose logs abci-app`
- Relayer: Container logs via `docker-compose logs relayer`
- System: `/var/log/syslog`

## Performance Optimization

### Database Tuning
- Use SSD storage with high IOPS
- Optimize LevelDB settings
- Consider database sharding for large datasets
- Implement proper indexing strategies

### Network Optimization
- Use low-latency connections between validators
- Optimize Tendermint consensus timeouts
- Configure proper connection pooling
- Monitor bandwidth usage

### Resource Scaling
- Monitor CPU and memory usage
- Scale horizontally with additional relayer instances
- Use load balancers for traffic distribution
- Implement auto-scaling policies

## Compliance and Legal Considerations

### Regulatory Compliance
- Ensure compliance with local financial regulations
- Implement KYC/AML procedures if required
- Maintain audit trails for all transactions
- Consider data privacy regulations (GDPR, etc.)

### Documentation Requirements
- Maintain operational procedures
- Document security policies
- Keep incident response logs
- Regular compliance audits

## Support and Maintenance

### Regular Maintenance Tasks
- Weekly security updates
- Monthly backup verification
- Quarterly security audits
- Annual disaster recovery testing

### Support Contacts
- Technical support: [support-email]
- Security incidents: [security-email]
- Emergency contacts: [emergency-contacts]

---

**Remember**: This deployment guide is a template. Always customize it for your specific requirements and conduct thorough testing before production deployment.
