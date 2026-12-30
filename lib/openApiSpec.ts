import { dereference } from "@scalar/openapi-parser";
import { OpenAPIV3 } from "@scalar/openapi-types";
import { readFile } from "fs/promises";
import { parse } from "yaml";
import { deepMerge } from "./deepMerge";
import { getAtPointer } from "./jsonPointer";
import { safeStringify } from "./safeStringify";
import type { SharedJson } from "./sharedJson";
import { RESOURCE_ORDER as API_RESOURCE_ORDER } from "@/data/sidebars/apiOverviewSidebar";
import { RESOURCE_ORDER as MAPI_RESOURCE_ORDER } from "@/data/sidebars/mapiOverviewSidebar";

// ============================================================================
// Stainless Spec Types
// ============================================================================

type StainlessResourceMethod =
  | string
  | {
      type: "http";
      endpoint: string;
      positional_params?: string[];
    };

type StainlessResource = {
  name?: string;
  isBeta?: boolean;
  description?: string;
  models?: Record<string, string>;
  methods?: Record<string, StainlessResourceMethod>;
  subresources?: Record<string, StainlessResource>;
};

interface StainlessConfig {
  resources: {
    [key: string]: StainlessResource;
  };
  environments: Record<string, string>;
}

// ============================================================================
// Page Data Types (for multi-page API reference)
// ============================================================================

/**
 * Data for a single method page (e.g., /api-reference/users/get)
 */
type MethodPageData = {
  resourceName: string;
  resourceTitle: string;
  methodName: string;
  methodType: string;
  endpoint: string;
  operation: OpenAPIV3.OperationObject;
  baseUrl: string;
  // Subresource path if this method is in a subresource (e.g., ["feeds"])
  // Use null instead of undefined for JSON serialization compatibility
  subresourcePath: string[] | null;
};

/**
 * Data for a single schema page (e.g., /api-reference/users/schemas/user)
 */
type SchemaPageData = {
  resourceName: string;
  resourceTitle: string;
  schemaName: string;
  schemaRef: string;
  schema: OpenAPIV3.SchemaObject;
  // Subresource path if this schema is in a subresource
  // Use null instead of undefined for JSON serialization compatibility
  subresourcePath: string[] | null;
};

/**
 * Summary info for a method in resource overview
 */
type MethodSummary = {
  methodName: string;
  methodType: string;
  endpoint: string;
  summary: string;
};

/**
 * Summary info for a schema in resource overview
 */
type SchemaSummary = {
  schemaName: string;
  title: string;
};

/**
 * Summary info for a subresource in resource overview
 */
type SubresourceSummary = {
  name: string;
  title: string;
  methodCount: number;
};

/**
 * Data for a resource overview page (e.g., /api-reference/users)
 */
type ResourceOverviewData = {
  resourceName: string;
  resource: {
    name: string | null;
    description: string | null;
  };
  methods: MethodSummary[];
  schemas: SchemaSummary[];
  subresources: SubresourceSummary[];
};

/**
 * Sidebar page entry
 */
type SidebarPage = {
  slug: string;
  title: string;
  pages?: SidebarPage[];
};

/**
 * Sidebar section for a resource
 */
type SidebarSection = {
  title: string;
  slug: string;
  isBeta?: boolean;
  pages: SidebarPage[];
};

/**
 * Complete sidebar data for API reference navigation
 */
type SidebarData = {
  resources: SidebarSection[];
};

// ============================================================================
// Spec Name Type
// ============================================================================

type SpecName = "api" | "mapi";

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Resolve endpoint configuration to [methodType, endpoint] tuple.
 * Handles both string format ("get /v1/users") and object format ({ endpoint: "get /v1/users" })
 */
function resolveEndpoint(
  methodConfig: StainlessResourceMethod,
): [string, string] {
  const endpointString =
    typeof methodConfig === "string" ? methodConfig : methodConfig.endpoint;

  const [methodType, endpoint] = endpointString.split(" ");
  return [methodType.toLowerCase(), endpoint];
}

/**
 * A model entry as written in stainless.yml. Stainless accepts two shapes:
 *
 *   partial: "#/components/schemas/Partial"
 *   partial:
 *     openapi_uri: "#/components/schemas/Partial"
 *     skip: [typescript]
 *
 * The object form carries SDK-only options (`skip`, `only`) that let one schema
 * be exposed under different names per language.
 */
type StainlessModelRef = string | { openapi_uri?: string };

