import { writeFileSync } from "node:fs";
import { buildContrastReport } from "../src/theme/report";

writeFileSync("docs/contrast.md", buildContrastReport());
console.log("Wrote docs/contrast.md");
