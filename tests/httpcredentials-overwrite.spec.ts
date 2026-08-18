import http from "node:http";
import type { AddressInfo } from "node:net";
import { test, expect } from "@playwright/test";

test("WebKit's httpCredentials overwrite a request's own Authorization header", async ({
  browser,
}) => {
  // Minimal server: "/" requires Basic Auth, "/api" echoes back whatever
  // Authorization header it actually received.
  const server = http.createServer((req, res) => {
    if (req.url === "/") {
      const expected = `Basic ${Buffer.from("user:pass").toString("base64")}`;
      if (req.headers.authorization !== expected) {
        res.writeHead(401, { "WWW-Authenticate": 'Basic realm="test"' });
        res.end();
        return;
      }
      res.writeHead(200, { "content-type": "text/html" });
      res.end("<html></html>");
      return;
    }
    if (req.url === "/api") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          authorizationHeaderReceived: req.headers.authorization ?? null,
        }),
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;

  const context = await browser.newContext({
    httpCredentials: { username: "user", password: "pass" },
  });
  const page = await context.newPage();
  await page.goto(`http://localhost:${port}/`);

  const result = await page.evaluate(async () => {
    const res = await fetch("/api", {
      headers: { Authorization: "Bearer my-own-app-token" },
    });
    return res.json();
  });

  expect(result.authorizationHeaderReceived).toBe("Bearer my-own-app-token");

  await context.close();
  server.close();
});