type StainlessResourceWithRawModels = {
  models?: Record<string, StainlessModelRef>;
  subresources?: Record<string, StainlessResourceWithRawModels>;
};

function resolveModelRef(ref: StainlessModelRef): string | undefined {
  return typeof ref === "string" ? ref : ref?.openapi_uri;
}

/**
 * Normalize `models` on every resource (and subresource) in place so that each
 * value is a plain OpenAPI pointer string. The docs render a single page per
 * schema, so any later entry that points at a schema already listed on the same
 * resource (a per-language alias) is dropped.
 */
function normalizeStainlessModels(
  resources: Record<string, StainlessResourceWithRawModels> | undefined,
): void {
  if (!resources) return;

  for (const resource of Object.values(resources)) {
    if (resource.models) {
      const seen = new Set<string>();
      const normalized: Record<string, string> = {};

      for (const [modelName, ref] of Object.entries(resource.models)) {
        const uri = resolveModelRef(ref);
        if (!uri || seen.has(uri)) continue;
        seen.add(uri);
        normalized[modelName] = uri;
      }

      resource.models = normalized;
    }

    normalizeStainlessModels(resource.subresources);
  }
}

// ============================================================================
// Spec Loading Functions (with caching)
// ============================================================================

// Keep the in-flight promise so concurrent consumers also share the work.
// Each generator runs in the same process and loads the same two specs.
function cacheBySpec<T>(load: (name: SpecName) => Promise<T>) {
  const cache: Partial<Record<SpecName, Promise<T>>> = {};
  return (name: SpecName) => (cache[name] ??= load(name));
}

const readRawOpenApiSpec = cacheBySpec<OpenAPIV3.Document>(async (specName) => {
  const spec = await readFile(`./data/specs/${specName}/openapi.yml`, "utf8");
  return parse(spec);
});

const readOpenApiSpec = cacheBySpec(async (specName) => {
  const spec = await readRawOpenApiSpec(specName);
  const { schema } = await dereference(spec);
  return JSON.parse(safeStringify(schema)) as OpenAPIV3.Document;
});

const readStainlessSpec = cacheBySpec(async (specName) => {
  const customizations = await readSpecCustomizations(specName);
  const spec = await readFile(`./data/specs/${specName}/stainless.yml`, "utf8");
  const result = deepMerge(parse(spec), customizations) as StainlessConfig;
  normalizeStainlessModels(result.resources);
  return result;
});

async function readSpecCustomizations(specName: SpecName) {
  const spec = await readFile(
    `./data/specs/${specName}/customizations.yml`,
    "utf8",
  );
  const customizations = parse(spec);

  return customizations;
}

// ============================================================================
// Resource Order
// ============================================================================

/**
 * Get the resource order for a given spec.
 * Uses the RESOURCE_ORDER arrays defined in the sidebar config files.
 */
function getResourceOrderForSpec(specName: SpecName): string[] {
  return specName === "api" ? API_RESOURCE_ORDER : MAPI_RESOURCE_ORDER;
}

/**
 * Get the ordered list of resource names for a spec.
 * This determines the order resources appear in the sidebar.
 */
async function getResourceOrder(specName: SpecName): Promise<string[]> {
  return getResourceOrderForSpec(specName);
}

// ============================================================================
// Method Page Data Loader
// ============================================================================

/**
 * Navigate to a subresource using a path array.
 * Returns the subresource at the given path, or undefined if not found.
 */
function getSubresource(
  resource: StainlessResource,
  subresourcePath: string[],
): StainlessResource | undefined {
  let current: StainlessResource | undefined = resource;

  for (const pathSegment of subresourcePath) {
    if (!current?.subresources?.[pathSegment]) {
      return undefined;
    }
    current = current.subresources[pathSegment];
  }

  return current;
}

/**
 * Load data for a single method page.
 * Supports methods in both top-level resources and subresources.
 */
