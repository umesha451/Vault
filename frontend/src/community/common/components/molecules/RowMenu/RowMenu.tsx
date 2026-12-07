import { FC, KeyboardEvent, useEffect, useRef, useState } from "react";

export interface RowMenuItem {
  label: string;
  onSelect: () => void;
  isDanger?: boolean;
}

interface Props {
  /** Accessible name and tooltip of the ⋯ button, e.g. "More actions for Essays". */
  label: string;
  items: RowMenuItem[];
}

/**
 * The ⋯ button on a nav row and its menu. Arrow keys move between items, Escape closes
 * and returns focus to the button, a click outside closes.
 */
const RowMenu: FC<Props> = ({ label, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!isOpen) return;
    const firstItem = itemRefs.current[0];
    if (firstItem) firstItem.focus();

    const handlePointerDown = (event: PointerEvent): void => {
      const container = containerRef.current;
      if (container && !container.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const closeAndFocusTrigger = (): void => {
    setIsOpen(false);
    const trigger = triggerRef.current;
    if (trigger) trigger.focus();
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>): void => {
    const focusedIndex = itemRefs.current.findIndex(
      (item) => item === event.target
    );
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
    if (event.key in steps) {
      event.preventDefault();
      const nextIndex =
        (focusedIndex + steps[event.key] + items.length) % items.length;
      const nextItem = itemRefs.current[nextIndex];
      if (nextItem) nextItem.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeAndFocusTrigger();
    } else if (event.key === "Tab") {
      setIsOpen(false);
    }
  };

  const handleSelect = (item: RowMenuItem): void => {
    setIsOpen(false);
    item.onSelect();
  };

  return (
    <div ref={containerRef} className="relative flex-none">
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={[
          "flex size-7 items-center justify-center rounded-md border-none bg-transparent text-text-muted hover:bg-hover hover:text-text focus-visible:opacity-100 group-hover:opacity-100",
          isOpen ? "opacity-100" : "opacity-0"
        ].join(" ")}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="19" cy="12" r="1.6" />
        </svg>
      </button>
      {isOpen && (
        <ul
          role="menu"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className="absolute top-8 right-0 z-30 m-0 flex min-w-36 list-none flex-col gap-0.5 rounded-[10px] border border-divider bg-row-hover p-1 shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
        >
          {items.map((item, index) => (
            <li key={item.label} role="none">
              <button
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitem"
                onClick={() => handleSelect(item)}
                className={[
                  "flex min-h-8 w-full items-center rounded-md border-none bg-transparent px-2.5 text-left text-label hover:bg-hover focus-visible:bg-hover",
                  item.isDanger ? "text-danger" : "text-text"
                ].join(" ")}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RowMenu;
