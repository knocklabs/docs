import React, { type ReactNode } from "react";
import { Tabs } from "@telegraph/tabs";
import { Box } from "@telegraph/layout";
import { AgentSetupPrompt } from "@/components/ui/AgentSetupPrompt";

type AgentFirstSetupProps = {
  children: ReactNode;
  /** Use the combined Knock setup + in-app UI skill prompt. */
  inApp?: boolean;
  /** Page-specific prompt. Replaces the default setup prompt. */
  prompt?: string;
  /** Heading to show with a page-specific prompt. */
  title?: string;
  /** What the agent will do with a page-specific prompt. */
  outcomes?: readonly string[];
};

export const AgentFirstSetup = ({
  children,
  inApp = false,
  prompt,
  title,
  outcomes,
}: AgentFirstSetupProps) => {
  return (
    <Tabs defaultValue="agent" mt="4">
      <Tabs.List borderBottom="px">
        <Tabs.Tab value="agent">Agent</Tabs.Tab>
        <Tabs.Tab value="manual">Manual</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="agent">
        <Box mt="4">
          <AgentSetupPrompt
            inApp={inApp}
            prompt={prompt}
            title={title}
            outcomes={outcomes}
          />
        </Box>
      </Tabs.Panel>
      {/* Keep the manual steps in the HTML for readers without JavaScript. */}
      <Tabs.Panel value="manual" forceMount>
        <Box mt="4">{children}</Box>
      </Tabs.Panel>
    </Tabs>
  );
};
