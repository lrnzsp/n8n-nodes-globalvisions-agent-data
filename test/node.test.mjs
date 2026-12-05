import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { GlobalVisionsAgentData } = require("../dist/nodes/GlobalVisionsAgentData/GlobalVisionsAgentData.node.js");
const { GlobalVisionsApi } = require("../dist/credentials/GlobalVisionsApi.credentials.js");

const cred = new GlobalVisionsApi();
assert.equal(cred.name, "globalVisionsApi");

const node = new GlobalVisionsAgentData();
assert.equal(node.description.name, "globalVisionsAgentData");
assert.equal(node.description.properties[0].options.length, 8);

// Execute live test #1: Free AI Readiness audit
const mockCtxAudit = {
  getInputData: () => [{ json: {} }],
  getCredentials: async () => ({ apiKey: "", baseUrl: "https://aoe-gv-engine.fly.dev" }),
  getNodeParameter: (name) => (name === "operation" ? "agentReadiness" : "https://globalvisions.it"),
};
const [auditOut] = await node.execute.call(mockCtxAudit);
assert.equal(auditOut.length, 1);
assert.ok(auditOut[0].json.score >= 40, `Expected score >= 40, got ${auditOut[0].json.score}`);

// Execute live test #2: Free Polymarket Arbitrage preview
const mockCtxPoly = {
  getInputData: () => [{ json: {} }],
  getCredentials: async () => ({ apiKey: "", baseUrl: "https://aoe-gv-engine.fly.dev" }),
  getNodeParameter: (name) => ({ operation: "polymarketArb", mode: "preview", limit: 3 }[name]),
};
const [polyOut] = await node.execute.call(mockCtxPoly);
assert.equal(polyOut.length, 1);
assert.ok(polyOut[0].json && typeof polyOut[0].json === "object");

console.log("ALL n8n NODE TESTS PASSED! Live audit score:", auditOut[0].json.score);
