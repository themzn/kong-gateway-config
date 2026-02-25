# 📊 Kong Gateway Monitoring - Mobile Access Guide

## 🌐 Access URLs (From Your Mobile)

### Grafana Dashboard (Main Interface)
```
http://89.167.90.116:3000
```
**Login:**
- Username: `admin`
- Password: `noaiwithoutapi`

**What you'll see:**
- Pre-configured Kong Gateway Dashboard (ID 7424)
- Real-time metrics and graphs
- Request rates, latencies, bandwidth
- Status codes, upstream health

---

### Prometheus (Metrics Database)
```
http://89.167.90.116:9090
```
**Features:**
- Raw metrics browser
- Query interface (PromQL)
- Target status (shows Kong scraping status)
- Alerts configuration

---

### Kong Metrics Endpoint (Raw Data)
```
http://89.167.90.116:8001/metrics
```
Raw Prometheus-format metrics from Kong.

---

## 🧪 Verification Commands

### 1. Check Prometheus is Scraping Kong
Open in browser:
```
http://89.167.90.116:9090/targets
```
You should see:
- **Job: kong** - Status: UP
- **Job: prometheus** - Status: UP

### 2. Test a Metric Query
Open in browser:
```
http://89.167.90.116:9090/graph?g0.expr=kong_datastore_reachable
```
Should show value of **1** (Kong database is reachable).

### 3. Check Kong Request Count
```
http://89.167.90.116:9090/graph?g0.expr=kong_http_requests_total
```
Shows total HTTP requests handled by Kong.

---

## 📱 Mobile Testing Steps

### Step 1: Login to Grafana
1. Open: `http://89.167.90.116:3000`
2. Login: admin / noaiwithoutapi
3. Click "Home" (top-left)
4. Navigate to: **Kong Gateway** folder
5. Open: **Kong Official** dashboard

### Step 2: Generate Traffic
Send some requests to Kong to generate metrics:
```
# Without API key (should fail)
http://89.167.90.116:8000/kurmi

# With API key (should work)
http://89.167.90.116:8000/kurmi?apikey=kurmi-presales-2025
```

Refresh every few requests to see metrics update in Grafana.

### Step 3: Check Metrics in Grafana
Look for:
- **Total Requests** graph
- **Requests per Second** (RPS)
- **Response Codes** (401 for no key, 404/200 for valid key)
- **Latency** graphs
- **Bandwidth** usage

---

## 📊 Key Metrics to Watch

| Metric | Description | Where to Find |
|--------|-------------|---------------|
| **kong_http_requests_total** | Total HTTP requests | Grafana: Request Rate panel |
| **kong_bandwidth_bytes** | Data transferred | Grafana: Bandwidth panel |
| **kong_latency_ms** | Request latency | Grafana: Latency panel |
| **kong_datastore_reachable** | DB health (should be 1) | Prometheus queries |
| **kong_upstream_target_health** | Backend health | Grafana: Upstream panel |

---

## 🎯 Sample Queries for Prometheus

### Total requests in last 5 minutes:
```
increase(kong_http_requests_total[5m])
```

### Requests per second:
```
rate(kong_http_requests_total[1m])
```

### 95th percentile latency:
```
histogram_quantile(0.95, kong_latency_ms_bucket)
```

### Requests by status code:
```
sum by (code) (kong_http_requests_total)
```

Paste these into: `http://89.167.90.116:9090/graph`

---

## 🔧 Troubleshooting

### Grafana shows "No data"
1. Wait 30 seconds for first scrape
2. Check Prometheus targets: `http://89.167.90.116:9090/targets`
3. Ensure "kong" target is UP
4. Send test requests to generate data

### Can't login to Grafana
- Username: `admin`
- Password: `noaiwithoutapi`
- Check container is running: `docker ps | grep grafana`

### Metrics not updating
1. Send requests to Kong to generate traffic
2. Check time range in Grafana (top-right, try "Last 5 minutes")
3. Refresh Prometheus: `http://89.167.90.116:9090/targets`

---

## 📈 Dashboard Panels Explained

### Kong Official Dashboard Includes:

1. **Summary Stats**
   - Total requests
   - Success rate
   - Error rate
   - Average latency

2. **Request Rate**
   - Requests per second over time
   - Broken down by route/service

3. **Status Codes**
   - 2xx (success)
   - 4xx (client errors - like no API key)
   - 5xx (server errors)

4. **Latency Graphs**
   - Request time
   - Upstream time
   - Kong processing time

5. **Bandwidth**
   - Ingress (client → Kong)
   - Egress (Kong → client)

6. **Upstream Health**
   - Backend service availability
   - Response times from Kurmi API

---

## 🚀 Quick Start

```bash
# 1. Open Grafana
Open: http://89.167.90.116:3000
Login: admin / noaiwithoutapi

# 2. Send test requests
Open: http://89.167.90.116:8000/kurmi?apikey=kurmi-presales-2025
(Refresh 5-10 times)

# 3. View metrics
Grafana → Kong Gateway folder → Kong Official dashboard
Set time range to "Last 5 minutes"
```

---

## 📝 Notes

- **Metrics Retention**: 15 days (configurable in prometheus.yml)
- **Scrape Interval**: Every 15 seconds
- **Data Location**: 
  - Prometheus: `./prometheus-data/`
  - Grafana: `./grafana-data/`
- **Auto-reload**: Metrics update automatically in dashboards

---

## 🔗 Resources

- Grafana Docs: https://grafana.com/docs/
- Prometheus Docs: https://prometheus.io/docs/
- Kong Metrics: https://docs.konghq.com/hub/kong-inc/prometheus/

---

**Server IP**: 89.167.90.116  
**Grafana Password**: noaiwithoutapi  
**Kong API Key**: kurmi-presales-2025

**Status**: ✅ All monitoring services are UP and collecting metrics!
