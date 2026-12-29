import NextImage from "next/image";
import { CodeBlock } from "../components/ui/CodeBlock";
import { Callout } from "../components/ui/Callout";
import MultiLangCodeBlock from "../components/ui/MultiLangCodeBlock";
import LocaleTable from "../components/ui/LocaleTable";
import { Attributes, Attribute } from "../components/ui/Attributes";
import Table from "../components/ui/Table";
import { CopyableText } from "../components/ui/CopyableText";
import { Card, CardGroup } from "../components/ui/Card";
import { SdkCard, SdkCardGroup } from "../components/ui/SdkCard";
import { Endpoints, Endpoint } from "../components/ui/Endpoints";
import { AccordionGroup, Accordion } from "../components/ui/Accordion";
import { Steps, Step } from "../components/ui/Step";
import {
  Section,
  ContentColumn,
  ErrorExample,
  ExampleColumn,
} from "../components/ui/ApiSections";
import RateLimit from "../components/ui/RateLimit";
import { Code, Text } from "@telegraph/typography";
import { Button } from "@telegraph/button";
import {
  TableElement,
  ThElement,
  TdElement,
  TheadElement,
} from "../components/ui/Table";
import { Section as OverviewSection } from "../components/ui/OverviewContent/Section";
import {
  ContentCard,
  ConceptCard,
  BuildingBlock,
  Tool,
  ResponsiveFourColumn,
  ResponsiveThreeColumn,
  ResponsiveTwoColumn,
} from "../components/ui/OverviewContent/Blocks";
import { Box, Stack } from "@telegraph/layout";
import { Tag } from "@telegraph/tag";
import SectionHeading from "@/components/ui/SectionHeading";
import { ContentActions } from "@/components/ui/ContentActions";
import FeaturesMatrix from "@/components/ui/FeaturesMatrix";
import { PreTextDiagram } from "@/components/ui/PreTextDiagram";
import { AgentDeeplinkButton } from "@/components/ui/AgentDeeplinkButton";
import { AgentFirstSetup } from "@/components/ui/AgentFirstSetup";
import { GetStartedWithKnock } from "@/components/ui/GetStartedWithKnock";
import { SetupTab, SetupTabs } from "@/components/ui/SetupTabs";
import { AgentSetupPrompt } from "@/components/ui/AgentSetupPrompt";
import { StatusLabel } from "@/components/ui/StatusLabel";
import { ContentButton } from "@/components/ui/ContentButton";
import { KnockAiBanner } from "@/components/ui/KnockAiBanner";

const Image = ({
  className,
  border = true,
  ...props
}: React.ComponentProps<typeof NextImage> & { border?: boolean }) => (
  <div
    className={`overflow-hidden rounded-md ${
      border ? "border border-gray-200 dark:border-gray-700" : ""
    } ${className ?? ""}`}
    style={{ display: "block", width: "fit-content" }}
  >
    <NextImage {...props} />
  </div>
);

export const MDX_COMPONENTS = {
  pre: (props) => <CodeBlock mb="2" {...props} />,
  h2: (props) => <SectionHeading tag="h2" mb="3" mt="8" {...props} />,
  h3: (props) => <SectionHeading tag="h3" mb="2" mt="8" {...props} />,
  h4: (props) => <SectionHeading tag="h4" mb="1" mt="8" {...props} />,
  code: (props) => (
    <Code
      as="code"
      color="blue"
      variant="ghost"
      px="0_5"
      data-tgph-code
      {...props}
    >
      {props.children}
    </Code>
  ),
  li: (props) => (
    <Text as="li" size="2" {...props} ml="4" data-tgph-list-item>
      {props.children}
    </Text>
  ),
  figcaption: (props) => (
    <Text as="figcaption" mt="2" mb="4" data-tgph-figcaption {...props} />
  ),
  table: (props) => <TableElement {...props} />,
  thead: (props) => <TheadElement {...props} />,
  th: (props) => <ThElement {...props} />,
  td: (props) => <TdElement {...props} />,
  Callout,
  GetStartedWithKnock,
  SetupTab,
  SetupTabs,
  Image,
  MultiLangCodeBlock,
  LocaleTable,
  Attributes,
  Attribute,
  Table,
  CopyableText,
  RateLimit,
  Section,
  ContentColumn,
  ErrorExample,
  ExampleColumn,
  Endpoints,
  Endpoint,
  Card,
  CardGroup,
  SdkCard,
  SdkCardGroup,
  AccordionGroup,
  Accordion,
  Steps,
  Step,
  OverviewSection,
  ContentCard,
  ConceptCard,
  BuildingBlock,
  Tool,
  ResponsiveFourColumn,
  ResponsiveThreeColumn,
  ResponsiveTwoColumn,
  OverviewSectionContainer: OverviewSection.Container,
  OverviewSectionHeader: OverviewSection.Header,
  OverviewSectionContent: OverviewSection.Content,
  Text,
  Button,
  Box: Box,
  Stack: Stack,
  Tag,
  ContentActions,
  FeaturesMatrix,
  PreTextDiagram,
  StatusLabel,
  AgentDeeplinkButton,
  AgentFirstSetup,
  AgentSetupPrompt,
  ContentButton,
  KnockAiBanner,
};
