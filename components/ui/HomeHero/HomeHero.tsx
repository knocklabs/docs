import Link from "next/link";
import { useRouter } from "next/router";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@telegraph/button";
import { Box, Stack } from "@telegraph/layout";
import { Tabs } from "@telegraph/tabs";
import { Heading, Text } from "@telegraph/typography";
import { Check, Copy } from "lucide-react";

import { trackCodingToolClicked } from "@/components/ui/AgentPromptActionButton";
import {
  CODING_TOOL_OPTIONS,
  CodingToolIcon,
} from "@/components/ui/CodingToolIcon";
import { useClipboard } from "@/hooks/useClipboard";
import { KNOCK_SETUP_PROMPT } from "@/lib/agentPrompts";
import { CLI_STEPS } from "@/lib/getStarted";
import {
  FREE_PLAN_SUMMARY,
  KNOCK_SUMMARY,
  PRICING_URL,
} from "@/lib/knockFacts";
import * as posthog from "@/lib/posthog";

import "./HomeHero.css";

/**
 * Leaves out the comments, because zsh, the default shell on a Mac, tries to
 * run a pasted comment as a command.
 */
const CLI_COMMANDS = CLI_STEPS.map(({ command }) => command).join("\n");

type SetupMethod = "prompt" | "cli";

/** Overrides the zero height that Telegraph gives a hidden panel. */
const PANEL_STYLE: CSSProperties = { display: "block", height: "auto" };

/** Colors the URLs in a prompt. Punctuation after a URL keeps the text color. */
const highlightUrls = (text: string): ReactNode[] =>
  text.split(/(https:\/\/\S*[\w/])/).map((part, index) =>
    part.startsWith("https://") ? (
      <span key={index} className="home-hero__url">
        {part}
      </span>
    ) : (
      part
    ),
  );

/** Card with the setup prompt and the CLI setup steps, one tab each. */
const SetupCard = () => {
  const router = useRouter();
  const [method, setMethod] = useState<SetupMethod>("prompt");
  const [isPromptCopied, copyPrompt] = useClipboard(KNOCK_SETUP_PROMPT);
  const [isCommandCopied, copyCommands] = useClipboard(CLI_COMMANDS);

  return (
    <Tabs
      value={method}
      onValueChange={(value) => setMethod(value as SetupMethod)}
      border="px"
      borderColor="gray-4"
      borderRadius="4"
      bg="surface-1"
      overflow="hidden"
      data-setup-card
    >
      <Stack
        alignItems="center"
        justifyContent="space-between"
        gap="2"
        pl="3"
        pr="3"
        borderBottom="px"
        borderColor="gray-4"
      >
        <Tabs.List mb="0" pt="1">
          <Tabs.Tab value="prompt">Agent prompt</Tabs.Tab>
          <Tabs.Tab value="cli">CLI</Tabs.Tab>
        </Tabs.List>
        {method === "prompt" ? (
          <Button.Root
            key="prompt"
            size="1"
            variant="outline"
            rounded="full"
            px="3"
            onClick={() => {
              copyPrompt();
              trackCodingToolClicked("copy", {
                source: "homepage",
                selection_method: "primary",
              });
            }}
          >
            {isPromptCopied ? (
              <Button.Icon icon={Check} aria-hidden />
            ) : (
              CODING_TOOL_OPTIONS.map((option) => (
                <CodingToolIcon key={option.value} option={option} />
              ))
            )}
            <Button.Text>
              {isPromptCopied ? "Copied" : "Copy prompt"}
            </Button.Text>
          </Button.Root>
        ) : (
          <Button.Root
            key="cli"
            aria-label="Copy the CLI commands"
            size="1"
            variant="outline"
            rounded="full"
            px="3"
            onClick={() => {
              copyCommands();
              posthog.track("signup-command-copied-client", {
                path: router.asPath,
              });
            }}
          >
            <Button.Text>{isCommandCopied ? "Copied" : "Copy"}</Button.Text>
            <Button.Icon icon={isCommandCopied ? Check : Copy} aria-hidden />
          </Button.Root>
        )}
      </Stack>
      {/* Both panels stay in the HTML for readers without JavaScript. */}
      <Box p="5" className="home-hero__panels">
        <Tabs.Panel value="prompt" forceMount style={PANEL_STYLE}>
          <p className="home-hero__code">{highlightUrls(KNOCK_SETUP_PROMPT)}</p>
        </Tabs.Panel>
        <Tabs.Panel value="cli" forceMount style={PANEL_STYLE}>
          <Stack direction="column" gap="4">
            {CLI_STEPS.map(({ comment, command }) => (
              <p key={command} className="home-hero__code">
                <span className="home-hero__comment"># {comment}</span>
                {"\n"}
                <span className="home-hero__command">{command}</span>
              </p>
            ))}
          </Stack>
        </Tabs.Panel>
      </Box>
    </Tabs>
  );
};

/** Header of the docs homepage: what Knock is, and two ways to set it up. */
export const HomeHero = () => (
  <Box className="home-hero" mb="8">
    <Box className="home-hero__layout">
      <Stack direction="column" gap="4">
        <Heading as="h1" size="8">
          Knock Docs
        </Heading>
        <Text as="p" size="3" color="gray">
          {KNOCK_SUMMARY}
        </Text>
        <Text as="p" size="1" color="gray">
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
        <Stack gap="6" mt="2" wrap="wrap">
          <Text
            as={Link}
            href="/getting-started/what-is-knock"
            size="2"
            className="home-hero__link"
          >
            What is Knock?
          </Text>
          <Text
            as={Link}
            href="/agents"
            size="2"
            className="home-hero__link"
            onClick={() =>
              posthog.track("agents-banner-clicked-client", { path: "/" })
            }
          >
            Build with agents
          </Text>
        </Stack>
      </Stack>
      <SetupCard />
    </Box>
  </Box>
);
