import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@telegraph/icon";
import { Stack } from "@telegraph/layout";
import {
  CircleAlert,
  CircleArrowUp,
  CircleCheck,
  CircleDashed,
  CircleEllipsis,
  CirclePause,
  GitCommitHorizontal,
} from "lucide-react";

const STATUS_ICONS = {
  alert: CircleAlert,
  "arrow-up": CircleArrowUp,
  check: CircleCheck,
  commit: GitCommitHorizontal,
  dashed: CircleDashed,
  ellipsis: CircleEllipsis,
  pause: CirclePause,
};

type StatusLabelProps = {
  icon: keyof typeof STATUS_ICONS;
  color: ComponentProps<typeof Icon>["color"];
  children: ReactNode;
};

/** A status name next to the icon that the dashboard shows for it. */
export const StatusLabel = ({ icon, color, children }: StatusLabelProps) => (
  <Stack as="span" alignItems="center" gap="2">
    <Icon icon={STATUS_ICONS[icon]} color={color} size="2" aria-hidden />
    <strong>{children}</strong>
  </Stack>
);
