# Kong Gateway - Quick Deployment Guide

## 🚀 Deploy on Any Server

### Prerequisites

- Docker (v20+)
- Docker Compose (v2+)
- Linux server (tested on Debian 11)
- Ports 8000, 8001, 9090, 3000 available

### Quick Start (5 minutes)

```bash
# 1. Clone this repository
git clone https://github.com/themzn/kong-gateway-config.git
cd kong-gateway-config

# 2. Create required directories
mkdir -p logs prometheus-data grafana-data
chmod 777 prometheus-data grafana-data logs

# 3. Start all services
docker compose up -d

# 4. Wait for Kong to be ready (~10 seconds)
sleep 10

# 5. Verify deployment
curl http://localhost:8001/status
```

### Verify Everything Works

```bash
# Test Kong is up
curl http://localhost:8001/status

# Test Kurmi API (should return version)
curl http://localhost:8000/kurmi/version?apikey=kurmi-presales-2025

# Test Prometheus
curl http://localhost:9090/-/healthy

# Test Grafana
curl http://localhost:3000/api/health
```

### Access URLs

**After deployment, access:**

- **Kurmi API Tester:** http://YOUR_SERVER_IP:8080 (Web UI to test Kurmi API)
- **Konga:** http://YOUR_SERVER_IP:1337 (Kong administration UI)
- **Kong Proxy:** http://YOUR_SERVER_IP:8000
- **Kong Admin:** http://YOUR_SERVER_IP:8001
- **Prometheus:** http://YOUR_SERVER_IP:9090
- **Grafana:** http://YOUR_SERVER_IP:3000 (login: admin / noaiwithoutapi)

### Test Kurmi Integration

```bash
# Get Kurmi version
curl http://YOUR_SERVER_IP:8000/kurmi/version?apikey=kurmi-presales-2025

# Should return:
# <kurmiVersion>8.1.0.01</kurmiVersion>
```

### Management Commands

```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# Restart Kong only
docker compose restart kong

# View logs
docker compose logs -f

# Check status
docker compose ps
```

### Makefile Commands

```bash
make start      # Start all services
make stop       # Stop all services
make restart    # Restart all services
make logs       # Follow logs
make status     # Check Kong status
make test       # Run test suite
make clean      # Stop and remove everything
```

### What Gets Deployed

**5 Docker Containers:**
1. **kong-gateway** - API Gateway (ports 8000, 8001)
2. **prometheus** - Metrics storage (port 9090)
3. **grafana** - Dashboards (port 3000)
4. **konga** - Kong admin UI (port 1337)
5. **kurmi-tester** - Kurmi API web tester (port 8080)

**Features Enabled:**
- ✅ API key authentication
- ✅ Rate limiting (5 req/min per consumer)
- ✅ Request logging
- ✅ Prometheus metrics
- ✅ Grafana dashboards
- ✅ SOAP integration (Kurmi API)

### Configuration Files

- `kong.yml` - Kong declarative configuration
- `docker-compose.yml` - Container orchestration
- `prometheus.yml` - Metrics scraping config
- `grafana-provisioning/` - Auto-provisioned dashboards & datasources

### Customization

**Change Kurmi backend URL:**
Edit `kong.yml`, find `kurmi-api` service, update `url` field.

**Add new API key:**
Edit `kong.yml`, add consumer with credentials, restart Kong.

**Modify rate limits:**
Edit `kong.yml`, update `rate-limiting` plugin config, restart Kong.

### Troubleshooting

**Kong won't start?**
```bash
# Check logs
docker compose logs kong

# Validate configuration
docker run --rm -v $(pwd)/kong.yml:/kong.yml kong:latest kong config parse /kong.yml
```

**Port already in use?**
```bash
# Check what's using ports
sudo lsof -i :8000
sudo lsof -i :8001

# Edit docker-compose.yml to use different ports
```

**Grafana dashboards empty?**
Wait 30 seconds for first metrics scrape, then send test requests to generate data.

### Production Considerations

- [ ] Change Grafana password (default: noaiwithoutapi)
- [ ] Configure SSL/TLS termination
- [ ] Set up log rotation
- [ ] Configure firewall rules
- [ ] Set up backup for prometheus-data/
- [ ] Configure alerting in Grafana
- [ ] Use Kong with database for production (migrate from DB-less)

### Uninstall

```bash
# Stop and remove containers
docker compose down

# Remove data directories
rm -rf logs prometheus-data grafana-data

# Remove repository
cd .. && rm -rf kong-gateway-config
```

---

## 📚 Full Documentation

See included markdown files for complete documentation:

- `README.md` - Overview
- `START_HERE.md` - First-time setup guide
- `KURMI_INTEGRATION.md` - SOAP integration details
- `MONITORING_ACCESS.md` - Grafana/Prometheus guide
- `TROUBLESHOOTING.md` - Debug guide
- `QUICK_REFERENCE.md` - Cheat sheet

---

**Repository:** https://github.com/themzn/kong-gateway-config  
**Status:** Production-ready  
**Last Updated:** 2026-02-25
