// Save as repair.mjs and run with node repair.mjs (Node 20+).
// Only the free sandbox is used. Keep the short-lived key private.
async function post(path, options = {}) {
  const response = await fetch("https://schemafix.io" + path, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(15000), ...options
  });
  if (!response.ok) throw new Error("SchemaFix HTTP " + response.status);
  return response.json();
}
const { api_key } = await post("/sandbox/keys");
if (!api_key?.startsWith("trial1.")) throw new Error("Missing trial key");
const result = await post("/", {
  headers: { Authorization: "Bearer " + api_key, "Content-Type": "application/json" },
  body: '{"status":"ok",'
});
if (result?.status !== "ok") throw new Error("Unexpected response");
console.log(result);
