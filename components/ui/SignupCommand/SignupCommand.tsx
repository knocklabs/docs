import { useRouter } from "next/router";
import { Button } from "@telegraph/button";
import { Stack } from "@telegraph/layout";
import { Check, Copy } from "lucide-react";

import { useClipboard } from "@/hooks/useClipboard";
import { SIGNUP_COMMAND } from "@/lib/getStarted";
import * as posthog from "@/lib/posthog";

import "./SignupCommand.css";

/** The signup command with a copy button. It scrolls sideways on a phone. */
export const SignupCommand = () => {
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
      <code className="signup-command">{SIGNUP_COMMAND}</code>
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
