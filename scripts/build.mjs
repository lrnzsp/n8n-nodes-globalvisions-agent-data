import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "credentials"), { recursive: true });
fs.mkdirSync(path.join(dist, "nodes", "GlobalVisionsAgentData"), { recursive: true });

fs.copyFileSync(
  path.join(root, "credentials", "GlobalVisionsApi.credentials.js"),
  path.join(dist, "credentials", "GlobalVisionsApi.credentials.js")
);
fs.copyFileSync(
  path.join(root, "nodes", "GlobalVisionsAgentData", "GlobalVisionsAgentData.node.js"),
  path.join(dist, "nodes", "GlobalVisionsAgentData", "GlobalVisionsAgentData.node.js")
);
fs.copyFileSync(
  path.join(root, "nodes", "GlobalVisionsAgentData", "globalvisions.svg"),
  path.join(dist, "nodes", "GlobalVisionsAgentData", "globalvisions.svg")
);
fs.writeFileSync(
  path.join(dist, "index.js"),
  '"use strict";\nmodule.exports = {\n  ...require("./credentials/GlobalVisionsApi.credentials.js"),\n  ...require("./nodes/GlobalVisionsAgentData/GlobalVisionsAgentData.node.js"),\n};\n'
);
console.log("Built dist/ successfully.");
