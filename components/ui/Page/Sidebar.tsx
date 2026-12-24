import { SidebarContent, SidebarSection } from "@/data/types";
import { debounce } from "@/lib/debounce";
import { Box, Stack, type StackProps } from "@telegraph/layout";
import { Tag } from "@telegraph/tag";
import { useRouter } from "next/router";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  CollapsibleNavItem,
  type CollapsibleNavItemProps,
} from "../CollapsibleNavItem";
import { NavItem } from "../NavItem";
import { usePageContext } from "../Page";
import {
  getHighlightedPath,
  getPagePath,
  highlightResource,
  isPathTheSame,
  isWithinResource,
  stripPrefix,
  stripTrailingSlash,
  updateNavStyles,
  useHighlightedPath,
} from "./helpers";
import { ScrollerBottomGradient } from "./ScrollerBottomGradient";

interface SidebarContextType {
  samePageRouting: boolean;
  // For per-resource pages, this is the base path of the current resource
  // e.g., "/api-reference/users" - used to determine if a link is on the same page
  currentResourcePath?: string;
}

export const SidebarContext = createContext<SidebarContextType>({
  samePageRouting: false,
});

export const useSidebar = () => useContext(SidebarContext);

// A deep link hydrates the resource's HTML before the sidebar selects the
// requested section. Keep the server and initial client render in sync.
function useSidebarPath() {
  const { asPath } = useRouter();
  const { currentResourcePath } = useSidebar();
  const { isPageReady } = usePageContext();
  return !isPageReady && currentResourcePath
    ? currentResourcePath
    : getPagePath(asPath);
}

type SidebarSectionOrContent = SidebarSection | SidebarContent;

type SidebarProps = {
  content: SidebarSectionOrContent[];
  children?: React.ReactNode;
  scrollerRef?: React.RefObject<HTMLDivElement>;
} & StackProps;

function getOpenState(
  pages: SidebarSectionOrContent[],
  slug: string,
  path: string,
) {
  return pages.some((page) => {
    if (isPathTheSame(`${slug}${page.slug}`, path)) {
      return true;
    }
    if ("pages" in page) {
      return getOpenState(page.pages ?? [], `${slug}${page.slug}`, path);
    }
    return false;
  });
}

type ItemProps = {
  section: SidebarSectionOrContent;
  preSlug?: string;
  depth?: number;
  defaultOpen?: boolean;
};

const ItemWithSubpages = ({
  section,
  preSlug = "",
  depth = 0,
  defaultOpen,
}: ItemProps) => {
  const { samePageRouting, currentResourcePath } = useSidebar();
  const pathNoHash = useSidebarPath();
  // Extract basePath from path without hash to avoid "api-reference#section" issues
  const basePath = pathNoHash.split("/")[1];
  const slug = `${preSlug}${section.slug}`;
  const resourceSection = stripPrefix(slug);
  const [initializedOnPath, setInitializedOnPath] = useState(pathNoHash);
  const { isSearchOpen, isPageReady } = usePageContext();
  // Get the highlighted path from external store (for same-page routing)
  const highlightedPath = useHighlightedPath();
  // Use highlighted path if available (scroll-based), otherwise fall back to router path
  const activePath =
    samePageRouting && highlightedPath ? highlightedPath : pathNoHash;

  const [isOpen, setIsOpen] = useState(
    defaultOpen ?? getOpenState(section.pages ?? [], slug, pathNoHash),
  );
  // Set when the reader collapses this section, so scrolling the page doesn't
  // reopen it. Cleared when they reopen it or navigate to a page inside it.
  const isManuallyCollapsedRef = useRef(false);

  const onToggle = (open: boolean) => {
    isManuallyCollapsedRef.current = !open;
    setIsOpen(open);
  };

  // Update isOpen when the path changes
  useEffect(() => {
    // Have to do an initialization check like this so we can control it manually still
    if (pathNoHash !== initializedOnPath) {
      setInitializedOnPath(pathNoHash);
      if (!isOpen) {
        const isDeterminedOpen = getOpenState(
          section.pages ?? [],
          slug,
          pathNoHash,
        );
        const shouldOpen = defaultOpen ?? isDeterminedOpen;
        if (shouldOpen) isManuallyCollapsedRef.current = false;
        setIsOpen(shouldOpen);
      }
    }
  }, [section, slug, pathNoHash, isOpen, defaultOpen, initializedOnPath]);

  useEffect(() => {
    if (!samePageRouting || !isPageReady) return;

    const debouncedHighlight = debounce((path: string) => {
      // Back and Forward change the URL before the new resource has loaded.
      // Ignore scroll restoration on the outgoing page during that interval.
      const pathname = getPagePath(window.location.pathname);
      if (
        currentResourcePath &&
        !isWithinResource(pathname, currentResourcePath)
      ) {
        return;
      }

      // Open the collapsible nav item, unless the reader collapsed it
      if (!isManuallyCollapsedRef.current) {
        setIsOpen(true);
      }
      // This can get triggered when the page moves, but moving the page can highlight a new
      // item and focus it, which breaks keyboard navigation of search.
      // So when the search is open, we skip the focus.
      // Toggling a section re-runs the observer, so we also skip paths that are already
      // highlighted. Otherwise the sidebar scrolls to an item that didn't change.
      if (!isSearchOpen && stripTrailingSlash(path) !== getHighlightedPath()) {
        highlightResource(path);
      }
    }, 300); // The lower the number here, the quicker the highlight, but can get laggy if too low

    function getObserver() {
      return new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const resourcePath =
              entry.target.getAttribute("data-resource-path")!;
            if (entry.isIntersecting) {
              debouncedHighlight(`/${basePath}${resourcePath}`);
            }
          });
        },
        {
          // Use a small threshold so we detect as soon as a section enters the zone
          threshold: 0.25,
          // Shrink detection to top ~50% of viewport using negative bottom margin
          // This prevents sections below the current reading position from being detected
          rootMargin: "0px 0px -50% 0px",
        },
      );
    }

    const observer: IntersectionObserver | null = getObserver();
    document
      .querySelectorAll(`section[data-resource-path^="${resourceSection}"]`)
      .forEach((element) => {
        observer?.observe(element);
      });

    // Cleanup observer on unmount
    return () => {
      observer?.disconnect();
      debouncedHighlight.cancel();
    };
  }, [
    basePath,
    currentResourcePath,
    resourceSection,
    pathNoHash,
    isSearchOpen,
    samePageRouting,
    isPageReady,
  ]);

  // Depth-0 collapsibles use px="3" to match top-level NavItems (MenuItem
  // defaults to px="2", which leaves non-dropdown labels ~4px further right).
  const depthAdjustedCollapsibleNavItemProps: Partial<CollapsibleNavItemProps> =
    depth === 0
      ? {
          px: "3",
        }
      : {
          pl: "1",
          color: "gray",
        };

  return (
    <CollapsibleNavItem
      {...depthAdjustedCollapsibleNavItemProps}
      label={section.title ?? section.slug}
      isBeta={section?.isBeta}
      isLegacy={section?.isLegacy}
      isOpen={isOpen}
      setIsOpen={onToggle}
    >
      {(section.pages ?? []).map((page, index) => {
        if (page?.pages?.length > 0) {
          return (
            <Item
              key={index + page.slug}
              section={page}
              preSlug={slug}
              depth={depth + 1}
            />
          );
        }

        const href = `${slug}${page.slug}`;
        const isActive = isPathTheSame(href, activePath);

        return (
          <Box key={index + page.slug}>
            <NavItem href={href} isActive={isActive}>
              {page.title}
              {page.isBeta && (
                <Tag color="blue" ml="2" size="0">
                  Beta
                </Tag>
              )}
              {page.isLegacy && (
                <Tag color="yellow" ml="2" size="0">
                  Legacy
                </Tag>
              )}
            </NavItem>
          </Box>
        );
      })}
    </CollapsibleNavItem>
  );
};