async function getMethodPageData(
  specName: SpecName,
  resourceName: string,
  methodName: string,
  subresourcePath: string[] = [],
): Promise<MethodPageData | null> {
  const [openApiSpec, stainlessSpec] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
  ]);

  const resource = stainlessSpec.resources[resourceName];
  if (!resource) {
    return null;
  }

  // Navigate to the target resource (may be a subresource)
  const targetResource =
    subresourcePath.length > 0
      ? getSubresource(resource, subresourcePath)
      : resource;

  if (!targetResource?.methods?.[methodName]) {
    return null;
  }

  const methodConfig = targetResource.methods[methodName];
  const [methodType, endpoint] = resolveEndpoint(methodConfig);
  const operation = openApiSpec.paths?.[endpoint]?.[
    methodType as keyof OpenAPIV3.PathItemObject
  ] as OpenAPIV3.OperationObject | undefined;

  if (!operation) {
    return null;
  }

  // Determine the resource title (use parent resource name for subresources)
  const resourceTitle = resource.name || resourceName;

  return {
    resourceName,
    resourceTitle,
    methodName,
    methodType,
    endpoint,
    operation,
    baseUrl: stainlessSpec.environments.production,
    subresourcePath: subresourcePath.length > 0 ? subresourcePath : null,
  };
}

// ============================================================================
// Schema Page Data Loader
// ============================================================================

/**
 * Load data for a single schema page.
 * Supports schemas in both top-level resources and subresources.
 */
async function getSchemaPageData(
  specName: SpecName,
  resourceName: string,
  schemaName: string,
  subresourcePath: string[] = [],
): Promise<SchemaPageData | null> {
  const [openApiSpec, stainlessSpec] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
  ]);

  const resource = stainlessSpec.resources[resourceName];
  if (!resource) {
    return null;
  }

  // Navigate to the target resource (may be a subresource)
  const targetResource =
    subresourcePath.length > 0
      ? getSubresource(resource, subresourcePath)
      : resource;

  if (!targetResource?.models?.[schemaName]) {
    return null;
  }

  const schemaRef = targetResource.models[schemaName];
  const schema = getAtPointer(openApiSpec, schemaRef.replace("#", "")) as
    | OpenAPIV3.SchemaObject
    | undefined;

  if (!schema) {
    return null;
  }

  const resourceTitle = resource.name || resourceName;

  return {
    resourceName,
    resourceTitle,
    schemaName,
    schemaRef,
    schema,
    subresourcePath: subresourcePath.length > 0 ? subresourcePath : null,
  };
}

// ============================================================================
// Resource Overview Data Loader
// ============================================================================

/**
 * Load data for a resource overview page.
 * Includes list of methods, schemas, and subresources with summary info.
 */
async function getResourceOverviewData(
  specName: SpecName,
  resourceName: string,
  subresourcePath: string[] = [],
): Promise<ResourceOverviewData | null> {
  const [openApiSpec, stainlessSpec] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
  ]);

  const resource = stainlessSpec.resources[resourceName];
  if (!resource) {
    return null;
  }

  // Navigate to the target resource (may be a subresource)
  const targetResource =
    subresourcePath.length > 0
      ? getSubresource(resource, subresourcePath)
      : resource;

  if (!targetResource) {
    return null;
  }

  // Build list of methods with summary info
  const methods: MethodSummary[] = Object.entries(
    targetResource.methods || {},
  ).map(([methodName, config]) => {
    const [methodType, endpoint] = resolveEndpoint(config);
    const operation = openApiSpec.paths?.[endpoint]?.[
      methodType as keyof OpenAPIV3.PathItemObject
    ] as OpenAPIV3.OperationObject | undefined;
    return {
      methodName,
      methodType,
      endpoint,
      summary: operation?.summary || methodName,
    };
  });

  // Build list of schemas with name/title
  const schemas: SchemaSummary[] = Object.entries(
    targetResource.models || {},
  ).map(([schemaName, ref]) => {
    const schema = getAtPointer(openApiSpec, ref.replace("#", "")) as
      | OpenAPIV3.SchemaObject
      | undefined;
    return {
      schemaName,
      title: schema?.title || schemaName,
    };
  });

  // Build subresource info
  const subresources: SubresourceSummary[] = Object.entries(
    targetResource.subresources || {},
  ).map(([subName, subResource]) => ({
    name: subName,
    title: subResource.name || subName,
    methodCount: Object.keys(subResource.methods || {}).length,
  }));

  return {
    resourceName,
    resource: {
      name: targetResource.name || null,
      description: targetResource.description || null,
    },
    methods,
    schemas,
    subresources,
  };
}

// ============================================================================
// Path Generation for Static Paths
// ============================================================================

// Each resource is one page. Its methods, schemas, and subresources are
// sections of that page, reached via the rewrites in next.config.js.
async function getResourcePaths(specName: SpecName) {
  const { resources } = await readStainlessSpec(specName);
  return Object.keys(resources).map((resource) => ({
    params: { resource, slug: [] },
  }));
}

