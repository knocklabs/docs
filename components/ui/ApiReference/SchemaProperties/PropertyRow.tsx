import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { highlightResource } from "@/components/ui/Page/helpers";
import Markdown from "react-markdown";
import { MDX_COMPONENTS } from "@/lib/mdxComponents";

// Styled in styles/repeated.css. A reference page has hundreds of rows, and
// Telegraph components would repeat their styles inline on each one.

const Header = ({ children }) => (
  <div className="property-header">{children}</div>
);

const Wrapper = ({ children }) => (
  <div className="property-rows">{children}</div>
);

const Container = ({ children }) => (
  <div className="property-row">{children}</div>
);

const Name = ({
  children,
  href,
}: {
  children: React.ReactNode;
  href?: string;
}) => {
  const name = <span className="property-name">{children}</span>;

  // Plain navigation, unlike `Type`: content pages share a base path
  // without sharing a page, so intercepting with `highlightResource`
  // would swallow cross-page links like `/integrations/overview#sandbox-mode`
  return href ? (
    <Link className="property-link" href={href}>
      {name}
    </Link>
  ) : (
    name
  );
};

const Types = ({ children }) => (
  <div className="property-types">{children}</div>
);

const Type = ({
  children,
  href,
}: {
  children: React.ReactNode;
  href?: string;
}) => {
  if (href) {
    const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      try {
        const targetUrl = new URL(href, window.location.href);

        // Let browser handle non-http(s) protocols (mailto:, tel:, etc.)
        if (targetUrl.protocol !== "http:" && targetUrl.protocol !== "https:") {
          return;
        }

        const currentUrl = new URL(window.location.href);

        // Different origin → allow normal navigation
        if (targetUrl.origin !== currentUrl.origin) {
          return;
        }

        // Compare base path (first segment after "/")
        const currentBasePath = currentUrl.pathname.split("/")[1] || "";
        const targetBasePath = targetUrl.pathname.split("/")[1] || "";

        if (currentBasePath !== targetBasePath) {
          return;
        }

        // Same origin and base path → intercept and highlight
        e.preventDefault();
        const resource = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
        highlightResource(resource, { moveToItem: true });
      } catch {
        // On parse failure, fall back to default navigation
      }
    };
    return (
      <Link className="property-link" href={href} onClick={onClick}>
        <span className="property-type">{children}</span>
      </Link>
    );
  }

  return <span className="property-type">{children}</span>;
};

const Description = ({ children }: { children: string }) => (
  <div className="property-description">
    <Markdown
      components={{
        // Spread the rest of our supported markdown elements
        ...MDX_COMPONENTS,
        // Drop the default code element's style in favor of this row's
        code: ({ children }) => <code>{children}</code>,
      }}
    >
      {children}
    </Markdown>
  </div>
);

const Required = () => <span className="property-required">Required</span>;

const ExpandableButton = ({ children, isOpen, onClick }) => (
  <button
    type="button"
    className="property-toggle"
    aria-expanded={isOpen}
    onClick={onClick}
  >
    <ArrowRight aria-hidden />
    {children}
  </button>
);

const ChildProperties = ({ children }) => (
  <div className="property-children">{children}</div>
);

const PropertyTag = ({ children }) => (
  <span className="property-tag">{children}</span>
);

const PropertyRow = Object.assign({
  Wrapper,
  Container,
  Header,
  Name,
  Types,
  Type,
  Required,
  Description,
  ExpandableButton,
  ChildProperties,
  PropertyTag,
});

export { PropertyRow };
