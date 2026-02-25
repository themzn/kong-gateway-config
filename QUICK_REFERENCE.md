# Kong Gateway - Quick Reference Card

## 🚀 Start/Stop Commands

```bash
# Start Kong
make start
# OR
docker-compose up -d && mkdir -p logs

# Stop Kong
make stop
# OR
docker-compose down

# Restart Kong
make restart
# OR
docker-compose restart

# View logs
make logs
# OR
docker-compose logs -f kong
```

---

## 🧪 Essential Test Commands

### 1. Check Kong Status
```bash
curl http://localhost:8001/status
```

### 2. Test Without API Key (401 Expected)
```bash
curl -i http://localhost:8000/kurmi
```

### 3. Test With API Key (200 Expected)
```bash
curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"
```

### 4. Test Rate Limiting
```bash
for i in {1..6}; do curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"; done
```

### 5. View Logs
```bash
tail -f logs/kong-requests.log
```

---

## 📋 Admin API Quick Commands

```bash
# List all services
curl http://localhost:8001/services

# List all routes
curl http://localhost:8001/routes

# List all consumers
curl http://localhost:8001/consumers

# Check consumer details
curl http://localhost:8001/consumers/mohammed

# List plugins
curl http://localhost:8001/plugins
```

---

## 🔑 API Key Information

**Consumer**: mohammed  
**API Key**: `kurmi-presales-2025`  
**Rate Limit**: 5 requests/minute

**Usage (Header)**:
```bash
-H "apikey: kurmi-presales-2025"
```

**Usage (Query)**:
```bash
?apikey=kurmi-presales-2025
```

---

## 📦 Service Details

**Service Name**: kurmi-api  
**Backend URL**: https://mzn.kurmi-lab.com  
**Route Path**: `/kurmi`  
**Proxy URL**: http://localhost:8000/kurmi

---

## 🎯 Ports

- **8000** - Proxy (client requests)
- **8001** - Admin API

---

## 🔧 Common Tasks

### Change Backend URL to httpbin (for testing)
Edit `kong.yml`:
```yaml
services:
  - name: kurmi-api
    url: https://httpbin.org
```
Then: `make restart`

### Add More API Keys
Edit `kong.yml`:
```yaml
consumers:
  - username: newuser
    keyauth_credentials:
      - key: new-api-key-here
```
Then: `make restart`

### View Real-Time Traffic
```bash
tail -f logs/kong-requests.log | jq .
```

---

## 🐛 Troubleshooting

```bash
# Validate configuration
make validate

# Check if backend is reachable
docker exec kong-gateway curl -I https://mzn.kurmi-lab.com

# Restart everything fresh
make clean
make start

# Check Kong container logs
docker logs kong-gateway
```

---

## 📊 Expected Responses

| Test | Command | Expected Status |
|------|---------|----------------|
| No API key | `curl http://localhost:8000/kurmi` | 401 |
| Valid API key | `curl http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"` | 200 |
| Rate limited | 6th request in 1 minute | 429 |
| Kong status | `curl http://localhost:8001/status` | 200 |

---

**Cheat Sheet**: Keep this handy for quick testing!
