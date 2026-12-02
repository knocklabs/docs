import { useRouter } from "next/router";
import { PLATFORM_SIDEBAR } from "@/data/sidebars/platformSidebar";
import {
  USE_CASES_SIDEBAR,
  parentSection as USE_CASES_SECTION,
} from "@/data/sidebars/useCasesSidebar";
import {
  DEVELOPER_TOOLS_SIDEBAR_CONTENT,
  parentSection as DEVELOPER_TOOLS_SECTION,
} from "@/data/sidebars/developerToolsSidebar";
import { SidebarContent, SidebarSection } from "@/data/types";

export function useSidebarContent(): {
  content: SidebarSection[] | SidebarContent[];
  parentSection: SidebarContent | undefined;
} {
  const { asPath } = useRouter();

  // Tutorials are recipes in the Use cases tab, so both paths share its sidebar.
  if (asPath.startsWith("/use-cases") || asPath.startsWith("/tutorials")) {
    return { content: USE_CASES_SIDEBAR, parentSection: USE_CASES_SECTION };
  }

  if (asPath.startsWith("/developer-tools")) {
    return {
      content: DEVELOPER_TOOLS_SIDEBAR_CONTENT,
      parentSection: DEVELOPER_TOOLS_SECTION,
    };
  }

  return {
    content: PLATFORM_SIDEBAR,
    parentSection: {
      slug: "/platform",
      title: "Platform",
    },
  };
}
