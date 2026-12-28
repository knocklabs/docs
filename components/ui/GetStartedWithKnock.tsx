import React from "react";
import Link from "next/link";
import { Box, Stack } from "@telegraph/layout";
import { Icon } from "@telegraph/icon";
import { Text } from "@telegraph/typography";
import { ChevronRight } from "lucide-react";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Icons } from "@/components/ui/Icons";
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
 * to get each value. The markdown version is in `lib/mdxToLlmMarkdown.ts`, and
 * it always has the full content.
 *
 * This is a native `<details>` so the content stays in the page's HTML while
 * it's collapsed. Agents that read the HTML need it. The install command sits
 * outside, because it's a step for every reader and not only those who need an
 * account.
 */
export const GetStartedWithKnock = ({
  install,
  defaultOpen = false,
  ...values
}: GetStartedOptions & {
  /** Set this where creating the account is the step itself. */
  defaultOpen?: boolean;
}) => {
  const valuesCode = getValuesCode(values);

  return (
    <Box my="6">
      {install && (
        <Box mb="4">
          <CodeBlock className="language-bash" title="Install the SDK">
            {install}
          </CodeBlock>
        </Box>
      )}
      <details
        className="group rounded-lg border border-gray-200 dark:border-gray-700"
        open={defaultOpen}
        data-get-started
      >
        <summary className="flex cursor-pointer select-none list-none items-center gap-3 rounded-lg px-5 py-4 [&::-webkit-details-marker]:hidden">
          <span className="block h-6 w-6 shrink-0" aria-hidden>
            <Icons.logo />
          </span>
          <Text as="span" size="3" weight="medium">
            {GET_STARTED_TITLE}
          </Text>
          <Icon
            icon={ChevronRight}
            aria-hidden
            color="gray"
            ml="auto"
            className="transition-transform group-open:rotate-90"
          />
        </summary>
        <Stack direction="column" gap="4" px="5" pb="5">
          <Text as="p" size="2" color="gray" mb="0">
            {GET_STARTED_INTRO}
          </Text>
          <CodeBlock className="language-bash" title={getSetupTitle(values)}>
            {getSetupCode(values)}
          </CodeBlock>
          {valuesCode && (
            <CodeBlock className="language-bash" title={VALUES_TITLE}>
              {valuesCode}
            </CodeBlock>
          )}
          <Text as="p" size="2" color="gray" mb="0">
            Already have an account? Find your keys under <b>Platform</b> &gt;{" "}
            <b>API keys</b> in the{" "}
            <a
              href="https://dashboard.knock.app"
              target="_blank"
              rel="noopener"
            >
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
      </details>
    </Box>
  );
};
