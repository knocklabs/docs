import React, {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { Tabs } from "@telegraph/tabs";
import { Box } from "@telegraph/layout";

type SetupTabProps = {
  title: string;
  children: ReactNode;
};

/** One way to set something up. Only renders inside `<SetupTabs>`. */
export const SetupTab = ({ children }: SetupTabProps) => <>{children}</>;

/**
 * Shows the same setup task in different places, such as the dashboard and
 * code. Every panel stays in the HTML, so a reader or agent that doesn't run
 * JavaScript gets all of them.
 */
export const SetupTabs = ({
  children,
  mt = "4",
  mb = "6",
}: {
  children: ReactNode;
} & Pick<ComponentProps<typeof Tabs>, "mt" | "mb">) => {
  const tabs = React.Children.toArray(children).filter(
    (child): child is ReactElement<SetupTabProps> =>
      React.isValidElement(child) && child.type === SetupTab,
  );

  return (
    <Tabs defaultValue={tabs[0]?.props.title} mt={mt} mb={mb}>
      <Tabs.List borderBottom="px">
        {tabs.map(({ props: { title } }) => (
          <Tabs.Tab key={title} value={title}>
            {title}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {tabs.map(({ props: { title, children: content } }) => (
        <Tabs.Panel key={title} value={title} forceMount>
          <Box mt="4">{content}</Box>
        </Tabs.Panel>
      ))}
    </Tabs>
  );
};