// ============================================================================
// Sidebar Data Loader
// ============================================================================

/**
 * Build sidebar pages for a resource (recursively handles subresources)
 */
function buildResourceSidebarPages(
  resource: StainlessResource,
  openApiSpec: OpenAPIV3.Document,
  pathPrefix: string,
): SidebarPage[] {
  const pages: SidebarPage[] = [];

  // Methods
  if (resource.methods) {
    Object.entries(resource.methods).forEach(([methodName, methodConfig]) => {
      const [methodType, endpoint] = resolveEndpoint(methodConfig);
      const operation = openApiSpec.paths?.[endpoint]?.[
        methodType as keyof OpenAPIV3.PathItemObject
      ] as OpenAPIV3.OperationObject | undefined;

      pages.push({
        slug: `${pathPrefix}/${methodName}`,
        title: operation?.summary || methodName,
      });
    });
  }

  // Subresources
  if (resource.subresources) {
    Object.entries(resource.subresources).forEach(([subName, subResource]) => {
      const subPages = buildResourceSidebarPages(
        subResource,
        openApiSpec,
        `${pathPrefix}/${subName}`,
      );

      pages.push({
        slug: `${pathPrefix}/${subName}`,
        title: subResource.name || subName,
        pages: subPages,
      });
    });
  }

  // Schemas
  if (resource.models && Object.keys(resource.models).length > 0) {
    const schemaPages: SidebarPage[] = Object.entries(resource.models).map(
      ([schemaName, schemaRef]) => {
        const schema = getAtPointer(openApiSpec, schemaRef.replace("#", "")) as
          | OpenAPIV3.SchemaObject
          | undefined;

        return {
          slug: `${pathPrefix}/schemas/${schemaName}`,
          title: schema?.title || schemaName,
        };
      },
    );

    pages.push({
      slug: `${pathPrefix}/schemas`,
      title: "Object definitions",
      pages: schemaPages,
    });
  }

  return pages;
}

/**
 * Load sidebar structure for navigation.
 * Includes links to all resources, methods, and schemas.
 * Resources are ordered according to RESOURCE_ORDER defined in sidebar config files.
 */
async function buildSidebarData(specName: SpecName): Promise<SidebarData> {
  const [openApiSpec, stainlessSpec] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
  ]);

  const basePath = specName === "api" ? "/api-reference" : "/mapi-reference";
  const resourceOrder = getResourceOrderForSpec(specName);

  const resources: SidebarSection[] = resourceOrder
    .filter((resourceName) => stainlessSpec.resources[resourceName])
    .map((resourceName) => {
      const resource = stainlessSpec.resources[resourceName];
      const pathPrefix = `${basePath}/${resourceName}`;

      return {
        title: resource.name || resourceName,
        slug: pathPrefix,
        isBeta: resource.isBeta ?? false,
        pages: buildResourceSidebarPages(resource, openApiSpec, pathPrefix),
      };
    });

  return { resources };
}

// split-specs builds the sidebar once instead of having each Next.js worker
// parse and dereference the full OpenAPI document.
const getSidebarData = cacheBySpec<SidebarData>(async (specName) => {
  const json = await readFile(
    `./data/specs/${specName}/resources/_sidebar.json`,
    "utf8",
  );
  return JSON.parse(json);
});

// ============================================================================
// Schema References Builder
// ============================================================================

/**
 * Build a map of schema names to their URL paths.
 * Used for cross-linking schemas in method documentation.
 */
function buildSchemaReferencesForResource(
  resource: StainlessResource,
  openApiSpec: OpenAPIV3.Document,
  basePath: string,
): Record<string, string> {
  const schemaReferences: Record<string, string> = {};

  if (resource.models) {
    Object.entries(resource.models).forEach(([modelName, modelRef]) => {
      const schema = getAtPointer(openApiSpec, modelRef.replace("#", "")) as
        | OpenAPIV3.SchemaObject
        | undefined;

      const title = schema?.title ?? modelName;

      if (schema) {
        schemaReferences[title] = `${basePath}/schemas/${modelName}`;
        // Also map array types
        schemaReferences[`${title}[]`] = `${basePath}/schemas/${modelName}`;
      }
    });
  }

  if (resource.subresources) {
    Object.entries(resource.subresources).forEach(
      ([subresourceName, subresource]) => {
        Object.assign(
          schemaReferences,
          buildSchemaReferencesForResource(
            subresource,
            openApiSpec,
            `${basePath}/${subresourceName}`,
          ),
        );
      },
    );
  }

  return schemaReferences;
}

