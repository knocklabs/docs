import { SidebarPage } from "@/data/types";
import { SidebarSection } from "@/data/types";
import { Icon } from "@telegraph/icon";
import { Stack } from "@telegraph/layout";
import { Text } from "@telegraph/typography";
import { ChevronRight } from "lucide-react";

type BreadcrumbsProps = {
  pages: (SidebarPage | SidebarSection)[];
};

const Breadcrumbs = ({ pages }: BreadcrumbsProps) => {
  // A single crumb only repeats the page's own title, so skip it.
  if (!pages || pages.length < 2) return null;
  return (
    <Stack
      as="nav"
      aria-label="Breadcrumb"
      direction="row"
      alignItems="center"
      gap="1"
      w="full"
      style={{ overflowX: "auto" }}
    >
      {pages.map((path, index) => (
        <Stack direction="row" alignItems="center" key={index}>
          {path.slug && !path.title ? (
            <Text as="span" size="2" color="gray">
              {path.slug}
            </Text>
          ) : (
            // <Link href={path.slug}>
            <Text
              as="span"
              size="2"
              color="gray"
              style={{
                textWrap: "nowrap",
              }}
            >
              {path.title}
            </Text>
            // </Link>
          )}
          {index !== pages.length - 1 && (
            <Icon
              icon={ChevronRight}
              aria-hidden
              size="1"
              color="gray"
              ml="1"
            />
          )}
        </Stack>
      ))}
    </Stack>
  );
};

export { Breadcrumbs };
