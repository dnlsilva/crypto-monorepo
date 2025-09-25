# Monitoring Guide

Comprehensive monitoring setup for the crypto monorepo blockchain infrastructure.

## Overview

Monitoring is critical for maintaining a healthy blockchain network. This guide covers:
- **Metrics Collection**: What to monitor and how
- **Alerting**: When to be notified of issues
- **Dashboards**: Visual representation of system health
- **Log Management**: Centralized logging and analysis
- **Performance Monitoring**: Tracking system performance

## Architecture

```
[Blockchain Services] → [Prometheus] → [Grafana Dashboards]
        ↓                    ↓              ↓
[Log Files] → [Loki/ELK] → [Alertmanager] → [Notifications]
```

## Metrics to Monitor

### Tendermint Core Metrics

#### Consensus Metrics
- **Block Height**: `tendermint_consensus_height`
  - Current blockchain height
  - Should increase steadily
  - Alert if no increase for >60 seconds

- **Block Time**: `tendermint_consensus_block_interval_seconds`
  - Time between blocks
  - Should be consistent with target block time
  - Alert if >2x expected block time

- **Validator Count**: `tendermint_consensus_validators`
  - Number of active validators
  - Should match expected validator set
  - Alert if <67% of expected validators

- **Missing Validators**: `tendermint_consensus_missing_validators`
  - Validators not participating in consensus
  - Should be 0 or minimal
  - Alert if >33% of validators missing

#### P2P Network Metrics
- **Peer Count**: `tendermint_p2p_peers`
  - Number of connected peers
  - Should be >0 for proper operation
  - Alert if <2 peers for >5 minutes

- **Peer Receive Rate**: `tendermint_p2p_peer_receive_bytes_total`
  - Data received from peers
  - Monitor for unusual patterns
  - Alert on sustained high rates (possible attack)

- **Peer Send Rate**: `tendermint_p2p_peer_send_bytes_total`
  - Data sent to peers
  - Monitor bandwidth usage
  - Alert on sustained high rates

#### Mempool Metrics
- **Mempool Size**: `tendermint_mempool_size`
  - Number of transactions in mempool
  - Should not grow indefinitely
  - Alert if >1000 transactions for >10 minutes

- **Mempool Bytes**: `tendermint_mempool_size_bytes`
  - Total size of mempool in bytes
  - Monitor memory usage
  - Alert if >100MB

- **Transaction Rate**: `tendermint_mempool_tx_size_bytes_total`
  - Rate of incoming transactions
  - Monitor system load
  - Use for capacity planning

### ABCI Application Metrics

#### Transaction Processing
- **Transactions per Second**: Custom metric
  - Rate of processed transactions
  - Monitor throughput capacity
  - Alert if TPS drops significantly

- **Failed Transactions**: Custom metric
  - Number of failed/rejected transactions
  - Should be minimal in normal operation
  - Alert if failure rate >10%

- **Transaction Latency**: Custom metric
  - Time from submission to inclusion
  - Monitor user experience
  - Alert if latency >30 seconds

#### State Management
- **Account Count**: Custom metric
  - Total number of accounts
  - Monitor growth patterns
  - Use for capacity planning

- **Total Supply**: Custom metric
  - Total token supply
  - Should match expected economics
  - Alert on unexpected changes

- **Database Size**: Custom metric
  - Size of blockchain state database
  - Monitor storage usage
  - Plan for scaling needs

### Relayer API Metrics

#### HTTP Metrics
- **Request Rate**: `http_requests_total`
  - Requests per second by endpoint
  - Monitor API usage patterns
  - Alert on unusual spikes

- **Response Time**: `http_request_duration_seconds`
  - API response latency
  - Monitor user experience
  - Alert if p95 >5 seconds

- **Error Rate**: `http_requests_total{status=~"5.."}` 
  - HTTP 5xx error rate
  - Should be <1% normally
  - Alert if >5% for >5 minutes

