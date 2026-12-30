// Short indexes for the API, Management API and CLI references. They link to
// the Markdown page of each resource and endpoint instead of repeating it.

import { resolveEndpointFromMethod } from "../components/ui/ApiReference/helpers";
import {
  API_REFERENCE_OVERVIEW_CONTENT,
  RESOURCE_ORDER as API_RESOURCE_ORDER,
} from "../data/sidebars/apiOverviewSidebar";
import { CLI_SIDEBAR } from "../data/sidebars/cliSidebar";
import {
  MAPI_REFERENCE_OVERVIEW_CONTENT,
  RESOURCE_ORDER as MAPI_RESOURCE_ORDER,
} from "../data/sidebars/mapiOverviewSidebar";
import { getAtPointer } from "../lib/jsonPointer";
import {
  readOpenApiSpec,
  readStainlessSpec,
  type StainlessResource,
} from "../lib/openApiSpec";

type OpenApiSpec = Awaited<ReturnType<typeof readOpenApiSpec>>;

const API_REFERENCES = {
  api: {
    title: "API reference",
    path: "/api-reference",
    openApiPath: "/openapi.yaml",
    overview: API_REFERENCE_OVERVIEW_CONTENT,
    resourceOrder: API_RESOURCE_ORDER,
  },
  mapi: {
    title: "Management API reference",
    path: "/mapi-reference",
    openApiPath: "/mapi/openapi.yaml",
    overview: MAPI_REFERENCE_OVERVIEW_CONTENT,
    resourceOrder: MAPI_RESOURCE_ORDER,
  },
};

export type ReferenceName = keyof typeof API_REFERENCES | "cli";

const isSubpage = ({ slug }: { slug: string }) => slug !== "/";

async function getResources(name: "api" | "mapi") {
  const { resources } = await readStainlessSpec(name);
  return API_REFERENCES[name].resourceOrder.flatMap((key) => {
    const resource = resources[key];
    if (!resource) return [];
    const path = `${API_REFERENCES[name].path}/${key}`;
    return [{ resource, path, title: resource.name || key }];
  });
}

/** Lists a resource's endpoints, subresources and object definitions. */
function resourceLinks(
  resource: StainlessResource,
  path: string,
  openApiSpec: OpenApiSpec,
  indent = "",
): string[] {
  const lines: string[] = [];

  for (const [name, method] of Object.entries(resource.methods ?? {})) {
    const [methodType, endpoint] = resolveEndpointFromMethod(method);
    const operation = openApiSpec.paths?.[endpoint]?.[methodType];
    if (!operation) continue;
    lines.push(
      `${indent}- [${operation.summary || name}](${path}/${name}.md): ` +
        `\`${methodType.toUpperCase()} ${endpoint}\``,
    );
  }

  for (const [name, child] of Object.entries(resource.subresources ?? {})) {
    const childPath = `${path}/${name}`;
    lines.push(
      `${indent}- [${child.name || name}](${childPath}/index.md)`,
      ...resourceLinks(child, childPath, openApiSpec, `${indent}  `),
    );
  }

  const models = Object.entries(resource.models ?? {});
  if (models.length > 0) {
    lines.push(`${indent}- **Object definitions**`);
    for (const [name, ref] of models) {
      const schema = getAtPointer(openApiSpec, ref.replace("#", ""));
      if (!schema) continue;
      lines.push(
        `${indent}  - [${schema.title || name}](${path}/schemas/${name}.md)`,
      );
    }
  }

  return lines;
}

/** The content of /api-reference.md or /mapi-reference.md. */
export async function getApiReferenceIndex(
  name: "api" | "mapi",
): Promise<string> {
  const { title, path, openApiPath, overview } = API_REFERENCES[name];
  const openApiSpec = await readOpenApiSpec(name);
  const lines = [
    `# ${title}`,
    "",
    "Each resource's page has all of its endpoints and object definitions. " +
      "Each endpoint and object definition also has its own page. " +
      `For the whole API in one file, use the [OpenAPI specification](${openApiPath}).`,
    "",
    "## Overview",
    "",
    `- [Overview](${path}/overview.md)`,
    ...overview.flatMap(({ slug, pages }) =>
      (pages ?? [])
        .filter(isSubpage)
        .map((page) => `- [${page.title}](${slug}${page.slug}.md)`),
    ),
    "",
  ];

  for (const resource of await getResources(name)) {
    lines.push(
      `## ${resource.title}`,
      "",
      `- [${resource.title}](${resource.path}.md): All endpoints and object definitions`,
      ...resourceLinks(resource.resource, resource.path, openApiSpec),
      "",
    );
  }

  return lines.join("\n");
}

/** The content of /cli.md. */
export function getCliReferenceIndex(): string {
  const lines = [
    "# CLI reference",
    "",
    "Each section's page has all of its commands. Each command also has its own page.",
    "",
  ];

  for (const { title, slug, pages } of CLI_SIDEBAR) {
    lines.push(
      `## ${title}`,
      "",
      `- [${title}](${slug}.md): Everything in this section`,
      ...(pages ?? [])
        .filter(isSubpage)
        .map((page) => `- [${page.title}](${slug}${page.slug}.md)`),
      "",
    );
  }

  return lines.join("\n");
}

const summaryLine = (title: string, path: string, names: string[]) =>
  `- [${title}](${path}.md)${names.length > 0 ? `: ${names.join(", ")}` : ""}`;

/** One line per resource for llms.txt, with a link to the full index. */
export async function getReferenceSummary(
  name: ReferenceName,
): Promise<string[]> {
  if (name === "cli") {
    return [
      "## CLI reference",
      "",
      "- [All CLI commands](/cli.md): Links to the page for each command",
      ...CLI_SIDEBAR.map(({ title, slug, pages }) => {
        const names = (pages ?? [])
          .filter(isSubpage)
          .map((page) => page.slug.slice(1));
        return summaryLine(title, slug, names);
      }),
      "",
    ];
  }

  const { title, path } = API_REFERENCES[name];
  return [
    `## ${title}`,
    "",
    `- [All endpoints and objects](${path}.md): Links to the page for each one`,
    `- [Overview](${path}/overview.md)`,
    ...(await getResources(name)).map((resource) => {
      const names = [
        ...Object.keys(resource.resource.methods ?? {}),
        ...Object.keys(resource.resource.subresources ?? {}),
      ];
      return summaryLine(resource.title, resource.path, names);
    }),
    "",
  ];
}
