# Kurmi API Tester - Web Interface

Beautiful web interface to test the Kurmi SOAP API through Kong Gateway.

## 🎯 Features

- **Modern UI** with Kong branding colors
- **Real-time testing** of Kurmi endpoints
- **Response formatting** for XML/JSON
- **Request history** with localStorage persistence
- **Live statistics** (total requests, success rate, avg response time)
- **Status monitoring** of Kong Gateway
- **Dark theme** optimized for readability

## 🚀 Access

**URL:** http://89.167.90.116:8080

## 📊 What It Displays

### Test Panel
- API Key input (pre-filled with default key)
- Endpoint URL
- Send Request button

### Response Panel
- HTTP status code with color coding
- Response time in milliseconds
- Formatted XML/JSON response
- Error messages if request fails

### Statistics
- Total requests sent
- Success rate percentage
- Average response time
- Last HTTP status code

### Request History
- Last 20 requests
- Timestamp, endpoint, status, response time
- Persistent across page reloads

## 🛠 Technical Details

**Stack:**
- Pure HTML/CSS/JavaScript (no frameworks)
- Served by Nginx Alpine
- Runs in Docker container

**Port:** 8080

**Persistence:** Uses localStorage for stats and history

**CORS:** Requests go directly to Kong Gateway (http://89.167.90.116:8000)

## 🎨 Design

**Colors:**
- Primary: #003459 (Kong dark blue)
- Secondary: #00C4B3 (Kong cyan)
- Accent: #1F4788 (Kong blue)

**Responsive:** Works on desktop, tablet, and mobile

## 📝 Files

- `index.html` - Main page structure
- `style.css` - Kong-themed styling (8KB)
- `app.js` - Request handling & stats (7KB)

## 🔧 Usage

1. Open http://89.167.90.116:8080 in browser
2. Verify API key is set (default: kurmi-presales-2025)
3. Click "Send Request"
4. View formatted response
5. Check stats and history

## 💡 Tips

- **Status Indicator:** Shows if Kong is online (green) or offline (red)
- **History:** Automatically saved to browser localStorage
- **Clear History:** Use the "Clear" button in the history section
- **Response Time:** Measures client → Kong → Backend round trip

## 🐛 Troubleshooting

**UI not loading?**
```bash
docker restart kurmi-tester
```

**CORS errors?**
Check that Kong is accessible at http://89.167.90.116:8000

**Empty response?**
Check Kong logs: `docker logs kong-gateway`

## 📦 Deployment

Automatically deployed via docker-compose:

```yaml
kurmi-tester:
  image: nginx:alpine
  volumes:
    - ./kurmi-tester:/usr/share/nginx/html:ro
  ports:
    - "8080:80"
```

## 🔄 Updates

To update the UI:

1. Edit HTML/CSS/JS files
2. Restart container: `docker restart kurmi-tester`
3. Hard refresh browser (Ctrl+Shift+R)

---

**Created:** 2026-03-22  
**Version:** 1.0  
**Status:** Production Ready
