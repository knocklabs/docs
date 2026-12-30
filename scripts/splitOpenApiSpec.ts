/**
 * Build-time script that splits the OpenAPI spec into per-resource JSON files.
 * This reduces the data sent to each resource page from ~19k lines to just what's needed.
 *
 * Run with: yarn split-specs
 */

import type { OpenAPIV3 } from "@scalar/openapi-types";
import { writeFile, mkdir } from "fs/promises";
import { API_REFERENCE_OVERVIEW_CONTENT } from "../data/sidebars/apiOverviewSidebar";
import { MAPI_REFERENCE_OVERVIEW_CONTENT } from "../data/sidebars/mapiOverviewSidebar";
import { getAtPointer } from "../lib/jsonPointer";
import { shareJson } from "../lib/sharedJson";
import {
  buildSchemaReferences,
  buildSidebarData,
  readOpenApiSpec,
  readStainlessSpec,
  resolveEndpoint,
  type SpecName,
  type SplitResourceData,
  type StainlessResource,
} from "../lib/openApiSpec";

// ============================================================================
// Path Extraction
// ============================================================================

/**
 * Extract all endpoints used by a resource and its subresources.
 */
function extractPathsForResource(
  resource: StainlessResource,
  openApiSpec: OpenAPIV3.Document,
): Record<string, OpenAPIV3.PathItemObject> {
  const paths: Record<string, OpenAPIV3.PathItemObject> = {};

  // Extract paths from methods
  if (resource.methods) {
    for (const methodConfig of Object.values(resource.methods)) {
      const [methodType, endpoint] = resolveEndpoint(methodConfig);
      const pathItem = openApiSpec.paths?.[endpoint];

      if (pathItem) {
        // Only include the specific method we need, not the entire path object
        if (!paths[endpoint]) {
          paths[endpoint] = {};
        }
        const method = methodType as keyof OpenAPIV3.PathItemObject;
        if (pathItem[method]) {
          (paths[endpoint] as Record<string, unknown>)[method] =
            pathItem[method];
        }
        // Also include path-level parameters if they exist
        if (pathItem.parameters) {
          paths[endpoint].parameters = pathItem.parameters;
        }
      }
    }
  }

  // Recursively extract paths from subresources
  if (resource.subresources) {
    for (const subresource of Object.values(resource.subresources)) {
      Object.assign(paths, extractPathsForResource(subresource, openApiSpec));
    }
  }

  return paths;
}

// ============================================================================
// Schema Extraction (with dependency resolution)
// ============================================================================

/**
 * Recursively find all schema references within a schema object.
 * This handles nested objects, arrays, allOf, oneOf, anyOf, etc.
 */
function findSchemaReferences(obj: unknown, refs: Set<string>): void {
  if (!obj || typeof obj !== "object") {
    return;
  }

  if (Array.isArray(obj)) {
    for (const item of obj) {
      findSchemaReferences(item, refs);
    }
    return;
  }

  const record = obj as Record<string, unknown>;

  // Check for $ref
  if (typeof record.$ref === "string") {
    refs.add(record.$ref);
  }

  // Recurse into all properties
  for (const value of Object.values(record)) {
    findSchemaReferences(value, refs);
  }
}

/**
 * Extract schemas referenced by a resource and all their dependencies.
 * Uses recursive resolution to include nested schema references.
 */
function extractSchemasForResource(
  resource: StainlessResource,
  openApiSpec: OpenAPIV3.Document,
  collectedSchemas: Map<string, OpenAPIV3.SchemaObject> = new Map(),
  visited: Set<string> = new Set(),
): Map<string, OpenAPIV3.SchemaObject> {
  // First, collect schemas directly referenced in models
  if (resource.models) {
    for (const modelRef of Object.values(resource.models)) {
      extractSchemaWithDependencies(
        modelRef,
        openApiSpec,
        collectedSchemas,
        visited,
      );
    }
  }

  // Also extract schemas referenced in operation bodies and responses
  if (resource.methods) {
    for (const methodConfig of Object.values(resource.methods)) {
      const [methodType, endpoint] = resolveEndpoint(methodConfig);
      const operation = openApiSpec.paths?.[endpoint]?.[
        methodType as keyof OpenAPIV3.PathItemObject
      ] as OpenAPIV3.OperationObject | undefined;

      if (operation) {
        // Find all refs in the operation
        const refs = new Set<string>();
        findSchemaReferences(operation, refs);

        for (const ref of refs) {
          extractSchemaWithDependencies(
            ref,
            openApiSpec,
            collectedSchemas,
            visited,
          );
        }
      }
    }
  }

  // Recursively process subresources
  if (resource.subresources) {
    for (const subresource of Object.values(resource.subresources)) {
      extractSchemasForResource(
        subresource,
        openApiSpec,
        collectedSchemas,
        visited,
      );
    }
  }

  return collectedSchemas;
}

