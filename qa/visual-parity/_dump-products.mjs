import { softwareProducts } from "../../src/data/software.ts";
for (const p of softwareProducts) {
  console.log(p.code, "|", p.name, "|", p.status, "|", p.family, "|", p.platform.slice(0, 54), "|", (p.technologies||[]).join(", ").slice(0, 100), "| v:", p.version || "-");
}
