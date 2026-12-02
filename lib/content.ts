import { SdkSpecificContent } from "@/data/sidebars/inAppSidebar";
import { SidebarContent, SidebarPage, SidebarSection } from "../data/types";

// Converts a Next.js asPath (e.g. "/workflows/overview?x=1#hash") to path segments
export const asPathToPaths = (asPath: string): string[] =>
  asPath.split("#")[0].split("?")[0].split("/").filter(Boolean);

// Resolve path segments from the router for sidebar/adjacent-page lookups.
// Always use asPath — on the root [...slug] catch-all, client-side navigations
// can leave router.query.slug set to the /_next/data/... JSON fetch path
// (e.g. ["_next", "data", "<buildId>", "concepts", "workflows.json"]) instead
// of the real page slug. asPath stays correct across those transitions.
export const getPathsFromRouter = (router: { asPath: string }): string[] =>
  asPathToPaths(router.asPath);

// TODO: Make this generic. This is a hack right now and it won't work for arbitrary paths.
export function getInAppSidebar(
  paths: string[],
  allSidebarContent: SidebarSection[],
  selectedSdkContent: SdkSpecificContent,
) {
  if (!paths.includes(selectedSdkContent.value)) {
    return getSidebarInfo(paths, allSidebarContent);
  }

  // Resolve adjacent pages from the full sidebar so SDK-specific pages get
  // next/previous navigation as well as breadcrumbs.
  const { prevPage, nextPage } = getSidebarInfo(paths, allSidebarContent);

  // Get the deepest page that matches the paths
  const { section, page } = depthFirstSidebarInfo(paths, allSidebarContent);

  return {
    breadcrumbs: [
      {
        slug: "in-app-ui",
        title: "In-App UI",
        path: "/in-app-ui",
      },
      {
        slug: `/in-app-ui/${selectedSdkContent.value}`,
        title: selectedSdkContent.title,
        path: `/in-app-ui/${selectedSdkContent.value}`,
      },
      ...(section?.slug && section?.title
        ? [{ slug: section.slug, title: section.title, path: section.slug }]
        : []),
      ...(section?.slug && page?.slug && page?.title
        ? [
            {
              slug: `${section.slug}${page.slug}`,
              title: page.title,
              path: `${section.slug}${page.slug}`,
            },
          ]
        : []),
    ],
    prevPage,
    nextPage,
  };
}

export function depthFirstSidebarInfo(
  paths: string[],
  sidebarContent: SidebarSection[],
) {
  const slug = `/${paths.join("/")}`;

  // Initialize result variables
  let matchingSection: SidebarSection | undefined;
  let matchingPage: SidebarPage | undefined;

  // Helper function to recursively search sections
  function searchSections(
    sections: SidebarSection[],
    currentPath: string = "",
  ) {
    for (const section of sections) {
      const sectionPath = `${currentPath}${section.slug}`;

      // Add this section's pages to flattened list
      if (section.pages) {
        for (const page of section.pages) {
          const pagePath = `${sectionPath}${page.slug}`;

          if (pagePath === slug) {
            matchingSection = section;
            matchingPage = page;
            return;
          }

          // Recurse into nested pages if they exist
          if ("pages" in page && page.pages) {
            searchSections([{ ...page, slug: pagePath } as SidebarSection], "");
          }
        }
      }

      // Check if this section matches the target slug
      if (sectionPath === slug) {
        matchingSection = section;
        return;
      }
    }
  }

  // Start the search
  searchSections(sidebarContent);

  return {
    section: matchingSection,
    page: matchingPage,
  };
}

// Finds a page in sidebar content, searching through empty-slug groups
// that serve as visual-only sidebar groupings without affecting URL paths.
const findInSidebarContent = (
  content: (SidebarSection | SidebarPage | SidebarContent)[],
  predicate: (s: SidebarSection | SidebarPage | SidebarContent) => boolean,
): SidebarSection | SidebarPage | SidebarContent | undefined => {
  for (const item of content) {
    if (predicate(item)) return item;
    if (item.slug === "" && "pages" in item && item.pages) {
      const found = item.pages.find(predicate);
      if (found) return found;
    }
  }
  return undefined;
};

