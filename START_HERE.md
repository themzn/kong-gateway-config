# 👋 START HERE - Kong Gateway Quick Start

**Welcome!** This is your complete Kong Gateway OSS setup for the Kurmi API.

---

## 🚀 Get Started in 3 Steps

### 1️⃣ Start Kong
```bash
cd kong-gateway-project
make start
```
*Wait ~5 seconds for Kong to be ready*

### 2️⃣ Run Tests
```bash
make test
```
*Runs all validation tests automatically*

### 3️⃣ Check Logs
```bash
tail -f logs/kong-requests.log
```
*View request logs in real-time*

---

## 📚 Documentation Guide

**New to Kong?** Read in this order:

1. **PROJECT_SUMMARY.md** ← Overview (what/why/how)
2. **README.md** ← Complete guide (everything)
3. **QUICK_REFERENCE.md** ← Cheat sheet (keep open)
4. **CURL_COMMANDS.txt** ← Copy-paste tests
5. **TROUBLESHOOTING.md** ← When things go wrong

---

## 🧪 Quick Test Commands

```bash
# Check Kong status
curl http://localhost:8001/status

# Test WITHOUT API key (should fail with 401)
curl -i http://localhost:8000/kurmi

# Test WITH API key (should succeed)
curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"

# Test rate limiting (6 requests → last one gets 429)
for i in {1..6}; do curl -i http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025"; done
```

---

## 🔑 Important Info

**Your API Key**: `kurmi-presales-2025`  
**Consumer Name**: mohammed  
**Rate Limit**: 5 requests/minute  
**Backend URL**: https://mzn.kurmi-lab.com  
**Route**: http://localhost:8000/kurmi

---

## 🛠 Useful Commands

```bash
make start       # Start Kong
make stop        # Stop Kong
make restart     # Restart Kong
make test        # Run all tests
make status      # Check Kong health
make logs        # View container logs
make validate    # Check kong.yml syntax
make clean       # Clean everything
```

---

## 🎯 What This Does

Kong Gateway sits between your clients and the Kurmi API:

```
Client → Kong (localhost:8000) → Kurmi API (mzn.kurmi-lab.com)
         ↓
         - Checks API key ✓
         - Rate limits (5/min) ✓
         - Logs requests ✓
```

---

## 🐛 Something Wrong?

1. Check **TROUBLESHOOTING.md**
2. Run `make logs` to see errors
3. Run `make validate` to check configuration
4. Try `make clean && make start` for fresh start

---

## 📦 Project Structure

```
kong-gateway-project/
├── START_HERE.md          ← You are here!
├── PROJECT_SUMMARY.md     ← Overview & architecture
├── README.md              ← Complete documentation
├── QUICK_REFERENCE.md     ← One-page cheat sheet
├── TROUBLESHOOTING.md     ← Debug guide
├── CURL_COMMANDS.txt      ← Copy-paste test commands
│
├── docker-compose.yml     ← Container orchestration
├── kong.yml               ← API gateway configuration
├── Makefile               ← Convenience commands
├── test-all.sh            ← Automated test script
└── logs/                  ← Request logs directory
```

---

## ✅ Checklist

- [ ] Run `make start`
- [ ] Wait for Kong to be ready (~5s)
- [ ] Run `make test`
- [ ] Verify all tests pass ✓
- [ ] Check logs: `tail -f logs/kong-requests.log`
- [ ] Test manually with curl commands
- [ ] Try your real Kurmi API requests

---

## 🎓 Learn More

- **Kong Docs**: https://docs.konghq.com/gateway/latest/
- **DB-less Mode**: https://docs.konghq.com/gateway/latest/production/deployment-topologies/db-less-and-declarative-config/
- **Plugins**: https://docs.konghq.com/hub/

---

**Need Help?** Check TROUBLESHOOTING.md or README.md

**Ready?** → `make start` 🚀
