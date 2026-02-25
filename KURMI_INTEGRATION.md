# Kurmi API Integration via Kong Gateway

## ✅ Status: WORKING

Kong Gateway successfully proxies requests to Kurmi SOAP API with automatic credential injection and authentication.

---

## 🎯 Endpoint

### Public Access
```
http://89.167.90.116:8000/kurmi/version?apikey=kurmi-presales-2025
```

### Local Access
```
http://localhost:8000/kurmi/version -H "apikey: kurmi-presales-2025"
```

---

## 🔧 How It Works

### 1. Client Request
```bash
# Simple GET request with API key
curl http://89.167.90.116:8000/kurmi/version?apikey=kurmi-presales-2025
```

### 2. Kong Transformation
Kong automatically:
- ✅ Validates API key (key-auth plugin)
- ✅ Enforces rate limit (5 req/min per consumer)
- ✅ Transforms GET → POST
- ✅ Injects SOAP XML body with Kurmi credentials
- ✅ Adds SOAP headers (Content-Type, SOAPAction)
- ✅ Logs request/response

### 3. Backend Request (Automatic)
```http
POST https://mzn.kurmi-lab.com:443/Kurmi/APIService HTTP/1.1
Content-Type: text/xml; charset=utf-8
SOAPAction: GET_KURMI_VERSION

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="http://www.nates.fr/API/1.0">
  <soapenv:Header/>
  <soapenv:Body>
    <ns:GET_KURMI_VERSION_QUERY_TYPE>
      <auth>
        <login>clawclaw</login>
        <password>noaiwithoutapi</password>
      </auth>
    </ns:GET_KURMI_VERSION_QUERY_TYPE>
  </soapenv:Body>
</soapenv:Envelope>
```

### 4. Kurmi Response
```xml
<?xml version='1.0' encoding='UTF-8'?>
<S:Envelope xmlns:S="http://schemas.xmlsoap.org/soap/envelope/">
  <S:Body>
    <ns2:GET_KURMI_VERSION_RESULT_TYPE xmlns:ns2="http://www.nates.fr/API/1.0">
      <status>SUCCESS</status>
      <kurmiVersion>8.1.0.01</kurmiVersion>
    </ns2:GET_KURMI_VERSION_RESULT_TYPE>
  </S:Body>
</S:Envelope>
```

---

## 🔐 Security

### Client-side (Kong API Key)
- **Consumer:** mohammed
- **API Key:** kurmi-presales-2025
- **Method:** Header or query parameter

### Backend (Kurmi Credentials)
- **Username:** clawclaw
- **Password:** noaiwithoutapi
- **Injection:** Automatic by Kong pre-function plugin

**Note:** Client never sees or needs Kurmi credentials. Kong handles authentication translation.

---

## 📊 Monitoring

All requests are monitored in:
- **Prometheus:** http://89.167.90.116:9090
- **Grafana:** http://89.167.90.116:3000
- **Logs:** `/root/.openclaw/workspace/kong-gateway-project/logs/kong-requests.log`

### Metrics Tracked
- Total requests to `/kurmi/version`
- Success rate (HTTP 200)
- Latency (Kong + Upstream)
- Rate limit hits (HTTP 429)
- Authentication failures (HTTP 401)

---

## 🧪 Testing

### Test 1: Valid Request
```bash
curl http://89.167.90.116:8000/kurmi/version?apikey=kurmi-presales-2025
```
**Expected:** HTTP 200 with Kurmi version XML

### Test 2: No API Key
```bash
curl http://89.167.90.116:8000/kurmi/version
```
**Expected:** HTTP 401 Unauthorized

### Test 3: Rate Limiting
```bash
# Send 6 requests quickly
for i in {1..6}; do curl http://89.167.90.116:8000/kurmi/version?apikey=kurmi-presales-2025; done
```
**Expected:** First 5 succeed (200), 6th fails (429)

---

## 🔧 Technical Details

### Kong Configuration

**Service:**
- Name: `kurmi-api`
- URL: `https://mzn.kurmi-lab.com:443/Kurmi/APIService`
- Protocol: HTTPS
- Timeout: 60s

**Route:**
- Name: `kurmi-version-route`
- Path: `/kurmi/version`
- Methods: GET, POST
- Strip path: true

**Plugins:**
1. **key-auth** - Client authentication
2. **rate-limiting** - 5 requests/minute per consumer
3. **file-log** - Request/response logging
4. **pre-function** - SOAP transformation (Lua script)

### Pre-Function Lua Script
```lua
local soap_body = [[<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="http://www.nates.fr/API/1.0">
  <soapenv:Header/>
  <soapenv:Body>
    <ns:GET_KURMI_VERSION_QUERY_TYPE>
      <auth>
        <login>clawclaw</login>
        <password>noaiwithoutapi</password>
      </auth>
    </ns:GET_KURMI_VERSION_QUERY_TYPE>
  </soapenv:Body>
</soapenv:Envelope>]]

kong.service.request.set_method("POST")
kong.service.request.set_raw_body(soap_body)
kong.service.request.set_header("Content-Type", "text/xml; charset=utf-8")
kong.service.request.set_header("Content-Length", tostring(#soap_body))
kong.service.request.set_header("SOAPAction", "GET_KURMI_VERSION")
```

---

## 📁 Configuration Files

**Active Config:** `/root/.openclaw/workspace/kong-gateway-project/kong.yml`

**Backup:** `/root/kong/kong-kurmi-version-working.yml`

---

## 🚀 Next Steps / Extensions

### Potential Additional Endpoints

Following the same pattern, Kong can proxy other Kurmi SOAP operations:

1. **Get Customer Info**
2. **Create Order**
3. **Update Profile**
4. **Query Status**

Each endpoint would:
- Use same API key authentication
- Inject Kurmi credentials automatically
- Transform REST/simple GET → SOAP POST
- Return XML response

### Example Extension
```yaml
routes:
  - name: kurmi-customer-route
    paths:
      - /kurmi/customer/:customerId
    methods: [GET]
    
    plugins:
      - name: pre-function
        config:
          access:
            - |
              local customer_id = kong.request.get_path_with_query():match("/kurmi/customer/(%d+)")
              local soap_body = string.format([[
                <soapenv:Envelope ...>
                  <ns:GET_CUSTOMER>
                    <auth>...</auth>
                    <customerId>%s</customerId>
                  </ns:GET_CUSTOMER>
                </soapenv:Envelope>
              ]], customer_id)
              kong.service.request.set_raw_body(soap_body)
              ...
```

---

## 🐛 Troubleshooting

### HTTP 415 (Unsupported Media Type)
- Check `Content-Type` header is `text/xml; charset=utf-8`
- Verify SOAP body is valid XML
- Ensure method is POST

### HTTP 401 (Unauthorized)
- Missing or invalid API key
- Check: `apikey: kurmi-presales-2025`

### HTTP 404 (Not Found)
- Wrong path (should be `/kurmi/version`)
- Check Kong route configuration

### HTTP 500 (Internal Server Error)
- Check Kong logs: `docker logs kong-gateway`
- Verify Lua script syntax in pre-function
- Check Kurmi backend availability

---

**Date:** 2026-02-25  
**Status:** ✅ Production Ready  
**Kurmi Version:** 8.1.0.01 (verified)
