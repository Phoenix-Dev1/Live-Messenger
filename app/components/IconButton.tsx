"use client";

import clsx from "clsx";

interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

/** Round 44px button. The label is read aloud and shown on hover. */
const IconButton: React.FC<IconButtonProps> = ({
  label,
  className,
  type = "button",
  ...props
}) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={clsx(
      "w-11 h-11 shrink-0 rounded-full grid place-items-center transition hover:bg-field disabled:opacity-50",
      className
    )}
    {...props}
  />
);

export default IconButton;
