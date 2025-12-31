#!/usr/bin/env bash
set -euo pipefail

API="http://localhost:8000/api"
ORIGIN="http://localhost:5173"

echo "Running preflight OPTIONS test..."
status=$(curl -s -o /dev/null -w "%{http_code}" -X OPTIONS "$API/todos" -H "Origin: $ORIGIN" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type")
if [ "$status" != "200" ] && [ "$status" != "204" ]; then
  echo "Preflight failed: status $status"
  exit 2
fi
echo "Preflight OK: $status"

echo "Creating todo..."
payload='{"title":"Automated test todo","description":"Created by test script","deadline":"2025-12-31T12:00:00"}'
resp=$(mktemp)
status=$(curl -s -w "%{http_code}" -o "$resp" -X POST "$API/todos" -H "Origin: $ORIGIN" -H "Content-Type: application/json" -d "$payload")
echo "POST status: $status"
if [ "$status" != "201" ]; then
  echo "Create failed, response:"
  cat "$resp"
  exit 3
fi

id=$(python - <<PY
import sys, json
try:
    d=json.load(open("$resp"))
    print(d.get("id",""))
except Exception as e:
    print("")
PY
)
if [ -z "$id" ]; then
  echo "No id in response"
  cat "$resp"
  exit 4
fi
echo "Created todo id: $id"

echo "Verifying todo exists via GET..."
listresp=$(mktemp)
status=$(curl -s -w "%{http_code}" -o "$listresp" "$API/todos")
if [ "$status" != "200" ]; then echo "GET /todos failed: $status"; exit 5; fi
if python - <<PY
import sys,json
l=json.load(open("$listresp"))
sys.exit(0 if any(t.get("id","")== "$id" for t in l) else 1)
PY
then
  echo "Verification succeeded"
  exit 0
else
  echo "Todo not found in list"
  cat "$listresp"
  exit 6
fi
