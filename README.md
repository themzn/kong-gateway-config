# Kong Gateway OSS - Production Configuration

Production-ready Kong Gateway deployment with SOAP integration, Prometheus monitoring, and Grafana dashboards.

## 🎯 What's This?

This repository contains the complete configuration to deploy Kong Gateway OSS with:
- **SOAP Integration** for Kurmi API
- **Authentication** via API keys
- **Rate Limiting** (5 requests/minute)
- **Monitoring** (Prometheus + Grafana)
- **DB-less mode** (declarative config)
- **Web UI** for testing Kurmi API
- **Konga** for Kong administration

## 🚀 Quick Deploy

```bash
git clone https://github.com/themzn/kong-gateway-config.git
cd kong-gateway-config
mkdir -p logs prometheus-data grafana-data
chmod 777 prometheus-data grafana-data
docker compose up -d
```

**See [DEPLOY.md](DEPLOY.md) for full deployment guide.**

---

## 📋 Original Project Documentation

## 📋 Project Structure

```
kong-gateway-project/
├── docker-compose.yml   # Kong container configuration
├── kong.yml             # Declarative API gateway config
├── logs/                # Log directory (auto-created)
└── README.md            # This file
```

## 🎯 Configuration Summary

### Service: kurmi-api
- **Backend URL**: https://mzn.kurmi-lab.com
- **Route**: `/kurmi`
- **Protocol**: HTTPS
- **Timeout**: 60s (connect/read/write)

### Plugins Enabled
1. **key-auth** - API key authentication required
2. **rate-limiting** - 5 requests/minute per consumer
3. **file-log** - Logs all requests to `/tmp/kong-requests.log`

### Consumer
- **Username**: mohammed
- **API Key**: `kurmi-presales-2025`

### Ports
- **8000** - Proxy (client traffic)
- **8001** - Admin API (configuration)

---

## 🚀 Deployment Steps

### 1. Create logs directory
```bash
mkdir -p logs
```

### 2. Start Kong Gateway
```bash
docker-compose up -d
```

### 3. Check container status
```bash
docker-compose ps
docker-compose logs -f kong
```

### 4. Wait for Kong to be ready (~5-10 seconds)
```bash
docker-compose logs kong | grep "Kong started"
```

---

## ✅ Testing & Validation

### Test 1: Verify Kong is Running
```bash
curl -i http://localhost:8001/status
```

**Expected**: HTTP 200 with JSON status object
```json
{
  "database": {
    "reachable": true
  },
  "memory": {...},
  "server": {...}
}
```

---

### Test 2: Request WITHOUT API Key (Should Fail)
```bash
curl -i http://localhost:8000/kurmi
```

**Expected**: HTTP 401 Unauthorized
```json
{
  "message": "No API key found in request"
}
```

---

### Test 3: Request WITH Valid API Key (Should Succeed)
```bash
curl -i http://localhost:8000/kurmi \
  -H "apikey: kurmi-presales-2025"
```

**Alternative (query parameter)**:
```bash
curl -i "http://localhost:8000/kurmi?apikey=kurmi-presales-2025"
```

**Expected**: HTTP 200 (or whatever your Kurmi API returns)

**Note**: If the SOAP endpoint requires specific SOAP XML payloads, you may get errors. In that case, test with httpbin:

```bash
# Fallback test with httpbin (modify kong.yml service URL to https://httpbin.org)
curl -i http://localhost:8000/kurmi/get \
  -H "apikey: kurmi-presales-2025"
```

---

### Test 4: Trigger Rate Limiting (6 Requests in 1 Minute)
```bash
# Send 6 consecutive requests
for i in {1..6}; do
  echo "Request $i:"
  curl -i http://localhost:8000/kurmi \
    -H "apikey: kurmi-presales-2025"
  echo -e "\n---\n"
  sleep 1
done
```

**Expected**:
- Requests 1-5: HTTP 200 (allowed)
- Request 6: HTTP 429 Too Many Requests

**Response headers on 5th request**:
```
X-RateLimit-Limit-Minute: 5
X-RateLimit-Remaining-Minute: 0
```

**Response on 6th request**:
```json
{
  "message": "API rate limit exceeded"
}
```

---

