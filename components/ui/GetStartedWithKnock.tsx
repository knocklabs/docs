import React from "react";
import Link from "next/link";
import { Box, Stack } from "@telegraph/layout";
import { Icon } from "@telegraph/icon";
import { Code, Text } from "@telegraph/typography";
import { ChevronRight } from "lucide-react";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Icons } from "@/components/ui/Icons";
import { SetupTab, SetupTabs } from "@/components/ui/SetupTabs";
import {
  CODE_TAB_TITLE,
  DASHBOARD_TAB_TITLE,
  GET_STARTED_INTRO,
  GET_STARTED_TITLE,
  VALUES_TITLE,
  getDashboardSteps,
  getSetupCode,
  getSetupTitle,
  getValuesCode,
  type DashboardStep,
  type GetStartedOptions,
} from "@/lib/getStarted";

/** Renders the bold and code in a step. */
const renderInline = (text: string) =>
  text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, index) => {
    if (part.startsWith("**")) return <b key={index}>{part.slice(2, -2)}</b>;
    if (part.startsWith("`")) {
      return (
        <Code
          key={index}
          as="code"
          color="blue"
          variant="ghost"
          px="0_5"
          data-tgph-code
        >
          {part.slice(1, -1)}
        </Code>
      );
    }
    return part;
  });

const DashboardSteps = ({ steps }: { steps: DashboardStep[] }) => {
  const content = steps.map(({ before, link, after }) => (
    <React.Fragment key={before + after}>
      {before}
      <a href={link.href} target="_blank">
        {renderInline(link.label)}
      </a>
      {renderInline(after)}
    </React.Fragment>
  ));

  if (content.length === 1) {
    return (
      <Text as="p" size="2" mb="0">
        {content}
      </Text>
    );
  }
  return (
    <ol>
      {content.map((step) => (
        <Text as="li" size="2" ml="4" key={step.key} data-tgph-list-item>
          {step}
        </Text>
      ))}
    </ol>
  );
};

/**
 * Account setup for any page that asks the reader to set something up. Pass the
 * environment variable names the page's own code uses, and the block shows how
 * to get each value. The markdown version is in `lib/mdxToLlmMarkdown.ts`, and
 * it always has the full content.
 *
 * This is a native `<details>` so the content stays in the page's HTML while
 * it's collapsed, and `<SetupTabs>` keeps both tabs there too. Agents that read
 * the HTML need it. The install command sits
 * outside, because it's a step for every reader and not only those who need an
 * account.
 */
export const GetStartedWithKnock = ({
  install,
  codeOnly = false,
  defaultOpen = false,
  ...values
}: GetStartedOptions & {
  /** Set this where creating the account is the step itself. */
  defaultOpen?: boolean;
}) => {
  const valuesCode = getValuesCode(values);
  const code = (
    <Stack direction="column" gap="4">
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
        To learn more about temporary accounts, see{" "}
        <Link href="/developer-tools/agent-registration">
          agent registration
        </Link>
        .
      </Text>
    </Stack>
  );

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
        <Box px="5" pb="5">
          {codeOnly ? (
            code
          ) : (
            <SetupTabs mt="0" mb="0">
              <SetupTab title={CODE_TAB_TITLE}>{code}</SetupTab>
              <SetupTab title={DASHBOARD_TAB_TITLE}>
                <DashboardSteps steps={getDashboardSteps(values)} />
              </SetupTab>
            </SetupTabs>
          )}
        </Box>
      </details>
    </Box>
  );
};