// Sidebars whose sections use full slugs (for example, the Use cases sidebar's
// "/use-cases/transactional" section, or the Platform sidebar's "/workflows"
// section with a nested "/triggering" group) can't be resolved one URL segment
// at a time. This returns the breadcrumb trail for a page by matching its full
// path: the section, any nested groups, and the page. It returns undefined when
// no section's slug plus page slugs add up to the path, and the caller falls
// back to walking URL segments.
const findPageTrail = (
  fullSidebarContent: SidebarSection[] | SidebarContent[],
  fullPath: string,
): SidebarPage[] | undefined => {
  const search = (
    pages: SidebarSection["pages"],
    prefix: string,
  ): SidebarPage[] | undefined => {
    for (const page of pages ?? []) {
      const pagePath = `${prefix}${page.slug}`;
      if ("pages" in page && page.pages) {
        const nested = search(page.pages, pagePath);
        if (nested) {
          const firstChild = page.pages[0];
          return [
            {
              slug: page.slug,
              title: page.title,
              path: `${pagePath}${firstChild?.slug ?? ""}`,
            },
            ...nested,
          ];
        }
      } else if (pagePath === fullPath) {
        return [{ slug: page.slug, title: page.title, path: pagePath }];
      }
    }
    return undefined;
  };

  for (const section of fullSidebarContent) {
    if (!("pages" in section) || !section.pages || !section.title) {
      continue;
    }
    const trail = search(section.pages, section.slug);
    if (trail) {
      const firstPage = section.pages[0];
      const sectionCrumb: SidebarPage = {
        slug: section.slug,
        title: section.title,
        path: `${section.slug}${firstPage?.slug ?? ""}`,
      };
      return [sectionCrumb, ...trail];
    }
  }
  return undefined;
};

// Returns the breadcrumbs and adjacent pages in the sidebar given a path
export const getSidebarInfo = (
  paths: string[],
  fullSidebarContent: SidebarSection[] | SidebarContent[],
  parentSection?: SidebarContent,
) => {
  // Set up return data
  let breadcrumbs: SidebarPage[] = [];
  let prevPage: SidebarPage | undefined = undefined;
  let nextPage: SidebarPage | undefined = undefined;

  // Set up temporary data for the search
  let sidebarContent: (SidebarSection | SidebarPage | SidebarContent)[] =
    fullSidebarContent;
  let path = "";

  //If there is a parent section, add it to the breadcrumbs as the first item
  if (parentSection) {
    breadcrumbs.push({
      slug: parentSection.slug,
      title: parentSection.title,
      path: parentSection.slug,
    });
  }

  const groupedTrail = findPageTrail(fullSidebarContent, `/${paths.join("/")}`);
  if (groupedTrail) {
    breadcrumbs.push(...groupedTrail);
  }

  // Iterate over each path segment and traverse the sidebar
  // by finding the correct sections and pages
  for (let i = 0; !groupedTrail && i < paths.length; i++) {
    const slug = paths[i];

    // Traverse sidebar to find section or page
    let breadcrumbPath = path + `/${slug}`;

    // Match the full path to handle sidebar content that's not nested
    const section = findInSidebarContent(
      sidebarContent,
      (s) => s.slug === breadcrumbPath || s.slug === `/${slug}`,
    );

    // If the current breadcrumb is a section (e.g. 'Getting Started'), add the first page to the path
    if (section && "pages" in section && section?.pages) {
      breadcrumbPath += section.pages[0].slug;
    }

    if (section) {
      breadcrumbs.push({
        slug,
        title: section?.title ?? "",
        path: breadcrumbPath,
      });
    }

    // Update temporary variables for the next segment search
    sidebarContent =
      section && "pages" in section ? section.pages ?? [] : sidebarContent;

    path += `/${slug}`;
  }

  // Flatten the sidebar tree and get the previous and next pages
  const flatSidebar = flattenSidebar(fullSidebarContent);
  const flatIndex = flatSidebar.findIndex(
    (page) => page.path === `/${paths.join("/")}`,
  );

  // flatIndex is -1 when the current path is not in the sidebar (including when
  // paths is empty because router.query is not ready). Guard against treating
  // -1 as a valid index, which would incorrectly set nextPage to the first item.
  if (flatIndex >= 0) {
    if (flatIndex > 0) {
      prevPage = flatSidebar[flatIndex - 1];
    }

    if (flatIndex < flatSidebar.length - 1) {
      nextPage = flatSidebar[flatIndex + 1];
    }
  }

  return {
    breadcrumbs,
    prevPage,
    nextPage,
  };
};

const flattenSidebar = (
  sidebarContent: SidebarSection[] | SidebarContent[],
): SidebarPage[] => {
  let flatSidebar: SidebarPage[] = [];

  for (const section of sidebarContent) {
    if ("pages" in section) {
      flatSidebar = flatSidebar.concat(
        flattenPages(section.pages ?? [], section.slug),
      );
    } else {
      flatSidebar.push({
        title: section.title,
        slug: section.slug,
        path: section.slug,
      });
    }
  }

  return flatSidebar;
};

const flattenPages = (
  pages: SidebarSection["pages"],
  path: string,
): SidebarPage[] => {
  let flatPages: SidebarPage[] = [];

  for (const page of pages ?? []) {
    if ("pages" in page && page.pages) {
      flatPages = flatPages.concat(flattenPages(page.pages, path + page.slug));
    } else {
      flatPages.push({
        title: page.title,
        slug: page.slug,
        path: path + page.slug,
      });
    }
  }

  return flatPages;
};
