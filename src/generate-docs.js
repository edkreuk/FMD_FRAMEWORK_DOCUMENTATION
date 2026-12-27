import { cp, mkdir, rm } from "node:fs/promises";

await rm("public-output", { recursive: true, force: true });
await mkdir("public-output", { recursive: true });
await cp("content/docs", "public-output/docs", { recursive: true });
await cp("content/static", "public-output/static", { recursive: true });
await cp("src", "public-output/src", { recursive: true });
await cp("public-site/docusaurus.config.ts", "public-output/docusaurus.config.ts");
await cp("public-site/sidebars.ts", "public-output/sidebars.ts");
await cp("public-site/package.json", "public-output/package.json");
await cp("public-site/package-lock.json", "public-output/package-lock.json");
await cp("public-site/README.md", "public-output/README.md");
await cp("public-site/CONTRIBUTING.md", "public-output/CONTRIBUTING.md");
