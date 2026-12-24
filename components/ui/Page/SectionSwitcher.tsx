import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Box, Stack } from "@telegraph/layout";
import { Text } from "@telegraph/typography";
import { Check, ChevronDown } from "lucide-react";
import { useDismiss } from "@/hooks/useDismiss";
import {
  NAV_TABS,
  NavTab,
  selectedReferenceLink,
  selectedTab,
} from "@/components/ui/navTabs";

// On mobile, the top tabs move into the menu as a dropdown that names the
// current section and lists the others.
export const SectionSwitcher = ({
  onNavigate,
}: {
  onNavigate?: () => void;
}) => {
  const { asPath } = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  useDismiss(rootRef, isOpen, close);

  const activeValue = selectedTab(asPath);
  const activeTab = NAV_TABS.find((tab) => tab.value === activeValue);
  const activeReference =
    activeValue === "reference" ? selectedReferenceLink(asPath) : undefined;
  const currentLabel = activeReference?.label ?? activeTab?.label;

  // Close the list after a navigation.
  useEffect(() => {
    setIsOpen(false);
  }, [asPath]);

  const handleSelect = () => {
    setIsOpen(false);
    onNavigate?.();
  };

  const renderItem = (tab: NavTab, isActive: boolean, isChild = false) => {
    const content = (
      <Stack
        alignItems="center"
        justifyContent="space-between"
        py="2"
        px="3"
        pl={isChild ? "6" : "3"}
        rounded="2"
        className="section-switcher-item"
      >
        <Text
          as="span"
          size="2"
          weight={isActive ? "medium" : "regular"}
          color={isActive ? "default" : "gray"}
        >
          {tab.label}
        </Text>
        {isActive && <Check size={16} aria-hidden />}
      </Stack>
    );

    return (
      <li key={tab.value} role="none">
        {tab.fullPageLoad ? (
          <a
            href={tab.href}
            role="menuitem"
            aria-current={isActive ? "page" : undefined}
            onClick={handleSelect}
            className="section-switcher-link"
          >
            {content}
          </a>
        ) : (
          <Link
            href={tab.href}
            role="menuitem"
            aria-current={isActive ? "page" : undefined}
            onClick={handleSelect}
            className="section-switcher-link"
          >
            {content}
          </Link>
        )}
      </li>
    );
  };

  return (
    <Box mb="4" tgphRef={rootRef} className="section-switcher">
      <button
        type="button"
        className="section-switcher-trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Text as="span" size="2" weight="medium">
          {currentLabel}
        </Text>
        <ChevronDown
          size={16}
          aria-hidden
          style={{
            transform: isOpen ? "rotate(180deg)" : "none",
            transition: "transform 150ms ease",
          }}
        />
      </button>
      {isOpen && (
        <ul id={listId} role="menu" className="section-switcher-list">
          {NAV_TABS.map((tab) =>
            tab.children ? (
              <li key={tab.value} role="none">
                <Text
                  as="span"
                  size="1"
                  color="gray"
                  className="section-switcher-group"
                >
                  {tab.label}
                </Text>
                <ul role="none" className="section-switcher-sublist">
                  {tab.children.map((child) =>
                    renderItem(
                      child,
                      activeReference?.value === child.value,
                      true,
                    ),
                  )}
                </ul>
              </li>
            ) : (
              renderItem(tab, tab.value === activeValue)
            ),
          )}
        </ul>
      )}
    </Box>
  );
};
