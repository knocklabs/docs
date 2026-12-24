import { GetStaticPaths, GetStaticProps } from "next";
import {
  getSplitResourceData,
  getSidebarData,
  SplitResourceData,
  SidebarData,
  getResourcePaths,
} from "@/lib/openApiSpec";
import { ApiReferenceLayout } from "@/components/api-reference";
import { ResourceFullPage } from "@/components/api-reference";
import { MAPI_REFERENCE_OVERVIEW_CONTENT } from "@/data/sidebars/mapiOverviewSidebar";

interface ResourcePageProps {
  sidebarData: SidebarData;
  resourceData: SplitResourceData;
}

export default function ResourcePage({
  sidebarData,
  resourceData,
}: ResourcePageProps) {
  // Guard against undefined resourceData during client-side transitions
  if (!resourceData) {
    return null;
  }

  const basePath = `/mapi-reference/${resourceData.resourceName}`;
  const title = resourceData.resource.name || resourceData.resourceName;
  const description = `Complete reference documentation for the ${title} resource.`;

  return (
    <ApiReferenceLayout
      sidebarData={sidebarData}
      preSidebarContent={MAPI_REFERENCE_OVERVIEW_CONTENT}
      title={`${
        resourceData.resource.name || resourceData.resourceName
      } mAPI reference`}
      description={description}
      currentPath={basePath}
      breadcrumbs={[
        { label: "Management API reference", href: "/mapi-reference" },
      ]}
    >
      <ResourceFullPage data={resourceData} basePath={basePath} />
    </ApiReferenceLayout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: await getResourcePaths("mapi"),
  fallback: false,
});

export const getStaticProps: GetStaticProps<ResourcePageProps> = async ({
  params,
}) => {
  // Extract resource name - the first segment determines which data to load
  const resourceName = Array.isArray(params?.resource)
    ? params.resource[0]
    : params?.resource;

  if (!resourceName) {
    return { notFound: true };
  }

  // All deep paths (methods, schemas, subresources) render the same resource page
  // The page handles scrolling to the correct section based on the URL
  const [sidebarData, resourceData] = await Promise.all([
    getSidebarData("mapi"),
    getSplitResourceData("mapi", resourceName),
  ]);

  if (!resourceData) {
    return { notFound: true };
  }

  return {
    props: {
      sidebarData,
      resourceData,
    },
    revalidate: 3600, // Revalidate every hour
  };
};
