import { useCallback, useId, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Box, Stack } from "@telegraph/layout";
import { Text } from "@telegraph/typography";
import { Check, ChevronDown } from "lucide-react";
import { useDismiss } from "@/hooks/useDismiss";
import {
  REFERENCE_LINKS,
  selectedReferenceLink,
} from "@/components/ui/navTabs";

// On desktop Reference pages, a dropdown at the top of the sidebar switches
// between the API reference, the Management API, and the CLI. On mobile, the
// section dropdown in the menu covers the same choices.
export const ReferenceSwitcher = () => {
  const { asPath } = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  useDismiss(rootRef, isOpen, close);
  const active = selectedReferenceLink(asPath) ?? REFERENCE_LINKS[0];

  return (
    <Box
      mb="4"
      tgphRef={rootRef}
      className="section-switcher reference-switcher md-hidden"
    >
      <button
        type="button"
        className="section-switcher-trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Text as="span" size="2" weight="medium">
          {active.label}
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
          {REFERENCE_LINKS.map((link) => {
            const isActive = link.value === active.value;
            return (
              <li key={link.value} role="none">
                {/* Reference pages load outside the Next.js router */}
                <a
                  href={link.href}
                  role="menuitem"
                  aria-current={isActive ? "page" : undefined}
                  className="section-switcher-link"
                  onClick={() => setIsOpen(false)}
                >
                  <Stack
                    alignItems="center"
                    justifyContent="space-between"
                    py="2"
                    px="3"
                    rounded="2"
                    className="section-switcher-item"
                  >
                    <Text
                      as="span"
                      size="2"
                      weight={isActive ? "medium" : "regular"}
                      color={isActive ? "default" : "gray"}
                    >
                      {link.label}
                    </Text>
                    {isActive && <Check size={16} aria-hidden />}
                  </Stack>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </Box>
  );
};
