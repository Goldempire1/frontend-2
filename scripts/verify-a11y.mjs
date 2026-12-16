#!/usr/bin/env node
// Boots the production build and runs axe-core against real rendered pages
// (#1065) — component-level jest-axe covers isolated fragments, but WCAG
// violations that only appear in a composed page (landmark structure, heading
// order, form labelling across sections) need the built HTML.
//
// Usage: npm run build && node scripts/verify-a11y.mjs

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { JSDOM } = require("jsdom");
const axe = require("axe-core");

const PORT = 4174;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const PROJECT_ROOT = fileURLToPath(new URL("..", import.meta.url));
const NEXT_BIN = fileURLToPath(new URL("node_modules/.bin/next", `file://${PROJECT_ROOT}`));

// Representative spread: static landing, filterable list, auth entry, 404.
const ROUTES_TO_CHECK = ["/", "/issues", "/auth/callback", "/this-route-does-not-exist"];

function waitForServer(url, timeoutMs, server) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    let settled = false;
    const onExit = (code) => {
      if (settled) return;
      settled = true;
      reject(new Error(`Server process exited early (code ${code}) before it started responding`));
    };
    server.once("exit", onExit);

    const attempt = async () => {
      if (settled) return;
      try {
        await fetch(url);
        settled = true;
        server.off("exit", onExit);
        resolve();
      } catch {
        if (settled) return;
        if (Date.now() > deadline) {
          settled = true;
          server.off("exit", onExit);
          reject(new Error(`Server did not start within ${timeoutMs}ms`));
          return;
        }
        setTimeout(attempt, 200);
      }
    };
    attempt();
  });
}

function killServerGroup(server) {
  if (server.exitCode !== null || server.signalCode !== null) return;
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch {
    server.kill("SIGTERM");
  }
}

async function auditRoute(route) {
  const response = await fetch(`${BASE_URL}${route}`);
  const html = await response.text();
  const dom = new JSDOM(html, { url: `${BASE_URL}${route}` });
  const { window } = dom;

  // axe-core's bundle expects a browser-like global scope; evaluate it
  // inside the JSDOM window so it walks that document, not Node's.
  const script = window.document.createElement("script");
  script.textContent = axe.source;
  window.document.head.appendChild(script);

  const results = await window.axe.run(window.document, {
    // Colour-contrast needs a real paint engine; jsdom cannot compute it.
    rules: { "color-contrast": { enabled: false } },
  });

  return results.violations.map((v) => ({
    route,
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
  }));
}

async function main() {
  const server = spawn(NEXT_BIN, ["start", "-p", String(PORT)], {
    cwd: PROJECT_ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    detached: process.platform !== "win32",
  });

  let serverOutput = "";
  server.stdout.on("data", (chunk) => (serverOutput += chunk.toString()));
  server.stderr.on("data", (chunk) => (serverOutput += chunk.toString()));

  const violations = [];

  try {
    await waitForServer(BASE_URL, 30_000, server);

    for (const route of ROUTES_TO_CHECK) {
      const routeViolations = await auditRoute(route);
      violations.push(...routeViolations);
    }
  } catch (err) {
    console.error(serverOutput);
    throw err;
  } finally {
    killServerGroup(server);
  }

  if (violations.length > 0) {
    console.error("Accessibility audit failed:\n");
    for (const v of violations) {
      console.error(`  - [${v.impact}] ${v.route}: ${v.help} (${v.id}, ${v.nodes} node(s))`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(`No axe-core violations on ${ROUTES_TO_CHECK.length} routes.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    process.exit(process.exitCode ?? 0);
  });
