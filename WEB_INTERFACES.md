# Web Interfaces - Kong Gateway

Two web interfaces are included for easier interaction with Kong Gateway.

---

## 🧪 Kurmi API Tester

**URL:** http://89.167.90.116:8080

### Purpose
Beautiful web interface to test the Kurmi SOAP API endpoint without using curl or terminal.

### Features
- ✨ **Modern UI** with Kong branding colors
- 🚀 **One-click testing** with pre-filled API key
- 📊 **Real-time statistics** (success rate, avg response time)
- 📜 **Request history** (last 20 requests, persisted in browser)
- ⚡ **Live status** indicator for Kong Gateway
- 🎨 **Dark theme** optimized for readability
- 📱 **Responsive design** (mobile-friendly)

### How to Use
1. Open http://89.167.90.116:8080 in your browser
2. API key is pre-filled: `kurmi-presales-2025`
3. Click **"Send Request"** button
4. View formatted XML response
5. Check statistics and history panels

### What You'll See
- **Response Panel:** HTTP status, response time, formatted XML
- **Stats Cards:** Total requests, success rate, avg time, last status
- **History:** Chronological list of all test requests
- **Status Indicator:** Green = Kong online, Red = offline

### Technical Details
- **Stack:** Pure HTML/CSS/JavaScript (no dependencies)
- **Port:** 8080
- **Container:** Nginx Alpine
- **Persistence:** localStorage for stats and history
- **File size:** ~21KB total (HTML+CSS+JS)

### Files
```
kurmi-tester/
├── index.html    # Main page structure
├── style.css     # Kong-themed styling
├── app.js        # Request handling & stats
└── README.md     # Detailed documentation
```

### Color Palette
- Primary: `#003459` (Kong dark blue)
- Secondary: `#00C4B3` (Kong cyan)
- Accent: `#1F4788` (Kong blue)
- Background: `#0a1628` (dark gradient)

---

## 🎛️ Konga - Kong Admin UI

**URL:** http://89.167.90.116:1337

### Purpose
Full-featured administration interface for Kong Gateway. Learn Kong's architecture and manage configuration visually.

### Features
- 📋 **Visual Dashboard** of all Kong entities
- 🔧 **Manage Services** - View and edit service configurations
- 🛣️ **Manage Routes** - Configure routing rules
- 👥 **Manage Consumers** - API key management
- 🔌 **Manage Plugins** - Enable/disable/configure plugins
- 📸 **Snapshots** - Backup and restore configurations
- 👤 **Multi-user** support (disabled in our setup for simplicity)

### First Time Setup
1. Open http://89.167.90.116:1337
2. Click **"Create a connection"**
3. Enter connection details:
   - **Name:** Kong Gateway
   - **Kong Admin URL:** `http://kong-gateway:8001`
4. Click **"Create Connection"**
5. You're ready to explore!

### What to Explore

#### 1. Services Tab
- See the `kurmi-api` service
- View backend URL: `https://mzn.kurmi-lab.com:443/Kurmi/APIService`
- Check timeouts, retries, protocol

#### 2. Routes Tab
- See the `kurmi-version-route`
- Path: `/kurmi/version`
- Methods: GET, POST
- Strip path: enabled

#### 3. Consumers Tab
- See consumer `mohammed`
- View API key credentials
- Check custom ID and created date

#### 4. Plugins Tab
- **key-auth** - Authentication
- **rate-limiting** - 5 requests/minute
- **file-log** - Request logging
- **pre-function** - SOAP transformation
- **prometheus** (global) - Metrics

#### 5. Upstreams & Targets
- Empty (we use direct service URLs)
- Learn about load balancing capabilities

### Learning Resources

**Use Konga to:**
- Understand Kong's data model (services → routes → plugins)
- See how declarative config (kong.yml) maps to Kong entities
- Experiment with plugin configurations (read-only in DB-less mode)
- View health checks and monitoring data
- Export/import configurations

**Limitations in DB-less mode:**
- ⚠️ Configuration is **read-only** from Konga
- ⚠️ Changes must be made in `kong.yml` and Kong restarted
- ⚠️ Snapshots cannot restore config (use git instead)
- ✅ Viewing, exploring, and learning works perfectly

### Technical Details
- **Image:** `pantsel/konga:latest`
- **Port:** 1337
- **Authentication:** Disabled (NO_AUTH=true)
- **Environment:** Production mode
- **Database:** Not required (connects to Kong Admin API)

### Tips
- **Connection Lost?** Check that Kong is running: `docker ps | grep kong`
- **Empty Dashboard?** Verify Kong Admin URL is correct
- **Learn Mode:** Use Konga to understand Kong concepts before editing kong.yml
- **Documentation:** Click the (?) icons in Konga for built-in help

---

## 📊 Comparison

| Feature | Kurmi Tester | Konga |
|---------|-------------|-------|
| **Purpose** | Test Kurmi API | Manage Kong Gateway |
| **Target Users** | API consumers | Kong administrators |
| **Complexity** | Simple, single-purpose | Advanced, full-featured |
| **Best For** | Quick API testing | Learning Kong, viewing config |
| **Mobile-Friendly** | ✅ Yes | ⚠️ Limited |
| **Persistence** | Browser localStorage | None needed |
| **Authentication** | Uses Kong's API key | No login required |
| **Can Edit Config?** | No | No (DB-less mode) |

---

## 🚀 Quick Start Both Interfaces

```bash
# 1. Verify all containers are running
docker ps | grep -E "kurmi-tester|konga"

# 2. Test Kurmi API Tester
curl http://89.167.90.116:8080

# 3. Test Konga
curl http://89.167.90.116:1337

# 4. Open in browser
# Kurmi Tester: http://89.167.90.116:8080
# Konga: http://89.167.90.116:1337
```

---

## 🐛 Troubleshooting

### Kurmi Tester Not Loading
```bash
docker logs kurmi-tester
docker restart kurmi-tester
```

### Konga Connection Failed
```bash
# Check Kong is accessible from Konga container
docker exec konga curl -I http://kong-gateway:8001/status

# Restart Konga
docker restart konga
```

### Can't Access Externally
```bash
# Check firewall allows ports 8080 and 1337
sudo ufw status
sudo ufw allow 8080
sudo ufw allow 1337
```

---

## 📚 Resources

**Kurmi Tester:**
- Full README: `kurmi-tester/README.md`
- Source: `kurmi-tester/*.{html,css,js}`

**Konga:**
- Official Docs: https://github.com/pantsel/konga
- Kong Docs: https://docs.konghq.com/

---

**Created:** 2026-03-22  
**Status:** Production Ready  
**Ports:** 8080 (Kurmi Tester), 1337 (Konga)
