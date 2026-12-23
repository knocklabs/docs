import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  generateAllApiReferenceMarkdownFiles,
  generateCliReferenceMarkdownFile,
} from "./generateApiMarkdown";
import { generateAllLlmsFiles } from "./generateLlmsTxt";
import { splitSpecs } from "./splitOpenApiSpec";
import { validateOpenApiSpecs } from "./validateOpenApiSpecs";

// Keep these in one process so lib/openApiSpec only parses and dereferences
// each spec once.
async function generateDocs() {
  if (process.argv.includes("--split-specs")) await splitSpecs();
  await generateAllApiReferenceMarkdownFiles();
  await generateCliReferenceMarkdownFile();
  await generateAllLlmsFiles();
}

async function prepareDocs() {
  if (process.argv.includes("--validate")) await validateOpenApiSpecs();

  // The standalone OpenAPI conversion writes two independent Markdown files.
  await Promise.all([
    promisify(execFile)("bash", ["scripts/openApiToMd.sh"]),
    generateDocs(),
  ]);
}

prepareDocs().catch((error) => {
  console.error("Error preparing docs:", error);
  process.exitCode = 1;
});
