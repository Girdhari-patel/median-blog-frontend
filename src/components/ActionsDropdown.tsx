import React, { useEffect, useId, useRef, useState } from "react";

// Simple, accessible dropdown converted from your HTML snippet.
// - Fully typed (TypeScript)
// - Keyboard support: ArrowUp/Down, Home/End, Escape
// - Click outside to close
// - Preserves your Tailwind classes; replaces `hs-*` behavior with React state

export type DropdownItem = {
  label: string;
  href?: string;
  onSelect?: () => void;
  id?: string;
};

export type ActionsDropdownProps = {
  label?: string; // Button label (default: "Actions")
  items?: DropdownItem[];
  className?: string; // Optional extra classes for the wrapper
  buttonClassName?: string; // Optional override/extend button classes
  menuClassName?: string; // Optional override/extend menu classes
  id?: string; // Optional id for aria-labelledby
  openOnHover?: boolean; // NEW: open/close on hover
  hoverOpenDelayMs?: number; // NEW: delay before opening on hover
  hoverCloseDelayMs?: number; // NEW: delay before closing on hover
};

const defaultItems: DropdownItem[] = [
  { label: "Newsletter", href: "#" },
  { label: "Purchases", href: "#" },
  { label: "Downloads", href: "#" },
  { label: "Team Account", href: "#" },
  {label:"LogOut", href:"#"}
];

export default function ActionsDropdown({
  label = "Actions",
  items = defaultItems,
  className = "",
  buttonClassName = "",
  menuClassName = "",
  id,
  openOnHover = false,
  hoverOpenDelayMs = 50,
  hoverCloseDelayMs = 120,
}: ActionsDropdownProps) {
  const reactId = useId();
  const buttonId = id ?? `hs-dropdown-${reactId}`;

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  // Hover open/close timers
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    if (!openOnHover) return;
    clearTimers();
    openTimerRef.current = window.setTimeout(() => setOpen(true), hoverOpenDelayMs);
  };

  const handleMouseLeave = () => {
    if (!openOnHover) return;
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => setOpen(false), hoverCloseDelayMs);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Close on outside click
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!rootRef.current) return;
      if (rootRef.current.contains(e.target as Node)) return;
      setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Helpers for keyboard navigation inside menu
  const focusItem = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, items.length - 1));
    setActiveIndex(clamped);
    itemRefs.current[clamped]?.focus();
  };

  const openAndFocusFirst = () => {
    setOpen(true);
    requestAnimationFrame(() => focusItem(0));
  };

  const openAndFocusLast = () => {
    setOpen(true);
    requestAnimationFrame(() => focusItem(items.length - 1));
  };

  const onButtonKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openAndFocusFirst();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openAndFocusLast();
    }
  };

  const onMenuKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem((activeIndex + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem((activeIndex - 1 + items.length) % items.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(items.length - 1);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Dropdown"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onButtonKeyDown}
        className={
          // Converted from your HTML: `class` -> `className`. Kept Tailwind classes.
          `py-3 px-4 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-2xs hover:bg-gray-50 focus:outline-hidden focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none dark:bg-neutral-800 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-700 dark:focus:bg-neutral-700 ${buttonClassName}`
        }
      >
        {label}
        <svg
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Menu */}
      <div
        ref={menuRef}
        role="menu"
        aria-orientation="vertical"
        aria-labelledby={buttonId}
        onKeyDown={onMenuKeyDown}
        className={
          `transition-[opacity,margin] duration-150 min-w-60 bg-white shadow-md rounded-lg mt-2 dark:bg-neutral-800 dark:border dark:border-neutral-700 dark:divide-neutral-700 after:h-4 after:absolute after:-bottom-4 after:start-0 after:w-full before:h-4 before:absolute before:-top-4 before:start-0 before:w-full ` +
          `${open ? "opacity-100" : "opacity-0 pointer-events-none -translate-y-0.5"} ` +
          `absolute z-50 ${menuClassName}`
        }
      >
        <div className="p-1 space-y-0.5">
          {items.map((item, i) => {
            const { label: itemLabel, href = "#", onSelect } = item;
            return (
              <a
                key={item.id ?? `${i}-${itemLabel}`}
                ref={(el) => (itemRefs.current[i] = el)}
                role="menuitem"
                tabIndex={-1}
                href={href}
                onClick={(e) => {
                  // Prevent page jump for `#`
                  if (href === "#") e.preventDefault();
                  onSelect?.();
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
                className="flex items-center gap-x-3.5 py-2 px-3 rounded-lg text-sm text-gray-800 hover:bg-gray-100 focus:outline-hidden focus:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-300 dark:focus:bg-neutral-700"
              >
                {itemLabel}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
