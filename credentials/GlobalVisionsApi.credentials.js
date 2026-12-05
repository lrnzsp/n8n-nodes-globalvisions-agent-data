"use strict";

class GlobalVisionsApi {
  constructor() {
    this.name = "globalVisionsApi";
    this.displayName = "Global Visions Agent Data API";
    this.documentationUrl = "https://globalvisions.it/agent-data/";
    this.properties = [
      {
        displayName: "API Key (Optional for Free Previews & AI Readiness Audits)",
        name: "apiKey",
        type: "string",
        typeOptions: { password: true },
        default: "",
        description:
          "Get an instant All-Access API key starting at €0.99 (15 calls) or €9 (250 calls) at https://globalvisions.it/agent-data/",
      },
      {
        displayName: "Base URL",
        name: "baseUrl",
        type: "string",
        default: "https://aoe-gv-engine.fly.dev",
      },
    ];
    this.authenticate = {
      type: "generic",
      properties: {
        headers: {
          "X-API-Key": "={{$credentials.apiKey}}",
        },
      },
    };
  }
}

module.exports = { GlobalVisionsApi };
