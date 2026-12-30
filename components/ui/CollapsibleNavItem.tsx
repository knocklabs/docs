import { motion, AnimatePresence } from "framer-motion";
import { Tag } from "@telegraph/tag";
import { ChevronRight } from "lucide-react";

type CollapsibleNavItemProps = {
  label: string;
  children: React.ReactNode;
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
  isTopLevel?: boolean;
  isBeta?: boolean;
  isLegacy?: boolean;
};

// Styled in styles/repeated.css, like NavItem.
export const CollapsibleNavItem = ({
  label,
  children,
  isOpen = false,
  setIsOpen = () => {},
  isTopLevel = false,
  isBeta = false,
  isLegacy = false,
}: CollapsibleNavItemProps) => {
  return (
    <div>
      <button
        type="button"
        className={
          isTopLevel ? "nav-toggle nav-toggle--top-level" : "nav-toggle"
        }
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={`content-${label}`}
      >
        {label}
        {isBeta && (
          <Tag size="0" color="blue" ml="2">
            Beta
          </Tag>
        )}
        {isLegacy && (
          <Tag size="0" color="yellow" ml="2">
            Legacy
          </Tag>
        )}
        <ChevronRight aria-hidden />
      </button>

      <AnimatePresence initial={false}>
        <motion.div
          id={`content-${label}`}
          initial={false}
          animate={{
            height: isOpen ? "auto" : 0,
            opacity: isOpen ? 1 : 0,
            visibility: isOpen ? "visible" : "hidden",
          }}
          transition={{ duration: 0.2 }}
          className={`overflow-hidden ${!isOpen ? "pointer-events-none" : ""}`}
        >
          <div className="nav-children">{children}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
