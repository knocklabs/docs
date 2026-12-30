import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Box } from "@telegraph/layout";
import { Code, Heading, Text } from "@telegraph/typography";
import { CodeBlock } from "@/components/ui/CodeBlock";
import {
  GET_STARTED_INTRO,
  SETUP_TITLE,
  SIGNUP_COMMAND,
} from "@/lib/getStarted";
import * as posthog from "@/lib/posthog";

const InlineCode = ({ children }: { children: string }) => (
  <Code as="code" color="blue" variant="ghost" px="0_5" data-tgph-code>
    {children}
  </Code>
);

/**
 * The signup command at the top of the docs home. The Markdown home is
 * llms.txt, which has its own version of these steps.
 */
export const HomeSignupCommand = () => {
  const router = useRouter();

  return (
    <Box as="section" mb="8" data-home-signup>
      <Heading as="h2" size="3" weight="medium" mb="1">
        Start from your terminal
      </Heading>
      <Text as="p" size="2" color="gray" mb="3">
        {GET_STARTED_INTRO.before}
        <Link
          href={GET_STARTED_INTRO.link.href}
          style={{ textDecoration: "underline" }}
        >
          {GET_STARTED_INTRO.link.label}
        </Link>
        {GET_STARTED_INTRO.after}
      </Text>
      <CodeBlock
        className="language-bash"
        title={SETUP_TITLE}
        onCopyClick={() =>
          posthog.track("signup-command-copied-client", {
            path: router.asPath,
          })
        }
      >
        {SIGNUP_COMMAND}
      </CodeBlock>
      <Text as="p" size="1" color="gray" mt="2" mb="0">
        Knock deletes the account after 24 hours unless you claim it with{" "}
        <InlineCode>knock headless claim</InlineCode>. If you already have an
        account, run <InlineCode>knock login</InlineCode> instead of{" "}
        <InlineCode>knock signup</InlineCode>.
      </Text>
    </Box>
  );
};
