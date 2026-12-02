import { Button } from "@telegraph/button";
import { Box, Stack } from "@telegraph/layout";
import { Search, X } from "lucide-react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Autocomplete from "@/components/ui/Autocomplete";

// On small screens, search collapses to an icon in the header. Tapping it
// opens a full-width search row under the header and focuses the input.
const useMobileSearch = () => {
  const [isOpen, setIsOpen] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const { asPath } = useRouter();

  // Close after a search result takes the reader to another page.
  useEffect(() => {
    setIsOpen(false);
  }, [asPath]);

  const open = () => {
    // Render the row synchronously so the input can be focused inside the
    // tap handler, which is what makes iOS raise the keyboard.
    flushSync(() => setIsOpen(true));
    rowRef.current?.querySelector("input")?.focus();
  };

  return { isOpen, open, close: () => setIsOpen(false), rowRef };
};

type MobileSearchState = ReturnType<typeof useMobileSearch>;

const MobileSearchButton = ({ search }: { search: MobileSearchState }) => (
  <Box className="md-visible">
    <Button
      variant="ghost"
      size="1"
      color="gray"
      onClick={search.isOpen ? search.close : search.open}
      icon={{ icon: Search, "aria-hidden": true }}
      aria-label="Search the docs"
      aria-expanded={search.isOpen}
      aria-controls="mobile-search-row"
      title="Search"
    />
  </Box>
);

const MobileSearchRow = ({ search }: { search: MobileSearchState }) => {
  // The row stays mounted while closed so the search input already exists
  // when the icon is tapped and can take focus straight away.
  return (
    <Stack
      id="mobile-search-row"
      className="mobile-search-row"
      data-open={search.isOpen ? "" : undefined}
      aria-hidden={!search.isOpen}
      direction="row"
      alignItems="center"
      gap="2"
      px="4"
      pb="3"
      tgphRef={search.rowRef}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Escape") search.close();
      }}
    >
      <Box
        className="mobile-search-field"
        w="full"
        p="1"
        border="px"
        borderColor="gray-6"
        borderRadius="4"
        style={{ minWidth: 0 }}
      >
        <Autocomplete />
      </Box>
      <Button
        variant="ghost"
        size="1"
        color="gray"
        onClick={search.close}
        icon={{ icon: X, "aria-hidden": true }}
        aria-label="Close search"
        title="Close search"
      />
    </Stack>
  );
};

export { useMobileSearch, MobileSearchButton, MobileSearchRow };