- **Status Code Distribution**: `http_requests_total` by status
  - Monitor for unusual patterns
  - Alert on high 4xx rates (client issues)
  - Alert on any 5xx rates (server issues)

#### Business Logic Metrics
- **Balance Queries**: Custom metric
  - Rate of balance check requests
  - Monitor user activity
  - Detect unusual patterns

- **Transaction Submissions**: Custom metric
  - Rate of transaction submissions
  - Monitor system usage
  - Alert on processing delays

### System Metrics

#### Server Resources
- **CPU Usage**: `node_cpu_seconds_total`
  - CPU utilization per core
  - Alert if >80% for >10 minutes
  - Plan scaling at >60% sustained

- **Memory Usage**: `node_memory_MemAvailable_bytes`
  - Available system memory
  - Alert if <1GB available
  - Monitor for memory leaks

- **Disk Usage**: `node_filesystem_avail_bytes`
  - Available disk space
  - Alert if <10GB available
  - Monitor growth trends

- **Disk I/O**: `node_disk_io_time_seconds_total`
  - Disk utilization
  - Alert if >80% for >5 minutes
  - Monitor database performance

#### Network Metrics
- **Network Traffic**: `node_network_receive_bytes_total`
  - Inbound/outbound network usage
  - Monitor bandwidth consumption
  - Detect unusual traffic patterns

- **Connection Count**: `node_netstat_Tcp_CurrEstab`
  - Active TCP connections
  - Monitor for connection leaks
  - Alert if >1000 connections

## Monitoring Stack Setup

### 1. Prometheus Configuration

```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  # Tendermint metrics
  - job_name: 'tendermint'
    static_configs:
      - targets: ['localhost:26660']
    scrape_interval: 5s
    metrics_path: /metrics

  # Node exporter (system metrics)
  - job_name: 'node'
    static_configs:
      - targets: ['localhost:9100']

  # Relayer API metrics
  - job_name: 'relayer'
    static_configs:
      - targets: ['localhost:3001']
    metrics_path: /metrics

  # ABCI app metrics (custom)
  - job_name: 'abci-app'
    static_configs:
      - targets: ['localhost:8080']
    metrics_path: /metrics
```

### 2. Alert Rules

```yaml
# alert_rules.yml
groups:
  - name: blockchain_alerts
    rules:
      # Block production alerts
      - alert: BlockProductionStopped
        expr: increase(tendermint_consensus_height[5m]) == 0
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Block production has stopped"
          description: "No new blocks produced in the last 5 minutes"

      - alert: SlowBlockProduction
        expr: rate(tendermint_consensus_height[5m]) < 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Block production is slow"
          description: "Block production rate is {{ $value }} blocks/minute"

      # Validator alerts
      - alert: ValidatorMissing
        expr: tendermint_consensus_missing_validators > 0
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "Validators missing from consensus"
          description: "{{ $value }} validators are not participating"

      - alert: LowPeerCount
        expr: tendermint_p2p_peers < 2
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Low peer count"
          description: "Only {{ $value }} peers connected"

      # System resource alerts
      - alert: HighCPUUsage
        expr: 100 - (avg by(instance) (irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "High CPU usage"
          description: "CPU usage is {{ $value }}%"

      - alert: HighMemoryUsage
        expr: (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100 > 90
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High memory usage"
          description: "Memory usage is {{ $value }}%"

      - alert: LowDiskSpace
        expr: node_filesystem_avail_bytes{mountpoint="/"} / 1024 / 1024 / 1024 < 10
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Low disk space"
          description: "Only {{ $value }}GB disk space remaining"

      # API alerts
      - alert: HighAPIErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High API error rate"
          description: "API error rate is {{ $value | humanizePercentage }}"

      - alert: SlowAPIResponse
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 5
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Slow API responses"
          description: "95th percentile response time is {{ $value }}s"
```

### 3. Alertmanager Configuration

