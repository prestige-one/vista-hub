// Loopback only, never send QA leads to the live webhook.
import { createServer } from "node:http";
let last = {};
createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.method === "GET") return res.end(JSON.stringify(last));
  if (req.headers.authorization !== "Bearer test-only") {
    res.writeHead(403).end();
    return;
  }
  let text = "";
  for await (const chunk of req) text += chunk;
  last = JSON.parse(text);
  if (last.email === "failure@example.test") res.writeHead(502);
  res.end('{"success":true}');
}).listen(3377, "127.0.0.1");
