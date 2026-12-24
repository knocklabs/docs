import { readRawOpenApiSpec, type SpecName } from "../lib/openApiSpec";

async function validateSpec(
  name: SpecName,
): Promise<{ valid: boolean; errors: string[] }> {
  const errors: string[] = [];

  try {
    const spec = await readRawOpenApiSpec(name);

    if (!spec.openapi) {
      errors.push(`Missing 'openapi' field`);
    } else if (!spec.openapi.startsWith("3.")) {
      errors.push(`OpenAPI version must be 3.x, got: ${spec.openapi}`);
    }

    if (!spec.info) {
      errors.push(`Missing 'info' object`);
    } else {
      if (!spec.info.title) {
        errors.push(`Missing 'info.title'`);
      }
      if (!spec.info.version) {
        errors.push(`Missing 'info.version'`);
      }
    }

    if (!spec.paths && !spec.components) {
      errors.push(`Spec must have either 'paths' or 'components'`);
    }

    const jsonContent = JSON.stringify(spec);
    if (!jsonContent) {
      errors.push(`Failed to convert YAML to JSON`);
    }

    if (!errors.length) {
      console.log(
        `✓ ${name}: OpenAPI ${spec.openapi} - ${spec.info?.title} v${spec.info?.version}`,
      );
    }
  } catch (error) {
    errors.push(`Failed to parse: ${(error as Error).message}`);
  }

  return { valid: errors.length === 0, errors };
}

export async function validateOpenApiSpecs() {
  console.log("Validating OpenAPI specifications...\n");

  let hasErrors = false;

  for (const name of ["api", "mapi"] as const) {
    const { valid, errors } = await validateSpec(name);

    if (!valid) {
      hasErrors = true;
      console.error(`\n✗ ${name} (./data/specs/${name}/openapi.yml):`);
      errors.forEach((err) => console.error(`  - ${err}`));
    }
  }

  console.log("");

  if (hasErrors) {
    throw new Error("OpenAPI validation failed.");
  }

  console.log("All OpenAPI specifications are valid.");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  validateOpenApiSpecs().catch((error) => {
    console.error("Validation failed:", error);
    process.exitCode = 1;
  });
}
