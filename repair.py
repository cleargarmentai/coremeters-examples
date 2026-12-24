# Save as repair.py and run with python3 repair.py (Python 3.9+).
import json
from http.client import HTTPSConnection

def post(path, body=b"", headers=None):
    client = HTTPSConnection("schemafix.io", timeout=15)
    try:
        client.request("POST", path, body=body, headers=headers or {})
        response = client.getresponse()
        if response.status != 200 and response.status != 201:
            raise RuntimeError(f"SchemaFix HTTP {response.status}")
        return json.load(response)
    finally:
        client.close()

key = post("/sandbox/keys")["api_key"]
if not key.startswith("trial1."):
    raise RuntimeError("Missing trial key")
result = post("/", b'{"status":"ok",', {
    "Authorization": "Bearer " + key, "Content-Type": "application/json"
})
if result.get("status") != "ok":
    raise RuntimeError("Unexpected response")
print(result)
