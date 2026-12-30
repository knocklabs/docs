import React from "react";
import { PLATFORM_SIDEBAR } from "../data/sidebars/platformSidebar";
import { Page } from "@/components/ui/Page";
import Meta from "@/components/Meta";
import Link from "next/link";
import { Box, Stack } from "@telegraph/layout";
import {
  Rabbit,
  SquareCode,
  Package,
  Layers,
  UsersRound,
  BellDot,
  ListTodo,
  Slack,
  BellRing,
  Sprout,
  DatabaseZap,
  Terminal,
  Landmark,
  Infinity,
  Receipt,
  Route,
  Megaphone,
  PanelTop,
  Bot,
  Code,
  TrendingUp,
  Mail,
} from "lucide-react";
import { Text } from "@telegraph/typography";
import {
  Tool,
  ContentCard,
  ConceptCard,
  BuildingBlock,
} from "@/components/ui/OverviewContent/Blocks";
import { Section } from "@/components/ui/OverviewContent/Section";
import { KnockAiBanner } from "@/components/ui/KnockAiBanner";
import {
  FREE_PLAN_SUMMARY,
  KNOCK_SUMMARY,
  PRICING_URL,
} from "@/lib/knockFacts";

const contentForDiscovery = PLATFORM_SIDEBAR.filter((s) => s.desc);

// Add our integrations content in the 3rd position
contentForDiscovery.splice(2, 0, {
  title: "Integrations",
  desc: "Learn more about the incoming and outgoing integrations for Knock, including supported providers.",
  slug: "/integrations",
  pages: [
    { title: "Overview", slug: "/overview" },
    { title: "Email", slug: "/email/overview" },
    { title: "Push", slug: "/push/overview" },
    { title: "SMS", slug: "/sms/overview" },
    { title: "Chat", slug: "/chat/overview" },
    { title: "In-app", slug: "/in-app/overview" },
    { title: "Webhook", slug: "/webhook/overview" },
    { title: "Sources", slug: "/sources/overview" },
    { title: "Extensions", slug: "/extensions/overview" },
  ],
});

