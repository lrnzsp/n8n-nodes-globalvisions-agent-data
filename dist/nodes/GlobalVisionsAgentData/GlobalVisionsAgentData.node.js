"use strict";

const OPERATIONS = [
  {
    name: "Audit Website AI Readiness (Free)",
    value: "agentReadiness",
    description: "Run a free 10-point llms.txt, robots.txt AI-bot, JSON-LD & agent-card.json audit",
    action: "Audit website AI readiness",
  },
  {
    name: "Polymarket Arbitrage Spreads",
    value: "polymarketArb",
    description: "Fetch live Polymarket YES+NO mispricing spreads (bps) & volume velocity",
    action: "Fetch Polymarket arbitrage spreads",
  },
  {
    name: "DeFiLlama Yield Pools",
    value: "defiYields",
    description: "Fetch risk-adjusted DeFi yield pools filtered by TVL and APY",
    action: "Fetch DeFiLlama yield pools",
  },
  {
    name: "EU TED Public Tenders",
    value: "euTenders",
    description: "Query live European Union TED v3 procurement tenders",
    action: "Fetch EU TED tenders",
  },
  {
    name: "US SEC EDGAR Filings",
    value: "secFilings",
    description: "Fetch live 8-K, Form 4, 10-K/Q and SC 13D SEC filings",
    action: "Fetch US SEC filings",
  },
  {
    name: "CVE / OSV Vulnerability Intel",
    value: "vulnIntel",
    description: "Query live CVE & OSV supply-chain advisories",
    action: "Fetch CVE/OSV advisories",
  },
  {
    name: "USGS Seismic Catastrophe Triggers",
    value: "catastropheTriggers",
    description: "Fetch geofenced USGS seismic triggers for parametric insurance & risk monitoring",
    action: "Fetch USGS seismic triggers",
  },
  {
    name: "ECB FX & 30d Momentum",
    value: "macroFx",
    description: "Fetch live European Central Bank FX rates with 30-day bps momentum",
    action: "Fetch ECB FX rates",
  },
];

const ENDPOINT_MAP = {
  polymarketArb: { paid: "/pods/prediction-arb/v1/opportunities", preview: "/pods/prediction-arb/v1/preview" },
  defiYields: { paid: "/pods/defi-intel/v1/yields", preview: "/pods/defi-intel/v1/preview" },
  euTenders: { paid: "/pods/eu-ted/v1/tenders", preview: "/pods/eu-ted/v1/preview" },
  secFilings: { paid: "/pods/sec-filings/v1/filings", preview: "/pods/sec-filings/v1/preview" },
  vulnIntel: { paid: "/pods/vuln-intel/v1/advisories", preview: "/pods/vuln-intel/v1/preview" },
  catastropheTriggers: { paid: "/pods/catastrophe-triggers/v1/earthquakes", preview: "/pods/catastrophe-triggers/v1/preview" },
  macroFx: { paid: "/pods/macro-fx/v1/fx", preview: "/pods/macro-fx/v1/preview" },
};

class GlobalVisionsAgentData {
  constructor() {
    this.description = {
      displayName: "Global Visions Agent Data",
      name: "globalVisionsAgentData",
      icon: "file:globalvisions.svg",
      group: ["transform"],
      version: 1,
      subtitle: '={{$parameter["operation"]}}',
      description:
        "Live Polymarket arbitrage, DeFi yields, EU TED tenders, SEC EDGAR, CVE/OSV, USGS triggers, ECB FX & AI Readiness audits.",
      defaults: {
        name: "Global Visions Agent Data",
      },
      inputs: ["main"],
      outputs: ["main"],
      credentials: [
        {
          name: "globalVisionsApi",
          required: false,
        },
      ],
      properties: [
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          options: OPERATIONS,
          default: "agentReadiness",
        },
        {
          displayName: "Target Website URL",
          name: "targetUrl",
          type: "string",
          default: "https://globalvisions.it",
          displayOptions: { show: { operation: ["agentReadiness"] } },
          description: "Public https:// URL to run a live 10-point AI Agent Readiness & llms.txt audit on",
        },
        {
          displayName: "Mode",
          name: "mode",
          type: "options",
          displayOptions: { hide: { operation: ["agentReadiness"] } },
          options: [
            { name: "Free Preview (No API Key)", value: "preview" },
            { name: "Full Live Feed (Requires API Key)", value: "paid" },
          ],
          default: "preview",
        },
        {
          displayName: "Limit",
          name: "limit",
          type: "number",
          default: 10,
          displayOptions: { hide: { operation: ["agentReadiness"] } },
          description: "Maximum number of records to return",
        },
      ],
    };
  }

  async execute() {
    const items = this.getInputData();
    const returnData = [];
    let creds = { apiKey: "", baseUrl: "https://aoe-gv-engine.fly.dev" };
    try {
      const loaded = await this.getCredentials("globalVisionsApi");
      if (loaded) {
        creds = {
          apiKey: String(loaded.apiKey || "").trim(),
          baseUrl: String(loaded.baseUrl || "https://aoe-gv-engine.fly.dev").replace(/\/+$/, ""),
        };
      }
    } catch (_) {
      // Credentials optional for free preview / AI readiness audit
    }

    for (let i = 0; i < items.length; i++) {
      const operation = this.getNodeParameter("operation", i);
      const headers = { Accept: "application/json" };
      if (creds.apiKey) headers["X-API-Key"] = creds.apiKey;

      let responseData;
      if (operation === "agentReadiness") {
        const targetUrl = String(this.getNodeParameter("targetUrl", i) || "").trim();
        const res = await fetch(`${creds.baseUrl}/tools/agent-readiness/v1/scan`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ url: targetUrl }),
        });
        responseData = await res.json();
        if (!res.ok) {
          throw new Error(`Global Visions AI Readiness error (${res.status}): ${JSON.stringify(responseData)}`);
        }
      } else {
        const ep = ENDPOINT_MAP[operation];
        if (!ep) throw new Error(`Unknown operation: ${operation}`);
        const mode = this.getNodeParameter("mode", i, "preview");
        const limit = Number(this.getNodeParameter("limit", i, 10)) || 10;
        const path = mode === "paid" && creds.apiKey ? ep.paid : ep.preview;
        const url = `${creds.baseUrl}${path}?limit=${encodeURIComponent(limit)}`;
        const res = await fetch(url, { method: "GET", headers });
        responseData = await res.json();
        if (!res.ok) {
          throw new Error(`Global Visions API error (${res.status}): ${JSON.stringify(responseData)}`);
        }
      }

      returnData.push({ json: responseData, pairedItem: { item: i } });
    }

    return [returnData];
  }
}

module.exports = { GlobalVisionsAgentData };
