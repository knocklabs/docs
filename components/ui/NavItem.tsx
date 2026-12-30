import Link from "next/link";
import {
  highlightResource,
  isWithinResource,
  stripTrailingSlash,
  updateNavStyles,
} from "./Page/helpers";
import { useSidebar } from "./Page/Sidebar";
import { useMobileSidebar } from "./Page/MobileSidebar";

type NavItemProps = {
  href: string;
  isActive: boolean;
  children: React.ReactNode;
  isTopLevel?: boolean;
};

// Styled in styles/repeated.css. Telegraph components would repeat their
// styles inline on every link.
const NavItem = ({
  href,
  isActive,
  children,
  isTopLevel = false,
}: NavItemProps) => {
  const { samePageRouting, currentResourcePath } = useSidebar();
  const { isOpen: isMobileSidebarOpen, closeSidebar: closeMobileSidebar } =
    useMobileSidebar();

  const shouldUseSamePageRouting =
    samePageRouting &&
    currentResourcePath &&
    isWithinResource(href, currentResourcePath);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (shouldUseSamePageRouting) {
      e.preventDefault();
      highlightResource(href, { moveToItem: true });
    } else {
      updateNavStyles(href);
    }
    if (isMobileSidebarOpen) {
      closeMobileSidebar();
    }
  };

  return (
    <Link
      className={isTopLevel ? "nav-item nav-item--top-level" : "nav-item"}
      data-active={isActive}
      data-resource-path={stripTrailingSlash(href)}
      prefetch={false}
      href={stripTrailingSlash(href)}
      onClick={onClick}
    >
      <span>{children}</span>
    </Link>
  );
};

export { NavItem };
