import React from "react";
import { Box, Stack } from "@telegraph/layout";
import { Text } from "@telegraph/typography";
import { AgentPromptActionButton } from "@/components/ui/AgentPromptActionButton";
import {
  KNOCK_IN_APP_SETUP_PROMPT,
  KNOCK_SETUP_PROMPT,
} from "@/lib/agentPrompts";

const AGENT_OUTCOMES = [
  "Connect Knock MCP and skills to your IDE",
  "Discover and build lifecycle and transactional workflows",
  "Wire triggers into your application",
] as const;

const IN_APP_AGENT_OUTCOMES = [
  ...AGENT_OUTCOMES,
  "Setup in-app notifications",
] as const;

type AgentSetupPromptProps = {
  prompt?: string;
  /** Replaces the default heading. */
  title?: string;
  /** Replaces the default list of what the agent will do. */
  outcomes?: readonly string[];
  inApp?: boolean;
};

export const AgentSetupPrompt = ({
  prompt,
  title = "Set up customer engagement in minutes.",
  outcomes,
  inApp = false,
}: AgentSetupPromptProps) => {
  const resolvedOutcomes =
    outcomes ?? (inApp ? IN_APP_AGENT_OUTCOMES : AGENT_OUTCOMES);
  const resolvedPrompt =
    prompt ?? (inApp ? KNOCK_IN_APP_SETUP_PROMPT : KNOCK_SETUP_PROMPT);

  return (
    <Box mt="2" rounded="3" border="px" borderColor="gray-4" bg="gray-2" p="5">
      <Stack direction="column" gap="5">
        <Stack direction="column" gap="0">
          <Text as="p" size="5" weight="medium" mb="2">
            {title}
          </Text>
          <Stack
            as="ul"
            direction="column"
            gap="2"
            style={{ listStyle: "none", padding: 0, margin: 0 }}
          >
            {resolvedOutcomes.map((outcome) => (
              <Stack
                as="li"
                key={outcome}
                direction="row"
                alignItems="flex-start"
                gap="2"
              >
                <Text as="span" size="2" color="accent" aria-hidden>
                  →
                </Text>
                <Text as="span" size="2" color="gray">
                  {outcome}
                </Text>
              </Stack>
            ))}
          </Stack>
        </Stack>
        <AgentPromptActionButton prompt={resolvedPrompt} />
      </Stack>
    </Box>
  );
};
