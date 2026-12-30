import { useRouter } from "next/router";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { debounce } from "@/lib/debounce";

// Store for the current highlighted path
let currentHighlightedPath: string | null = null;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((callback) => callback());
}

function subscribe(callback: () => void) {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
}

export function getHighlightedPath() {
  return currentHighlightedPath;
}

function getServerSnapshot() {
  return null;
}

/**
 * Hook to get the current highlighted path, updated by scroll-based highlighting.
 * This stays in sync with URL changes from replaceState.
 */
export function useHighlightedPath() {
  return useSyncExternalStore(subscribe, getHighlightedPath, getServerSnapshot);
}

// Next can encode the $ in $shared. Section IDs use the literal resource name.
export const getPagePath = (asPath: string) =>
  asPath.split(/[?#]/)[0].replace(/%24/g, "$");

export const isWithinResource = (path: string, resource: string) =>
  path === resource || path.startsWith(resource + "/");

export const stripPrefix = (path: string) => {
  return path.replace(/^\/[^/]+/, "");
};

export const stripTrailingSlash = (path: string) => {
  return path.replace(/\/$/, "");
};

export const isPathTheSame = (path1: string, path2: string) => {
  // Strip hash fragments and trailing slashes before comparing
  // This prevents hydration mismatches since server doesn't see hash fragments
  const normalize = (path: string) => path.split("#")[0].replace(/\/$/, "");
  return normalize(path1) === normalize(path2);
};

// This is the main function that coordinates the synchronization between the sidebar and the content
export const highlightResource = (
  resourceUrl: string,
  {
    moveToItem = false,
  }: {
    moveToItem?: boolean;
  } = {},
) => {
  const resourceUrlNoTrailingSlash = stripTrailingSlash(resourceUrl);

  // Update the highlighted path store - this notifies React components
  currentHighlightedPath = resourceUrlNoTrailingSlash;
  notifySubscribers();

  // Update the nav styles
  updateNavStyles(resourceUrlNoTrailingSlash);

  if (moveToItem) {
    const pathNoPrefix = stripPrefix(resourceUrl);
    const pathNoTrailingSlash = stripTrailingSlash(pathNoPrefix);
    const newActiveItem: HTMLAnchorElement | null = document.querySelector(
      `[data-content-body] [data-resource-path='${pathNoTrailingSlash}']`,
    );

    // Scroll to the content on the page
    if (newActiveItem) {
      scrollToElementWithPadding(document, newActiveItem);

      newActiveItem.focus();
    }
  }

  // Preserve Next's history entry so Back still works after changing sections.
  if (resourceUrl && getPagePath(window.location.pathname) !== resourceUrl) {
    window.history.replaceState(
      { ...window.history.state, as: resourceUrl },
      "",
      resourceUrl,
    );
  }
};

// Create a debounced scroll function
const debouncedScrollIntoView = debounce((element: HTMLElement) => {
  element.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}, 250);

// Load the nav elements into memory so we don't have to query the DOM every time
let allNavElements: HTMLAnchorElement[];
let lastPage: string;
let screenSizeSavedOn: number;

export const updateNavStyles = (resourceUrl: string) => {
  const viewportWidth = window.innerWidth;
  const targetMobileNav = viewportWidth < 768;
  const targetNav = targetMobileNav
    ? "[data-mobile-sidebar]"
    : "[data-sidebar-wrapper]";

  // Loads the current page's nav elements into memory so we don't have to query the DOM every time
  const currentPage = window.location.pathname.split("/")[1];
  if (
    currentPage !== lastPage ||
    // The mobile sidebar renders on first open, so an earlier query found nothing
    !allNavElements?.[0]?.isConnected ||
    screenSizeSavedOn !== viewportWidth
  ) {
    screenSizeSavedOn = viewportWidth;
    lastPage = currentPage;
    allNavElements = Array.from(
      document.querySelectorAll(`${targetNav} a[data-resource-path]`),
    );
  }

  // Scroll the nav item into view
  const navElements: HTMLAnchorElement[] = allNavElements.filter(
    (element) => element.dataset.resourcePath === resourceUrl,
  );

  if (navElements.length > 0) {
    navElements.forEach((element) => {
      element.dataset.active = "true";

      // Use the debounced function
      debouncedScrollIntoView(element);
    });
  }

  // Remove the styling from any previous active nav items
  const activeElements: HTMLAnchorElement[] = Array.from(
    document.querySelectorAll(`${targetNav} [data-active='true']`),
  );

  // Remove the styling from any previous active nav items
  activeElements.forEach((element) => {
    if (element.dataset.resourcePath !== resourceUrl) {
      element.dataset.active = "false";
    }
  });
};

// Jiggle is an option that jiggles the scroll a little to trigger the sidebar to open
const scrollToElementWithPadding = (
  document: Document,
  element: Element,
  { jiggle = true }: { jiggle?: boolean } = {},
) => {
  const topPadding =
    parseInt(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--top-padding",
      ),
      10,
    ) || 0;
  const elementRect = element.getBoundingClientRect();
  // Calculate scroll position relative to the current scroll, adjusted for padding.
  const targetScrollY = window.pageYOffset + elementRect.top - topPadding;

  // Use 'instant' for immediate jump on load, respecting user agent settings for motion if any.
  // Prevents any interruption with the Sidebar scroll events
  window.scrollTo({ top: targetScrollY, behavior: "instant" });

  // Hack to jiggle the scroll a little with smooth scroll to trigger the sidebar to open
  if (jiggle) {
    setTimeout(() => {
      window.scrollTo({ top: targetScrollY + 1, behavior: "smooth" });
    }, 10);
  }
};

/**
 * Our API reference pages are long and take time to lay out
 * This hook waits until the page height is stable before returning true
 * This allows other functions to wait for the page to be ready before running
 */
const useIsPageReady = (enabled: boolean) => {
  // Next can reuse the layout across resources. Wait for the new page's
  // sections to settle before scrolling or observing the active section.
  const [readyPath, setReadyPath] = useState<string | null>(null);
  const { asPath } = useRouter();

  useLayoutEffect(() => {
    if (!enabled) return;
    let prevHeight = document.body.scrollHeight;
    let stableCount = 0;
    const maxStableChecks = 3; // Require 3 consecutive stable measurements
    const interval = setInterval(() => {
      const currentHeight = document.body.scrollHeight;
      if (currentHeight === prevHeight) {
        stableCount += 1;
        if (stableCount >= maxStableChecks) {
          clearInterval(interval);
          setReadyPath(asPath);
        }
      } else {
        stableCount = 0;
        prevHeight = currentHeight;
      }
    }, 50);

    // Cleanup on unmount or dependency change
    return () => clearInterval(interval);
  }, [asPath, enabled]);

  return enabled && readyPath === asPath;
};

export const useInitialScrollState = (enabled: boolean) => {
  const router = useRouter();
  const isReady = useIsPageReady(enabled);
  const basePath = router.pathname.split("/")[1];

  useLayoutEffect(() => {
    if (!isReady) return;
    const path = getPagePath(router.asPath);
    const resourcePath = path.replace(`/${basePath}`, "");

    // A client-side navigation can reuse the previous page's sidebar.
    currentHighlightedPath = path;
    notifySubscribers();

    // Count path segments to determine if this is a deep link
    // e.g., "/users" = 1 segment (resource root), "/users/list" = 2 segments (deep link)
    // Only scroll to content for deep links, not resource root pages
    const segments = resourcePath.split("/").filter(Boolean);
    const isResourceRoot = segments.length <= 1;

    if (isResourceRoot) {
      // At resource root, don't scroll - let page load naturally at top
      return;
    }

    const element = document.querySelector(
      `[data-resource-path="${resourcePath}"]`,
    );
    if (element) {
      scrollToElementWithPadding(document, element, { jiggle: false });
    }
  }, [router.asPath, basePath, isReady]);

  return isReady;
};