### Test 5: View Request Logs
```bash
# View logs in real-time
tail -f logs/kong-requests.log

# View all logs
cat logs/kong-requests.log

# Pretty-print JSON logs (if jq installed)
cat logs/kong-requests.log | jq .
```

**Log Format**: Each line is a JSON object with:
- `client_ip` - Request origin
- `request.method` - HTTP method
- `request.uri` - Full request URI
- `response.status` - HTTP status code
- `latencies` - Timing information
- `consumer.username` - Authenticated consumer (mohammed)

---

## 🔧 Admin API Commands

### List all services
```bash
curl http://localhost:8001/services
```

### List all routes
```bash
curl http://localhost:8001/routes
```

### List all consumers
```bash
curl http://localhost:8001/consumers
```

### Check specific consumer
```bash
curl http://localhost:8001/consumers/mohammed
```

### View consumer's API keys
```bash
curl http://localhost:8001/consumers/mohammed/key-auth
```

---

## 🧪 Additional Test Scenarios

### Test with POST request (SOAP-like)
```bash
curl -i -X POST http://localhost:8000/kurmi \
  -H "apikey: kurmi-presales-2025" \
  -H "Content-Type: text/xml" \
  -d '<?xml version="1.0"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">
  <soap:Body>
    <m:GetPrice xmlns:m="http://www.example.org/stock">
      <m:Item>Test</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>'
```

### Test different endpoints (if Kurmi has multiple)
```bash
# Example: /kurmi/api/v1/customers
curl -i http://localhost:8000/kurmi/api/v1/customers \
  -H "apikey: kurmi-presales-2025"
```

---

## 🛠 Troubleshooting

### Kong not starting?
```bash
# Check logs
docker-compose logs kong

# Validate kong.yml syntax
docker run --rm -v $(pwd)/kong.yml:/kong.yml kong:3.5-alpine kong config parse /kong.yml
```

### Connection refused to backend?
```bash
# Test if backend is reachable from Kong container
docker exec kong-gateway curl -I https://mzn.kurmi-lab.com
```

### Rate limiting not working?
```bash
# Check plugin is enabled
curl http://localhost:8001/services/kurmi-api/plugins

# Reset rate limit (restart Kong)
docker-compose restart kong
```

### Logs not appearing?
```bash
# Check file permissions
ls -la logs/

# Check if file exists in container
docker exec kong-gateway ls -la /tmp/kong-requests.log

# Check Kong error logs
docker-compose logs kong | grep ERROR
```

---

## 📝 Configuration Modifications

### To use httpbin.org instead of Kurmi:
Edit `kong.yml`:
```yaml
services:
  - name: kurmi-api
    url: https://httpbin.org  # Change this line
    # ... rest stays same
```

Then reload:
```bash
docker-compose restart kong
```

### To add more API keys:
Edit `kong.yml`, add to consumers:
```yaml
consumers:
  - username: mohammed
    keyauth_credentials:
      - key: kurmi-presales-2025
  
  - username: john
    keyauth_credentials:
      - key: another-key-here
```

### To change rate limits:
Edit `kong.yml` under rate-limiting plugin:
```yaml
- name: rate-limiting
  config:
    minute: 10      # Change from 5 to 10
    hour: 100       # Add hourly limit
    policy: local
```

---

## 🛑 Shutdown

```bash
# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v

# View logs before shutdown
docker-compose logs > kong-full-logs.txt
```

---

## 📚 Resources

- Kong Gateway Docs: https://docs.konghq.com/gateway/latest/
- DB-less Mode: https://docs.konghq.com/gateway/latest/production/deployment-topologies/db-less-and-declarative-config/
- Plugins: https://docs.konghq.com/hub/

---

## ✨ Quick Start (TL;DR)

```bash
# Start
mkdir -p logs
docker-compose up -d

# Test
curl -i http://localhost:8001/status
curl -i http://localhost:8000/kurmi  # Should fail (401)
curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"  # Should work

# Monitor logs
tail -f logs/kong-requests.log

# Stop
docker-compose down
```

---

**Project Created**: 2025-01-XX  
**Kong Version**: 3.5 (OSS)  
**Mode**: DB-less  
**Status**: Ready for testing
