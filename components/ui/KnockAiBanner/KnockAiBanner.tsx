import Link from "next/link";
import { useRouter } from "next/router";
import { Button } from "@telegraph/button";
import { Box, Stack } from "@telegraph/layout";
import { Heading, Text, type TextProps } from "@telegraph/typography";
import { ArrowRight, Check, Copy } from "lucide-react";
import type { CSSProperties } from "react";

import { AnimatedDotGrid } from "@/components/ui/AnimatedDotGrid";
import { useClipboard } from "@/hooks/useClipboard";
import { GET_STARTED_INTRO, SIGNUP_COMMAND } from "@/lib/getStarted";
import * as posthog from "@/lib/posthog";

import "./KnockAiBanner.css";

type KnockAiBannerProps = {
  subheadingProps?: Omit<TextProps<"p">, "as" | "children">;
};

/** The signup command with a copy button. It scrolls sideways on a phone. */
const SignupCommand = () => {
  const router = useRouter();
  const [isCopied, copy] = useClipboard(SIGNUP_COMMAND);

  return (
    <Stack
      alignItems="center"
      gap="2"
      pl="3"
      pr="1"
      py="1"
      border="px"
      borderColor="gray-4"
      borderRadius="2"
      bg="surface-1"
      style={{ maxWidth: "100%" }}
      data-signup-command
    >
      <code className="knock-ai-banner__command">{SIGNUP_COMMAND}</code>
      <Button
        variant="ghost"
        size="1"
        aria-label="Copy the signup command"
        onClick={() => {
          copy();
          posthog.track("signup-command-copied-client", {
            path: router.asPath,
          });
        }}
        icon={{ icon: isCopied ? Check : Copy, "aria-hidden": true }}
      />
    </Stack>
  );
};

/**
 * Homepage promo for Knock AI. Dot grid shows on the right;
 * a surface-colored gradient keeps copy readable on the left.
 */
export const KnockAiBanner = ({ subheadingProps }: KnockAiBannerProps = {}) => {
  const router = useRouter();
  const {
    style: subheadingStyle,
    className: subheadingClassName,
    ...restSubheadingProps
  } = subheadingProps ?? {};
  const { width: subheadingWidth, ...restSubheadingStyle } = (subheadingStyle ??
    {}) as CSSProperties;

  return (
    <Box
      className="knock-ai-banner"
      position="relative"
      overflow="hidden"
      w="full"
      border="px"
      borderColor="gray-4"
      borderRadius="4"
      bg="surface-1"
      style={{
        minHeight: "7.5rem",
        containerType: "inline-size",
      }}
    >
      <AnimatedDotGrid />

      {/* Soft on the left (copy), clearer on the right (grid). */}
      <Box
        aria-hidden
        className="knock-ai-banner__fade"
        position="absolute"
        style={{
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      <Stack
        position="relative"
        direction="column"
        alignItems="flex-start"
        justifyContent="center"
        gap="3"
        w="full"
        px="5"
        py="4"
        style={{ zIndex: 2 }}
      >
        <Stack direction="column" gap="1" w="full">
          <Heading as="h2" size="3" weight="medium">
            Agent-first setup
          </Heading>
          <Text<"p">
            as="p"
            size="1"
            color="gray"
            {...restSubheadingProps}
            className={["knock-ai-banner__subheading", subheadingClassName]
              .filter(Boolean)
              .join(" ")}
            style={
              {
                margin: 0,
                ...restSubheadingStyle,
                ...(subheadingWidth != null
                  ? {
                      "--knock-ai-banner-subheading-width": subheadingWidth,
                    }
                  : {}),
              } as CSSProperties
            }
          >
            Drive Knock from your coding agent. Build, ship, and optimize
            product, marketing, and transactional messaging in one platform.
          </Text>
        </Stack>
        <SignupCommand />
        <Text as="p" size="1" color="gray" style={{ margin: 0 }}>
          Creates a temporary Knock account, which Knock deletes after 24 hours
          unless you claim it.{" "}
          <Link
            href={GET_STARTED_INTRO.link.href}
            style={{ textDecoration: "underline" }}
          >
            Learn more
          </Link>
        </Text>
        <Button
          as={Link}
          href="/agents"
          onClick={() => {
            posthog.track("agents-banner-clicked-client", {
              path: router.asPath,
            });
          }}
          size="1"
          variant="solid"
          color="accent"
          trailingIcon={{ icon: ArrowRight, "aria-hidden": true }}
        >
          Get started
        </Button>
      </Stack>
    </Box>
  );
};
