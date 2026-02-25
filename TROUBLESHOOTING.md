# Kong Gateway Troubleshooting Guide

## Problem: Kong Container Won't Start

### Check container status
```bash
docker-compose ps
docker-compose logs kong
```

### Common causes:
1. **Port already in use** (8000 or 8001)
   ```bash
   # Check what's using the ports
   sudo lsof -i :8000
   sudo lsof -i :8001
   
   # Kill the process or change Kong ports in docker-compose.yml
   ```

2. **Invalid kong.yml syntax**
   ```bash
   # Validate configuration
   docker run --rm -v $(pwd)/kong.yml:/kong.yml kong:3.5-alpine kong config parse /kong.yml
   ```

3. **Volume mount issues**
   ```bash
   # Check file exists and is readable
   ls -la kong.yml
   
   # Try absolute path in docker-compose.yml
   # Change: ./kong.yml:/etc/kong/kong.yml:ro
   # To: /full/path/to/kong.yml:/etc/kong/kong.yml:ro
   ```

---

## Problem: 401 Unauthorized Even WITH API Key

### Check API key format
```bash
# Header method (preferred)
curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"

# Query parameter method
curl -i "http://localhost:8000/kurmi?apikey=kurmi-presales-2025"

# Check for typos
curl http://localhost:8001/consumers/mohammed/key-auth
```

### Verify consumer exists
```bash
curl http://localhost:8001/consumers/mohammed
```

### Check plugin configuration
```bash
curl http://localhost:8001/services/kurmi-api/plugins | jq '.data[] | select(.name=="key-auth")'
```

---

## Problem: Rate Limiting Not Working

### Check rate limiting plugin
```bash
# List all plugins
curl http://localhost:8001/plugins | jq '.data[] | select(.name=="rate-limiting")'
```

### Test properly
```bash
# Must use same API key (rate limit is per-consumer)
# Must be within 1 minute window

# Send exactly 6 requests quickly
for i in {1..6}; do
  echo "Request $i:"
  curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"
  sleep 0.5
done
```

### Reset rate limits
```bash
# Restart Kong to reset counters
docker-compose restart kong
```

---

## Problem: Logs Not Appearing in logs/kong-requests.log

### Check file exists in container
```bash
docker exec kong-gateway ls -la /tmp/kong-requests.log
```

### Check plugin is active
```bash
curl http://localhost:8001/plugins | jq '.data[] | select(.name=="file-log")'
```

### Check volume mount
```bash
# Verify logs directory exists
ls -la logs/

# Check if file is created but empty
ls -lh logs/kong-requests.log

# Create logs directory if missing
mkdir -p logs
docker-compose restart kong
```

### View logs directly from container
```bash
docker exec kong-gateway cat /tmp/kong-requests.log
```

---

## Problem: Cannot Connect to Backend (mzn.kurmi-lab.com)

### Test from Kong container
```bash
# Test connectivity
docker exec kong-gateway curl -I https://mzn.kurmi-lab.com

# Check DNS resolution
docker exec kong-gateway nslookup mzn.kurmi-lab.com

# Test with httpbin.org instead
docker exec kong-gateway curl -I https://httpbin.org
```

### If backend is unreachable:
1. **Use httpbin.org for testing**
   - Edit `kong.yml`: change `url: https://httpbin.org`
   - Restart: `docker-compose restart kong`
   - Test: `curl http://localhost:8000/kurmi/get -H "apikey: kurmi-presales-2025"`

2. **Check if backend requires specific headers**
   - SOAP APIs may require `Content-Type: text/xml`
   - Check API documentation

3. **Network/firewall issues**
   - Backend might block Docker container IPs
   - Try accessing from host machine first: `curl -I https://mzn.kurmi-lab.com`

---

## Problem: SOAP API Returns Errors

### SOAP APIs need specific formatting
```bash
# Test with proper SOAP envelope
curl -X POST http://localhost:8000/kurmi \
  -H "apikey: kurmi-presales-2025" \
  -H "Content-Type: text/xml; charset=utf-8" \
  -H "SOAPAction: YourSOAPAction" \
  -d '<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <YourOperation>
      <Parameter>Value</Parameter>
    </YourOperation>
  </soap:Body>
</soap:Envelope>'
```

### Check SOAP endpoint path
```bash
# SOAP services often have specific paths
# e.g., /soap, /ws, /service.asmx

# Edit kong.yml to include correct path:
services:
  - name: kurmi-api
    url: https://mzn.kurmi-lab.com/soap  # Add SOAP path
```

### Fallback to httpbin for Kong testing
```bash
# Edit kong.yml
services:
  - name: kurmi-api
    url: https://httpbin.org

# Test basic functionality
curl http://localhost:8000/kurmi/anything -H "apikey: kurmi-presales-2025" -d "test=data"
```

---

## Problem: Docker Compose Commands Not Working

### Install/Update Docker Compose
```bash
# Check version
docker-compose --version

# If missing, install (Ubuntu/Debian)
sudo apt-get update
sudo apt-get install docker-compose-plugin

# Or use docker compose (v2)
docker compose up -d
```

### Use docker compose (v2) instead
```bash
# Modern syntax
docker compose up -d
docker compose down
docker compose logs
```

---

## Problem: Admin API Returns 404

### Check Admin API port
```bash
# Should be 8001
curl http://localhost:8001/status

# If not working, check container
docker-compose ps
docker port kong-gateway
```

### Verify Admin API is enabled
```bash
docker exec kong-gateway env | grep KONG_ADMIN_LISTEN
```

---

## Problem: "No API key found in request"

### Check key_names configuration
```bash
# Default is "apikey"
curl http://localhost:8001/plugins | jq '.data[] | select(.name=="key-auth") | .config.key_names'
```

### Try different header name
```bash
# Try all common variations
curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"
curl -i http://localhost:8000/kurmi -H "X-API-Key: kurmi-presales-2025"
curl -i http://localhost:8000/kurmi -H "Authorization: apikey kurmi-presales-2025"
```

---

## General Debugging Steps

1. **Check Kong is running**
   ```bash
   curl http://localhost:8001/status
   ```

2. **Check container health**
   ```bash
   docker-compose ps
   docker stats kong-gateway
   ```

3. **Review Kong logs**
   ```bash
   docker-compose logs kong | tail -50
   ```

4. **Validate configuration**
   ```bash
   docker run --rm -v $(pwd)/kong.yml:/kong.yml kong:3.5-alpine kong config parse /kong.yml
   ```

5. **Test Admin API**
   ```bash
   curl http://localhost:8001/services
   curl http://localhost:8001/routes
   curl http://localhost:8001/consumers
   ```

6. **Test backend directly**
   ```bash
   curl -I https://mzn.kurmi-lab.com
   ```

7. **Nuclear option: Clean restart**
   ```bash
   docker-compose down -v
   rm -rf logs/*
   docker-compose up -d
   ```

---

## Getting Help

- Kong Docs: https://docs.konghq.com/gateway/latest/
- Kong Community: https://discuss.konghq.com/
- Check GitHub Issues: https://github.com/Kong/kong/issues

---

**Last Updated**: 2025-01-XX
