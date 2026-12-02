import { useRouter } from "next/router";
import { PLATFORM_SIDEBAR } from "@/data/sidebars/platformSidebar";
import { USE_CASES_SIDEBAR } from "@/data/sidebars/useCasesSidebar";
import { DEVELOPER_TOOLS_SIDEBAR_CONTENT } from "@/data/sidebars/developerToolsSidebar";
import { SidebarContent, SidebarSection } from "@/data/types";

export function useSidebarContent(): {
  content: SidebarSection[] | SidebarContent[];
} {
  const { asPath } = useRouter();

  if (asPath.startsWith("/use-cases")) {
    return { content: USE_CASES_SIDEBAR };
  }

  if (asPath.startsWith("/developer-tools")) {
    return { content: DEVELOPER_TOOLS_SIDEBAR_CONTENT };
  }

  return { content: PLATFORM_SIDEBAR };
}
