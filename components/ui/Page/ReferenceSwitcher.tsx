import { useRouter } from "next/router";
import { Box, Stack } from "@telegraph/layout";
import { Select } from "@telegraph/select";
import { Braces, Settings2, SquareTerminal } from "lucide-react";
import {
  REFERENCE_LINKS,
  selectedReferenceLink,
} from "@/components/ui/navTabs";

const REFERENCE_ICONS: Record<string, React.ReactNode> = {
  "api-reference": <Braces size={14} aria-hidden />,
  "mapi-reference": <Settings2 size={14} aria-hidden />,
  "cli-reference": <SquareTerminal size={14} aria-hidden />,
};

// On desktop Reference pages, a select at the top of the sidebar switches
// between the API reference, the Management API, and the CLI. It uses the
// same select as the In-app UI SDK picker. On mobile, the section dropdown in
// the menu covers the same choices.
export const ReferenceSwitcher = () => {
  const { asPath } = useRouter();
  const active = selectedReferenceLink(asPath) ?? REFERENCE_LINKS[0];

  const handleChange = (value: string) => {
    const link = REFERENCE_LINKS.find((item) => item.value === value);
    // Reference pages load outside the Next.js router
    if (link && link.value !== active.value) {
      window.location.assign(link.href);
    }
  };

  return (
    <Box mb="4" className="reference-switcher md-hidden">
      <Select.Root value={active.value} onValueChange={handleChange} size="2">
        {REFERENCE_LINKS.map((link) => (
          <Select.Option key={link.value} value={link.value}>
            <Stack direction="row" gap="2" alignItems="center">
              {REFERENCE_ICONS[link.value]}
              {link.label}
            </Stack>
          </Select.Option>
        ))}
      </Select.Root>
    </Box>
  );
};