```yaml
# alertmanager.yml
global:
  smtp_smarthost: 'localhost:587'
  smtp_from: 'alerts@your-domain.com'

route:
  group_by: ['alertname']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'web.hook'

receivers:
  - name: 'web.hook'
    email_configs:
      - to: 'admin@your-domain.com'
        subject: 'Blockchain Alert: {{ .GroupLabels.alertname }}'
        body: |
          {{ range .Alerts }}
          Alert: {{ .Annotations.summary }}
          Description: {{ .Annotations.description }}
          {{ end }}
    
    slack_configs:
      - api_url: 'YOUR_SLACK_WEBHOOK_URL'
        channel: '#blockchain-alerts'
        title: 'Blockchain Alert'
        text: '{{ range .Alerts }}{{ .Annotations.summary }}{{ end }}'

inhibit_rules:
  - source_match:
      severity: 'critical'
    target_match:
      severity: 'warning'
    equal: ['alertname', 'instance']
```

### 4. Docker Compose for Monitoring Stack

```yaml
# monitoring-stack.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - ./alert_rules.yml:/etc/prometheus/alert_rules.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--web.enable-lifecycle'

  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    ports:
      - "3000:3000"
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/dashboards:/var/lib/grafana/dashboards
      - ./grafana/provisioning:/etc/grafana/provisioning
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=your_secure_password

  alertmanager:
    image: prom/alertmanager:latest
    container_name: alertmanager
    ports:
      - "9093:9093"
    volumes:
      - ./alertmanager.yml:/etc/alertmanager/alertmanager.yml

  node-exporter:
    image: prom/node-exporter:latest
    container_name: node-exporter
    ports:
      - "9100:9100"
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - '--path.procfs=/host/proc'
      - '--path.sysfs=/host/sys'
      - '--collector.filesystem.ignored-mount-points=^/(sys|proc|dev|host|etc)($$|/)'

volumes:
  prometheus_data:
  grafana_data:
```

## Grafana Dashboards

### 1. Blockchain Overview Dashboard

Key panels to include:
- Current block height (single stat)
- Block production rate (graph)
- Active validators (single stat)
- Peer connections (graph)
- Mempool size (graph)
- Transaction throughput (graph)

### 2. System Resources Dashboard

Key panels to include:
- CPU usage by core (graph)
- Memory usage (graph)
- Disk usage (graph)
- Network I/O (graph)
- Disk I/O (graph)
- Load average (graph)

### 3. API Performance Dashboard

Key panels to include:
- Request rate by endpoint (graph)
- Response time percentiles (graph)
- Error rate (graph)
- Status code distribution (pie chart)
- Top endpoints by volume (table)

### 4. Business Metrics Dashboard

Key panels to include:
- Total accounts (single stat)
- Total supply (single stat)
- Daily transaction volume (graph)
- Balance distribution (histogram)
- Top accounts by balance (table)

## Log Management

### 1. Centralized Logging with ELK Stack

```yaml
# logging-stack.yml
version: '3.8'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:7.15.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms1g -Xmx1g"
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:7.15.0
    ports:
      - "5044:5044"
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:7.15.0
    ports:
      - "5601:5601"
    environment:
      ELASTICSEARCH_URL: http://elasticsearch:9200
    depends_on:
      - elasticsearch

  filebeat:
    image: docker.elastic.co/beats/filebeat:7.15.0
    volumes:
      - ./filebeat.yml:/usr/share/filebeat/filebeat.yml
      - /var/log:/var/log:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
    depends_on:
      - logstash

volumes:
  elasticsearch_data:
```

### 2. Log Parsing Configuration

```ruby
# logstash.conf
input {
  beats {
    port => 5044
  }
}

filter {
  if [fields][service] == "tendermint" {
    grok {
      match => { 
        "message" => "%{TIMESTAMP_ISO8601:timestamp} \[%{WORD:level}\] %{GREEDYDATA:msg}" 
      }
    }
  }
  
  if [fields][service] == "abci-app" {
    json {
      source => "message"
    }
  }
  
  date {
    match => [ "timestamp", "ISO8601" ]
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "blockchain-logs-%{+YYYY.MM.dd}"
  }
}
```