/**
 * Build complete schema references map for all resources.
 */
const buildSchemaReferences = cacheBySpec(async (specName) => {
  const [openApiSpec, stainlessSpec] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
  ]);

  const basePath = specName === "api" ? "/api-reference" : "/mapi-reference";
  const schemaReferences: Record<string, string> = {};

  Object.entries(stainlessSpec.resources).forEach(
    ([resourceName, resource]) => {
      Object.assign(
        schemaReferences,
        buildSchemaReferencesForResource(
          resource,
          openApiSpec,
          `${basePath}/${resourceName}`,
        ),
      );
    },
  );

  return schemaReferences;
});

// ============================================================================
// Full Resource Page Data (for per-resource pages)
// ============================================================================

/**
 * Data for a full resource page that renders all methods, schemas, and subresources
 */
type FullResourcePageData = {
  resourceName: string;
  resource: StainlessResource;
  openApiSpec: OpenAPIV3.Document;
  stainlessConfig: StainlessConfig;
  baseUrl: string;
  schemaReferences: Record<string, string>;
};

/**
 * Load all data needed to render a full resource page.
 * This includes the resource definition and the OpenAPI spec for resolving operations/schemas.
 */
async function getFullResourcePageData(
  specName: SpecName,
  resourceName: string,
): Promise<FullResourcePageData | null> {
  const [openApiSpec, stainlessSpec, schemaReferences] = await Promise.all([
    readOpenApiSpec(specName),
    readStainlessSpec(specName),
    buildSchemaReferences(specName),
  ]);

  const resource = stainlessSpec.resources[resourceName];

  if (!resource) {
    return null;
  }

  const baseUrl = stainlessSpec.environments["production"] || "";

  return {
    resourceName,
    resource,
    openApiSpec,
    stainlessConfig: stainlessSpec,
    baseUrl,
    schemaReferences,
  };
}

// ============================================================================
// Split Resource Data (optimized per-resource data from pre-built files)
// ============================================================================

/**
 * Pre-split resource data loaded from generated JSON files.
 * Contains only the data needed to render a single resource page,
 * significantly smaller than FullResourcePageData.
 */
type SplitResourceData = {
  resourceName: string;
  resource: StainlessResource;
  paths: Record<string, OpenAPIV3.PathItemObject>;
  schemas: Record<string, OpenAPIV3.SchemaObject>;
  schemaReferences: Record<string, string>;
  baseUrl: string;
};

/**
 * Load pre-split resource data from generated JSON file.
 * These files are created by scripts/splitOpenApiSpec.ts during build.
 * The page expands the data, so the HTML holds each repeated schema once.
 *
 * Falls back to getFullResourcePageData if the split file doesn't exist
 * (e.g., during development before running split-specs).
 */
async function getSplitResourceData(
  specName: SpecName,
  resourceName: string,
): Promise<SharedJson<SplitResourceData> | null> {
  const filePath = `./data/specs/${specName}/resources/${resourceName}.json`;

  try {
    const data = await readFile(filePath, "utf8");
    return JSON.parse(data) as SharedJson<SplitResourceData>;
  } catch {
    // File doesn't exist, likely running in dev without split-specs
    console.warn(
      `Split resource file not found: ${filePath}. Run 'yarn split-specs' to generate.`,
    );
    return null;
  }
}

// ============================================================================
// Exports
// ============================================================================

export type {
  StainlessResource,
  StainlessResourceMethod,
  StainlessConfig,
  MethodPageData,
  SchemaPageData,
  ResourceOverviewData,
  MethodSummary,
  SchemaSummary,
  SubresourceSummary,
  SidebarPage,
  SidebarSection,
  SidebarData,
  SpecName,
  FullResourcePageData,
  SplitResourceData,
};

export {
  // Spec loading
  readRawOpenApiSpec,
  readOpenApiSpec,
  readStainlessSpec,
  // New helper
  resolveEndpoint,
  // New page data loaders
  getMethodPageData,
  getSchemaPageData,
  getResourceOverviewData,
  getFullResourcePageData,
  getSplitResourceData,
  // Path generation
  getResourcePaths,
  getResourceOrder,
  // Sidebar data
  buildSidebarData,
  getSidebarData,
  // Schema references
  buildSchemaReferences,
  // Stainless config normalization
  normalizeStainlessModels,
};
