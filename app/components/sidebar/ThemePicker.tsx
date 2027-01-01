"use client";

import { useState } from "react";
import clsx from "clsx";
import { HiMoon, HiSun } from "react-icons/hi2";

import { getTheme, setTheme, Theme } from "@/app/libs/theme";

const OPTIONS = [
  { value: "light", label: "Light", icon: HiSun },
  { value: "dark", label: "Dark", icon: HiMoon },
] as const;

/** Only rendered inside an open dialog, so it never runs on the server. */
const ThemePicker = () => {
  const [theme, setCurrent] = useState<Theme>(getTheme);

  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-field">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => {
            setTheme(value);
            setCurrent(value);
          }}
          className={clsx(
            "h-11 rounded-xl flex items-center justify-center gap-2 font-semibold transition",
            theme === value ? "bg-panel shadow-sm" : "text-dim"
          )}
        >
          <Icon size={18} />
          {label}
        </button>
      ))}
    </div>
  );
};

export default ThemePicker;
