import React from "react";
import Link from "next/link";
import { Box, Stack } from "@telegraph/layout";
import { Text } from "@telegraph/typography";
import { CodeBlock } from "@/components/ui/CodeBlock";
import {
  GET_STARTED_INTRO,
  GET_STARTED_TITLE,
  VALUES_TITLE,
  getSetupCode,
  getSetupTitle,
  getValuesCode,
  type GetStartedOptions,
} from "@/lib/getStarted";

/**
 * Account setup for any page that asks the reader to set something up. Pass the
 * environment variable names the page's own code uses, and the block shows how
 * to get each value. The markdown version is in `lib/mdxToLlmMarkdown.ts`.
 */
export const GetStartedWithKnock = (options: GetStartedOptions) => {
  const valuesCode = getValuesCode(options);

  return (
    <Box
      my="6"
      rounded="4"
      border="px"
      borderColor="gray-4"
      p="5"
      data-get-started
    >
      <Stack direction="column" gap="4">
        <Stack direction="column" gap="1">
          <Text as="p" size="3" weight="medium" mb="0">
            {GET_STARTED_TITLE}
          </Text>
          <Text as="p" size="2" color="gray" mb="0">
            {GET_STARTED_INTRO}
          </Text>
        </Stack>
        <CodeBlock className="language-bash" title={getSetupTitle(options)}>
          {getSetupCode(options)}
        </CodeBlock>
        {valuesCode && (
          <CodeBlock className="language-bash" title={VALUES_TITLE}>
            {valuesCode}
          </CodeBlock>
        )}
        <Text as="p" size="2" color="gray" mb="0">
          Already have an account? Find your keys under <b>Platform</b> &gt;{" "}
          <b>API keys</b> in the{" "}
          <a href="https://dashboard.knock.app" target="_blank" rel="noopener">
            Knock dashboard
          </a>
          , and your channel IDs under{" "}
          <a
            href="https://dashboard.knock.app/~/settings/integrations/channels"
            target="_blank"
            rel="noopener"
          >
            Channels and sources
          </a>
          . To learn more about temporary accounts, see{" "}
          <Link href="/developer-tools/agent-registration">
            agent registration
          </Link>
          .
        </Text>
      </Stack>
    </Box>
  );
};