### 3. Important Log Patterns to Monitor

#### Error Patterns
- Connection failures: `connection refused|timeout|network`
- Consensus issues: `vote|proposal|commit`
- Database errors: `database|leveldb|corruption`
- Memory issues: `out of memory|allocation failed`

#### Security Patterns
- Failed authentication: `authentication failed|unauthorized`
- Unusual transaction patterns: `invalid signature|replay attack`
- Network attacks: `rate limit|suspicious activity`

## Performance Monitoring

### Key Performance Indicators (KPIs)

1. **Blockchain Health**
   - Block production rate: >95% of target
   - Validator participation: >95%
   - Network connectivity: >2 peers always
   - Mempool processing: <1000 pending txs

2. **System Performance**
   - CPU usage: <70% average
   - Memory usage: <80% of available
   - Disk usage: <80% of capacity
   - Network latency: <100ms between validators

3. **API Performance**
   - Response time: <2s for 95th percentile
   - Error rate: <1% of requests
   - Availability: >99.9% uptime
   - Throughput: Handle expected load + 50%

### Capacity Planning Metrics

Track these metrics for scaling decisions:
- Transaction volume growth rate
- Database size growth rate
- API request volume trends
- Resource utilization trends
- Network bandwidth usage

## Incident Response

### Alert Severity Levels

1. **Critical**: Immediate response required
   - Block production stopped
   - System down
   - Security breach
   - Data corruption

2. **Warning**: Response within 1 hour
   - Performance degradation
   - Resource usage high
   - Minor service issues
   - Unusual patterns detected

3. **Info**: Monitor and investigate
   - Maintenance notifications
   - Capacity planning alerts
   - Performance trends

### Escalation Procedures

1. **Level 1**: Automated alerts to on-call engineer
2. **Level 2**: Escalate to senior engineer after 30 minutes
3. **Level 3**: Escalate to team lead after 1 hour
4. **Level 4**: Escalate to management for critical issues

### Runbooks

Create runbooks for common scenarios:
- Block production stops
- High CPU/memory usage
- Database corruption
- Network partitioning
- API service failures

## Tools and Integrations

### Recommended Tools

1. **Prometheus**: Metrics collection
2. **Grafana**: Visualization and dashboards
3. **Alertmanager**: Alert routing and notification
4. **ELK Stack**: Log management and analysis
5. **PagerDuty**: Incident management
6. **Slack**: Team notifications

### Third-Party Integrations

- **Cloud monitoring**: AWS CloudWatch, GCP Monitoring
- **APM tools**: New Relic, Datadog, AppDynamics
- **Error tracking**: Sentry, Rollbar
- **Uptime monitoring**: Pingdom, UptimeRobot

## Security Monitoring

### Security Metrics to Track

- Failed authentication attempts
- Unusual transaction patterns
- Network connection anomalies
- Resource usage spikes
- Configuration changes

### Security Alerts

- Multiple failed login attempts
- Transactions from unknown addresses
- Unusual API access patterns
- System configuration changes
- Network intrusion attempts

## Maintenance and Updates

### Regular Maintenance Tasks

1. **Daily**:
   - Review critical alerts
   - Check system health dashboards
   - Monitor resource usage trends

2. **Weekly**:
   - Review performance metrics
   - Update alert thresholds
   - Clean up old logs and metrics

3. **Monthly**:
   - Capacity planning review
   - Security audit
   - Backup verification
   - Documentation updates

### Monitoring System Updates

- Keep monitoring tools updated
- Review and update alert rules
- Test backup and recovery procedures
- Validate monitoring coverage

---

**Remember**: Monitoring is an ongoing process. Regularly review and update your monitoring setup as your system evolves and grows.