const Item = ({ section, preSlug = "", depth = 0, defaultOpen }: ItemProps) => {
  const { samePageRouting } = useSidebar();
  const highlightedPath = useHighlightedPath();
  const pathNoHash = useSidebarPath();
  const activePath =
    samePageRouting && highlightedPath ? highlightedPath : pathNoHash;
  const slug = `${preSlug}${section.slug}`;

  if ("pages" in section) {
    return (
      <ItemWithSubpages
        section={section}
        preSlug={preSlug}
        depth={depth}
        defaultOpen={defaultOpen}
      />
    );
  }

  return (
    <NavItem
      href={slug}
      isActive={isPathTheSame(slug, activePath)}
      containerProps={{ px: "3" }}
      style={{ "--color": "var(--tgph-gray-12)" }}
      className="nav-item--top-level"
    >
      {section.title}
      {section.isBeta && (
        <Tag color="blue" ml="2" size="0">
          Beta
        </Tag>
      )}
      {section.isLegacy && (
        <Tag color="yellow" ml="2" size="0">
          Legacy
        </Tag>
      )}
    </NavItem>
  );
};

const Section = ({ section }: { section: SidebarSectionOrContent }) => {
  return (
    <Stack
      direction="column"
      key={`${section.slug}:${section.title}`}
      mb="1"
      data-sidebar-section
    >
      <Box>
        <Item section={section} defaultOpen={section?.sidebarMenuDefaultOpen} />
      </Box>
    </Stack>
  );
};

const FullLayout = ({ children, scrollerRef }: SidebarProps) => {
  return (
    <Box h="full" w="full" className="md-hidden">
      <Box
        data-sidebar-wrapper
        as="aside"
        width="64"
        position="fixed"
        bottom="0"
        pr="3"
        pl="3"
        pt="3"
        pb="3"
        style={{
          height: "calc(100vh - var(--header-height))",
          top: "var(--header-height)",
        }}
        h="full"
      >
        {scrollerRef && (
          <ScrollerBottomGradient
            scrollerRef={scrollerRef}
            managePadding={false}
            gradientProps={{
              px: "4",
              height: "48",
            }}
          />
        )}
        {children}
      </Box>
    </Box>
  );
};

const ScrollContainer = ({ children, scrollerRef, ...props }: SidebarProps) => {
  const basePath = useSidebarPath();

  // If we have a tall sidebar, we want to scroll the nav item into view when the page loads
  useEffect(() => {
    updateNavStyles(basePath);
  }, [basePath]);

  return (
    <Stack<"div">
      flexDirection="column"
      data-sidebar-content
      h="full"
      tgphRef={scrollerRef}
      pb="12"
      px="0"
      {...props}
      style={{ overflowY: "auto", ...props?.style }}
    >
      {children}
    </Stack>
  );
};

const Sidebar = Object.assign({
  Section,
  FullLayout,
  ScrollContainer,
});

export { Sidebar };
