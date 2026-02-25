#!/bin/bash
# Kong Gateway Testing Script
# Run this to execute all test scenarios

set -e

echo "🧪 Kong Gateway Test Suite"
echo "=========================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Kong Status
echo -e "${YELLOW}Test 1: Checking Kong Status...${NC}"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8001/status)
if [ "$STATUS" -eq 200 ]; then
    echo -e "${GREEN}✓ Kong is running (HTTP $STATUS)${NC}"
else
    echo -e "${RED}✗ Kong is not responding (HTTP $STATUS)${NC}"
    exit 1
fi
echo ""
sleep 1

# Test 2: No API Key
echo -e "${YELLOW}Test 2: Request without API key (should fail)...${NC}"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/kurmi)
if [ "$STATUS" -eq 401 ]; then
    echo -e "${GREEN}✓ Correctly rejected (HTTP $STATUS)${NC}"
else
    echo -e "${RED}✗ Unexpected response (HTTP $STATUS)${NC}"
fi
echo ""
sleep 1

# Test 3: With Valid API Key
echo -e "${YELLOW}Test 3: Request with valid API key...${NC}"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025")
echo -e "${GREEN}Response: HTTP $STATUS${NC}"
echo ""
sleep 1

# Test 4: Rate Limiting
echo -e "${YELLOW}Test 4: Rate limiting (5 requests/min)...${NC}"
for i in {1..6}; do
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/kurmi -H "apikey: kurmi-presales-2025")
    if [ "$STATUS" -eq 429 ]; then
        echo -e "${GREEN}✓ Request $i: Rate limited (HTTP $STATUS)${NC}"
    else
        echo -e "  Request $i: HTTP $STATUS"
    fi
    sleep 0.5
done
echo ""

# Test 5: Logs
echo -e "${YELLOW}Test 5: Checking log file...${NC}"
if [ -f "logs/kong-requests.log" ]; then
    LINE_COUNT=$(wc -l < logs/kong-requests.log)
    echo -e "${GREEN}✓ Log file exists with $LINE_COUNT entries${NC}"
    echo ""
    echo "Last 3 log entries:"
    tail -n 3 logs/kong-requests.log | jq -r '"\(.request.method) \(.request.uri) -> \(.response.status)"' 2>/dev/null || tail -n 3 logs/kong-requests.log
else
    echo -e "${RED}✗ Log file not found${NC}"
fi
echo ""

echo -e "${GREEN}=========================="
echo "🎉 Test Suite Complete!"
echo -e "==========================${NC}"
