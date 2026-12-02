import { Button } from "@telegraph/button";
import { Box, Stack } from "@telegraph/layout";
import { Tabs } from "@telegraph/tabs";
import { Text } from "@telegraph/typography";
import Link from "next/link";
import { useRouter } from "next/router";
import Autocomplete from "@/components/ui/Autocomplete";
import AskAiButton from "@/components/ui/AskAiButton";
import { KnockWordmark } from "@/components/ui/KnockWordmark";
import {
  MobileSearchButton,
  MobileSearchRow,
  useMobileSearch,
} from "@/components/ui/MobileSearch";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import {
  NAV_TABS,
  REFERENCE_LINKS,
  selectedTab,
} from "@/components/ui/navTabs";

type PageHeaderProps = {
  mobileSidebar?: React.ReactNode;
  skipHighlight?: boolean;
};

const PageHeader = ({ skipHighlight, mobileSidebar }: PageHeaderProps) => {
  const { asPath } = useRouter();
  const mobileSearch = useMobileSearch();

  return (
    <Box
      data-header
      direction="column"
      bg="surface-1"
      borderBottomWidth="px"
      borderColor="gray-4"
      position="sticky"
      top="0"
      zIndex="sticky"
    >
      <Box>
        <Stack
          w="full"
          p="4"
          alignItems="center"
          justifyContent="space-between"
          gap="1"
          style={{ position: "relative" }}
        >
          {/* Left section: Logo */}
          <Stack direction="row" alignItems="flex-end" style={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="flex-end" pb="1">
              <Box as={Link} href="/" display="block" ml="1_5" mr="2">
                <KnockWordmark width={67} />
              </Box>
              <Text as="span" style={{ lineHeight: "1", marginBottom: "2px" }}>
                Docs
              </Text>
            </Stack>
          </Stack>
          {/* Center section: Search + Ask AI (desktop only, centered) */}
          <Stack
            className="md-hidden"
            direction="row"
            alignItems="center"
            gap="1"
            style={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 100,
            }}
            // Style the search + ask ai button to be a box with a border
            p="1"
            border="px"
            borderColor="gray-6"
            borderRadius="4"
          >
            <Autocomplete />
            <AskAiButton />
          </Stack>
          {/* Right section: Nav buttons (desktop only) */}
          <Stack
            marginLeft="auto"
            gap="2"
            className="md-hidden"
            direction="row"
            alignItems="center"
            style={{ flexShrink: 0 }}
          >
            <ThemeSwitcher />
            <Button
              as={Link}
              href="mailto:support@knock.app?subject=Support%20request"
              size="1"
              variant="ghost"
              color="gray"
            >
              Contact support
            </Button>
            <Button
              as={Link}
              href="https://dashboard.knock.app/login"
              size="1"
              variant="outline"
            >
              Log in
            </Button>
            <Button
              as={Link}
              href="https://dashboard.knock.app/signup"
              size="1"
              variant="solid"
              color="accent"
            >
              Get started
            </Button>
          </Stack>
          {/* Right section: Search icon + theme (mobile only) */}
          <Stack
            className="md-visible-flex"
            direction="row"
            alignItems="center"
            gap="1"
            marginLeft="auto"
            mr="2"
          >
            <MobileSearchButton search={mobileSearch} />
            <ThemeSwitcher />
          </Stack>
          {mobileSidebar}
        </Stack>
        <MobileSearchRow search={mobileSearch} />
        <Tabs
          value={skipHighlight ? "" : selectedTab(asPath)}
          className="main-header-tabs"
          style={{ overflowX: "auto" }}
        >
          <Tabs.List mb="0" px="4">
            {NAV_TABS.map((tab) =>
              tab.fullPageLoad ? (
                <Tabs.Tab
                  key={tab.value}
                  value={tab.value}
                  as="a"
                  href={tab.href}
                >
                  {tab.label}
                </Tabs.Tab>
              ) : (
                <Tabs.Tab
                  key={tab.value}
                  value={tab.value}
                  as={Link}
                  href={tab.href}
                >
                  {tab.label}
                </Tabs.Tab>
              ),
            )}
          </Tabs.List>
        </Tabs>
        {!skipHighlight && selectedTab(asPath) === "reference" && (
          <Stack
            as="nav"
            aria-label="Reference"
            className="reference-subnav"
            direction="row"
            gap="4"
            px="6"
            py="2"
            borderTopWidth="px"
            borderColor="gray-4"
            style={{ overflowX: "auto" }}
          >
            {REFERENCE_LINKS.map((link) => {
              const isActive = asPath.startsWith(link.prefix);
              return (
                <Text
                  key={link.href}
                  as="a"
                  href={link.href}
                  size="1"
                  weight={isActive ? "medium" : "regular"}
                  color={isActive ? "default" : "gray"}
                  aria-current={isActive ? "page" : undefined}
                  style={{ whiteSpace: "nowrap", textDecoration: "none" }}
                >
                  {link.label}
                </Text>
              );
            })}
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export { PageHeader };
