# Recover a partial JSON response in n8n

A model can stop after a complete field and leave the object open. This workflow parses one response locally, sends only malformed text to the free SchemaFix sandbox, and checks the fields needed for the next step.

[Download the workflow JSON](https://github.com/cleargarmentai/coremeters-examples/releases/download/n8n-v1.0.0/schemafix.json) · [Try the browser demo](https://coremeters.com/n8n-json-repair?utm_source=github#demo)

[Troubleshoot truncated JSON in n8n](https://coremeters.com/n8n-json-repair?utm_source=github) · [Join the five-developer pilot](#free-developer-pilot)

## Run the example

1. Save the linked JSON file. In a blank n8n workflow, open the **…** menu and select **Import from File**. Use a recent n8n version with HTTP Request 4.3 and JavaScript Code nodes enabled.
2. Review the nodes and select **Execute workflow**. No API key, card, package install, webhook or schedule is required. Use your existing n8n environment. Your host may count executions.
3. Open **Accept fields**. The sample should return the following item.

```json
{"action":"accept","repaired":true,"fields":{"status":"ok"}}
```

Change **Sample input** and run again to compare the paths.

| Text in `raw` | `requireOrderId` | HTTP requests | Expected result |
|---|---|---|---|
| `{"status":"ok",` | false | Free key + repair | Accept status |
| `{"status":"ok",` | true | Free key + repair | Retry for missing orderId |
| `{"status":"ok"}` | true | None | Retry for missing orderId |
| `{"status":"ok","orderId":"A1"}` | true | None | Accept both fields |
| `{"status":"ok","orderId":42}` | true | None | Retry for invalid orderId |

## Troubleshoot an unexpected end of JSON input

**The HTTP Request node rejects the body before sending.** In the repair node, use a Raw body with content type `text/plain`. Pass the original text from **Parse locally**. JSON mode expects a complete object. Quoting the entire broken response can turn it into a valid string and hide the problem.

**The repair returned HTTP 200, but the workflow wants a retry.** Check **Validate required fields**. Try a numeric `orderId` and then a string containing only spaces. Both parse as JSON. Neither meets this example’s requirement for a nonblank string.

**The model stopped halfway through a value.** A parser cannot verify that a plausible-looking partial value is correct. Check the finish reason from your model provider when available. Verify critical fields against an authoritative source or request another generation before writing an order.

**The sandbox returned 429.** Stop and wait for the rate limit to reset. Re-run the workflow from the beginning to obtain a fresh trial key. Never paste a live key into the example.

## Adapt safely

Use one synthetic response per run. Malformed text leaves your instance over HTTPS to `schemafix.io`. Keep private data and credentials out of samples. The temporary key is visible in intermediate node output. The export requests no saved execution data. Check your instance settings and avoid sharing execution history or pinning key data.

Keep **Repair via SchemaFix** set to **Raw** with content type `text/plain`. With `application/json`, n8n 2.50.20 wrapped the truncated input in quotes, so the validator received a string and rejected the status. If you downloaded an earlier copy, update that field or import the latest file.

The HTTP steps request a ten-minute trial key, check its prefix, and send the raw string without wrapping it in another JSON object. The workflow checks both zero cost and zero usage units. HTTP errors stop the run. For a rate limit, wait a minute before trying again.

Edit **Validate required fields** to enforce your own schema before connecting downstream systems. A valid response can still be wrong. **Request a retry** only returns a decision. If you add a generation step, cap retries and keep irreversible actions downstream of validation.

## Offline checks

From the repository root, run `node --test n8n/workflow.test.mjs` with Node.js 20 or later. The tests exercise the exported code and routing with simulated HTTP responses. They make no network calls. See [n8n's import instructions](https://docs.n8n.io/workflows/export-import/) for the editor steps.

## Free developer pilot

We’re looking for five developers who maintain n8n or LLM workflows. To volunteer, [try the demo](https://coremeters.com/n8n-json-repair?utm_source=github#demo) and [reply with one required field](https://github.com/cleargarmentai/coremeters-examples/issues/1). No installation needed.

For a deeper test, try [ten synthetic inputs](pilot.json) from the repository root with Node.js 20 or later.

```sh
node --test n8n/workflow.test.mjs
```

The test runs the exported decision logic offline using recorded repair outputs. No account, payment card, API key or model is required. For each case, decide whether you would accept the result. Compare your answers with the printed decisions. Cases 1 and 2 use the same input with different requirements.

Retrying every parse failure and every invalid object gives eight retries. Repairing first and checking required fields gives six in these hand-picked examples. Your workflows may behave differently.

[Volunteer in the public pilot thread](https://github.com/cleargarmentai/coremeters-examples/issues/1) or [email CoreMeters privately](mailto:support@cleargarment.com?subject=CoreMeters%20n8n%20pilot). Optional feedback includes one decision you would change, a rough monthly count of malformed responses and what one retry costs. Please use invented examples and omit keys, logs, customer information and confidential details. Participation is voluntary and free. Production use is separate.