/**
 * Extract a single schema and all its dependencies recursively.
 */
function extractSchemaWithDependencies(
  ref: string,
  openApiSpec: OpenAPIV3.Document,
  collectedSchemas: Map<string, OpenAPIV3.SchemaObject>,
  visited: Set<string>,
): void {
  // Keep the whole component for nested pointers such as
  // #/components/schemas/ExitCriteria/items. A flat "ExitCriteria/items"
  // key would leave the section with no schema to render.
  const component = ref.match(/^#\/components\/schemas\/([^/]+)/);
  const schemaRef = component?.[0] ?? ref;
  if (visited.has(schemaRef)) {
    return;
  }
  visited.add(schemaRef);

  // Get the schema
  const schema = getAtPointer(openApiSpec, schemaRef.replace("#", "")) as
    | OpenAPIV3.SchemaObject
    | undefined;

  if (!schema) {
    return;
  }

  if (component) {
    collectedSchemas.set(component[1], schema);
  }

  // Find all nested references in this schema
  const nestedRefs = new Set<string>();
  findSchemaReferences(schema, nestedRefs);

  // Recursively extract each referenced schema
  for (const ref of nestedRefs) {
    extractSchemaWithDependencies(ref, openApiSpec, collectedSchemas, visited);
  }
}

// Include unlisted resources as well as sidebar entries. A wildcard rewrite
// would serve the resource page for typos and removed methods.
function getSectionPaths(resource: StainlessResource): string[] {
  const paths = Object.keys(resource.methods ?? {});

  if (resource.models) {
    paths.push("schemas");
    for (const model of Object.keys(resource.models)) {
      paths.push(`schemas/${model}`);
    }
  }

  for (const [name, child] of Object.entries(resource.subresources ?? {})) {
    paths.push(
      name,
      ...getSectionPaths(child).map((path) => `${name}/${path}`),
    );
  }

  return paths;
}

// ============================================================================
// Main Split Function
// ============================================================================

async function splitSpec(specName: SpecName): Promise<void> {
  console.log(`Splitting ${specName} spec...`);

  const [openApiSpec, stainlessSpec] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
  ]);

  const basePath = specName === "api" ? "/api-reference" : "/mapi-reference";
  const baseUrl = stainlessSpec.environments.production;

  const allSchemaReferences = await buildSchemaReferences(specName);
  const sidebar = await buildSidebarData(specName);

  const outputDir = `./data/specs/${specName}/resources`;
  await mkdir(outputDir, { recursive: true });
  await writeFile(`${outputDir}/_sidebar.json`, JSON.stringify(sidebar));

  const overview =
    specName === "api"
      ? API_REFERENCE_OVERVIEW_CONTENT
      : MAPI_REFERENCE_OVERVIEW_CONTENT;
  const sections: Record<string, string[]> = {};
  for (const { slug, pages } of overview) {
    sections[slug] = pages
      .filter((page) => page.slug !== "/")
      .map((page) => page.slug.slice(1));
  }

  // Process each resource
  for (const [resourceName, resource] of Object.entries(
    stainlessSpec.resources,
  )) {
    console.log(`  Processing ${resourceName}...`);
    sections[`${basePath}/${resourceName}`] = getSectionPaths(resource);

    // Extract paths for this resource
    const paths = extractPathsForResource(resource, openApiSpec);

    // Extract schemas with dependencies
    const schemasMap = extractSchemasForResource(resource, openApiSpec);
    const schemas: Record<string, OpenAPIV3.SchemaObject> = {};
    for (const [name, schema] of schemasMap) {
      schemas[name] = schema;
    }

    // Build the split resource data
    const splitData: SplitResourceData = {
      resourceName,
      resource,
      paths,
      schemas,
      schemaReferences: allSchemaReferences,
      baseUrl,
    };

    // Write to file
    const outputPath = `${outputDir}/${resourceName}.json`;
    await writeFile(outputPath, JSON.stringify(shareJson(splitData)));
    console.log(`    -> ${outputPath}`);
  }

  await writeFile(`${outputDir}/_sections.json`, JSON.stringify(sections));
  console.log(`Done splitting ${specName} spec.`);
}

// ============================================================================
// Entry Point
// ============================================================================

export async function splitSpecs() {
  console.log("Splitting OpenAPI specs by resource...\n");

  await Promise.all([splitSpec("api"), splitSpec("mapi")]);

  console.log("\nAll specs split successfully.");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  splitSpecs().catch((error) => {
    console.error("Error splitting specs:", error);
    process.exitCode = 1;
  });
}