export default function Home() {
  return (
    <Page.Container>
      <Meta
        title={`Documentation | Knock Docs`}
        description="Learn how to build, send, and improve transactional, product, lifecycle, promotional, and in-product messaging with Knock."
      />
      <Page.Masthead
        title="Documentation"
        description={KNOCK_SUMMARY}
        mobileSidebar={<Page.MobileSidebar content={PLATFORM_SIDEBAR} />}
      />
      <Page.Wrapper>
        <Page.FullSidebar content={PLATFORM_SIDEBAR} />
        <Page.Content>
          <Page.ContentHeader
            title="Documentation"
            description={KNOCK_SUMMARY}
            bottomContent={
              <Text as="p" size="2" color="gray">
                {FREE_PLAN_SUMMARY}{" "}
                <a
                  href={PRICING_URL}
                  target="_blank"
                  rel="noopener"
                  style={{ textDecoration: "underline" }}
                >
                  See pricing.
                </a>
              </Text>
            }
          >
            <Text
              as={Link}
              href="/getting-started/what-is-knock"
              size="2"
              color="accent"
              weight="medium"
            >
              {" "}
              <Box as="span" style={{ textDecoration: "underline" }}>
                Learn more.
              </Box>
            </Text>
          </Page.ContentHeader>
          <Stack
            direction="row"
            gap="6"
            w="full"
            justifyContent="space-between"
            className="md-one-column"
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}
          >
            <ContentCard
              title="Quick start"
              description="Integrate Knock with your backend web app and send your first message."
              href="/getting-started/quick-start/general"
              icon={Rabbit}
            />
            <ContentCard
              title="In-app UI"
              description="Ship an in-app feed, banners, modals, or cards using pre-built UI components."
              href="/in-app-ui/overview"
              icon={SquareCode}
            />
            <ContentCard
              title="API & SDKs"
              description="Trigger messaging from your backend with a REST&#8209;ful API and SDKs for every major language."
              href="/developer-tools/sdks"
              icon={Package}
            />
          </Stack>
          <Box mt="10">
            <KnockAiBanner />
          </Box>
          <Section.Container>
            <Section.Header
              title="What do you want to send?"
              href="/use-cases/overview"
            />
            <Section.Content
              gap="4"
              flexDirection="column"
              className="md-one-column"
              style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)" }}
              nudgePadding={2}
            >
              <BuildingBlock
                title="Transactional messaging"
                href="/use-cases/transactional/overview"
                description="Password resets, receipts, and security alerts."
                icon={Receipt}
              />
              <BuildingBlock
                title="Product notifications"
                href="/use-cases/product-notifications/overview"
                description="Comments, mentions, digests, and usage alerts."
                icon={BellDot}
              />
              <BuildingBlock
                title="Lifecycle messaging"
                href="/use-cases/lifecycle/overview"
                description="Onboarding, trial conversion, and win-back journeys."
                icon={Route}
              />
              <BuildingBlock
                title="Promotional messaging"
                href="/use-cases/promotional/overview"
                description="Launches, newsletters, and announcements."
                icon={Megaphone}
              />
              <BuildingBlock
                title="In-product messaging"
                href="/use-cases/in-product/overview"
                description="Banners, modals, paywalls, and onboarding steps."
                icon={PanelTop}
              />
              <BuildingBlock
                title="Agentic messaging"
                href="/use-cases/agentic/overview"
                description="Agent steps that personalize, and agents that build."
                icon={Bot}
              />
            </Section.Content>
          </Section.Container>
          <Section.Container>
            <Section.Header title="Start here by role" />
            <Section.Content
              gap="4"
              flexDirection="column"
              className="md-one-column"
              style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}
              nudgePadding={2}
            >
              <BuildingBlock
                title="Engineering"
                href="/getting-started/quick-start/general"
                description="APIs, SDKs, in-app UI, and CI/CD."
                icon={Code}
              />
              <BuildingBlock
                title="Growth and product"
                href="/use-cases/lifecycle/overview"
                description="Journeys, experiments, and goals."
                icon={TrendingUp}
              />
              <BuildingBlock
                title="Marketing operations"
                href="/use-cases/promotional/overview"
                description="Audiences, broadcasts, and templates."
                icon={Mail}
              />
            </Section.Content>
          </Section.Container>
          <Section.Container>
            <Section.Header
              title="Learn core concepts"
              href="/getting-started/key-concepts"
            />
            <Section.Content
              className="md-one-column"
              style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)" }}
              nudgePadding={2}
              gap="6"
            >
              <ConceptCard
                title="How do I send messages?"
                description="Compare workflows, broadcasts, and guides, and pick the one that fits each message."
                href="/getting-started/choosing-how-to-send"
                image="/images/overviews/home/small-workflow.png"
              />
              <ConceptCard
                title="How do user preferences work?"
                description="Learn how Knock's preference system enables your users to opt out of the messages you send."
                href="/preferences/overview"
                image="/images/overviews/home/preferences.png"
              />
              <ConceptCard
                title="Who can I send messages to?"
                description="Learn how Knock models users, accounts, and other entities, and groups them into audiences."
                href="/recipients/managing-recipients"
                image="/images/overviews/home/receivers.png"
              />
              <ConceptCard
                title="What channels can I send on?"
                description="Learn what a channel is in Knock and how to send across email, in-app, push, SMS, and chat."
                href="/integrations/overview"
                image="/images/overviews/home/channels.png"
              />
            </Section.Content>
          </Section.Container>
          <Section.Container>
            <Section.Header title="Start building" />
            <Section.Content
              gap="4"
              flexDirection="column"
              className="md-one-column"
              style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)" }}
              nudgePadding={2}
            >
              <BuildingBlock
                title="Design a workflow"
                href="/workflows/designing-workflows"
                description="Orchestrate a cross-channel message."
                icon={Layers}
              />
              <BuildingBlock
                title="Add users to Knock"
                href="/recipients/identifying-recipients"
                description="Identify the recipients of your messages."
                icon={UsersRound}
              />
              <BuildingBlock
                title="Add an in-app feed"
                href="/in-app-ui/overview"
                description="Build an in-app feed or inbox."
                icon={BellDot}
              />
              <BuildingBlock
                title="Create a preference center"
                href="/preferences/overview"
                description="Enable your users to opt out of messages."
                icon={ListTodo}
              />
              <BuildingBlock
                title="Build a Slack integration"
                href="/integrations/chat/slack/overview"
                description="Use Knock to send messages to Slack."
                icon={Slack}
              />
              <BuildingBlock
                title="Power cross-channel alerts"
                href="/use-cases/product-notifications/alerting"
                description="Create alerting-style workflows in Knock."
                icon={BellRing}
              />
              <BuildingBlock
                title="Plan your Knock implementation"
                href="/getting-started/implementation-guide"
                description="Migrate your messaging system into Knock."
                icon={Sprout}
              />
              <BuildingBlock
                title="Model your data in Knock"
                href="/getting-started/modeling-users-objects-and-tenants"
                description="Map your application's data model into Knock."
                icon={DatabaseZap}
              />
            </Section.Content>
          </Section.Container>
          <Section.Container>
            <Section.Header title="Knock AI" />
            <Section.Content
              className="md-one-column"
              gap="4"
              style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)" }}
              nudgePadding={2}
            >
              <ConceptCard
                title="Agent Toolkit"
                description="Give your AI agents the ability to send cross-channel messaging and power rich human-in-the-loop flows."
                href="/developer-tools/agent-toolkit/overview"
                image="/images/overviews/home/agent-toolkit.png"
              />
              <ConceptCard
                title="MCP"
                description="Use the Knock MCP server to make Knock accessible to LLMs and AI agents via tool calling."
                href="/ai/mcp-server"
                image="/images/overviews/home/mcp.png"
              />
            </Section.Content>
          </Section.Container>
          <Section.Container>
            <Section.Header title="Developer tools" />
            <Section.Content gap="4" className="md-flex-column">
              <Tool
                icon={Terminal}
                title="CLI"
                description="Build, test, and manage your messaging from the terminal."
                href="/developer-tools/knock-cli"
              />
              <Tool
                icon={Landmark}
                title="mAPI"
                description="Programmatically interact with Knock dashboard resources."
                href="/developer-tools/management-api"
              />
              <Tool
                icon="postman"
                title="Postman"
                description="Use our Postman collection to get familiar with the Knock API."
                href="/developer-tools/knock-and-postman"
              />
              <Tool
                icon={Infinity}
                title="CI/CD"
                description="Add Knock to your deployment pipeline with our CLI."
                href="/version-control/integrating-into-cicd"
              />
            </Section.Content>
          </Section.Container>
          {/* Breathing room */}
          <Box mb="32" />
        </Page.Content>
      </Page.Wrapper>
    </Page.Container>
  );
}
