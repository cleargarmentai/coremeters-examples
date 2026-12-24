# Repair truncated LLM JSON with Python, Node.js or n8n

When a model stops streaming after a comma, a JSON parser rejects the whole response. These examples send the partial text to SchemaFix and check that the repaired object still contains the expected status.

| Input | Repaired result |
|---|---|
| `{"status":"ok",` | `{"status":"ok"}` |

[Run this example in the CoreMeters sandbox](https://coremeters.com/schemafix?utm_source=github#sandbox). The sandbox is free and requires no card.

## Try Postman

[Open the public collection in Postman](https://www.postman.com/science-participant-56043428-1901403/coremeters-schemafix-json-repair-for-n8n-and-llms/collection/ywe9gku/coremeters-repair-truncated-llm-json-with-schemafix) or [download the collection](https://raw.githubusercontent.com/cleargarmentai/coremeters-examples/main/CoreMeters.postman_collection.json) or [inspect the JSON](CoreMeters.postman_collection.json). For a downloaded copy, select **Import** and choose the JSON file. Use **Run collection** with both requests in order, one iteration, no environment and response saving off. Use a desktop agent if needed.

The first request obtains a ten-minute trial key. The second sends only the synthetic raw text to SchemaFix and checks for the repaired object, zero cost and zero billable units. The key stays in run scope. Running the second request by itself skips it. Keep the first response and logs private. For a 429, wait for the limit to reset. Production calls are metered separately.

[Fix truncated JSON in n8n](https://coremeters.com/n8n-json-repair?utm_source=github) · [Join the free pilot for five workflow developers](https://github.com/cleargarmentai/coremeters-examples/issues/1)

## Try the decision offline

[Download the interactive demo](https://github.com/cleargarmentai/coremeters-examples/releases/download/n8n-v1.0.0/retry-demo.html) or [inspect its source](retry-demo.html). Open the file in a browser and change **Status dashboard** to **Order lookup**. Then compare a missing order ID, a numeric ID and a complete order. The demo uses a recorded repair and makes no network calls.

## Use n8n

[Import the SchemaFix workflow](n8n/README.md) to compare two decisions on the same response. Accept the completed status field or request another generation when an order ID is required. The workflow checks valid JSON locally and only sends malformed text to the sandbox.

## Run Python or Node.js

Clone the repository or [download the ZIP](https://github.com/cleargarmentai/coremeters-examples/archive/refs/heads/main.zip) and open the extracted folder. You only need one of the two runtimes. Both examples use the standard library and work without a paid key.

```sh
git clone https://github.com/cleargarmentai/coremeters-examples.git
cd coremeters-examples
```

Run either command below.

**Python 3.9 or newer**

```sh
python3 repair.py
# Expected output   {'status': 'ok'}
```

**Node.js 20 or newer**

```sh
node repair.mjs
# Expected output   { status: 'ok' }
```

Each script requests a ten-minute sandbox key, submits one sample to `https://schemafix.io/` and checks the returned value. It prints only the result. The sandbox allows five requests per minute. If you hit that limit, wait a minute before retrying.

## Decide when to retry

1. Parse the original response locally first. Send only malformed text that you have permission to share.
2. Validate the repaired result against the fields and types your application requires.
3. If a field is missing, retry generation. JSON repair cannot infer text that never arrived.

For example, the repaired object above works for a status check. A workflow that also requires an order ID should request a new output.

## Going to production

[Review usage pricing and get a production key](https://coremeters.com/schemafix?utm_source=github#pricing). Keep the key on your server in a secret manager. Production traffic is metered. In one month, 10,000 standard calls cost $1 and 100,000 cost $5.50. Both scripts here use sandbox keys only.

If you need help, contact [Clear Garment Group](mailto:support@cleargarment.com?subject=SchemaFix%20example). Include the language, HTTP status and a minimal synthetic example. Keep real payloads, API keys, payment details and checkout links private.
