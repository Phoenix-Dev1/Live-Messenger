"use client";

import clsx from "clsx";
import { HiMagnifyingGlass } from "react-icons/hi2";

interface ListPanelProps {
  title: string;
  action?: React.ReactNode;
  /** Hides the list on a phone while its content is open. */
  isHidden?: boolean;
  search: { value: string; onChange: (value: string) => void; label: string };
  children: React.ReactNode;
}

const ListPanel: React.FC<ListPanelProps> = ({
  title,
  action,
  isHidden,
  search,
  children,
}) => (
  <aside
    className={clsx(
      "fixed top-0 bottom-[72px] left-0 w-full lg:w-list flex-col bg-panel lg:border-r border-line",
      isHidden ? "hidden lg:flex" : "flex"
    )}
  >
    <div className="flex items-center justify-between h-[72px] pl-5 pr-3 shrink-0">
      <h1 className="text-[26px] font-bold tracking-tight">{title}</h1>
      {action}
    </div>
    <div className="relative mx-4 mb-3 shrink-0">
      <HiMagnifyingGlass
        size={20}
        className="absolute left-3.5 top-3 text-dim pointer-events-none"
      />
      <input
        type="search"
        value={search.value}
        onChange={(e) => search.onChange(e.target.value)}
        placeholder={search.label}
        aria-label={search.label}
        className="w-full h-11 rounded-2xl bg-field pl-11 pr-3 text-base placeholder:text-dim"
      />
    </div>
    <div className="flex-1 overflow-y-auto px-2 pb-3">{children}</div>
  </aside>
);

export default ListPanel;
