"use client";

import clsx from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
  secondary?: boolean;
  danger?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  type = "button",
  fullWidth,
  secondary,
  danger,
  className,
  ...props
}) => (
  <button
    type={type}
    className={clsx(
      "inline-flex justify-center items-center min-h-[48px] rounded-full px-6 font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed",
      fullWidth && "w-full",
      secondary && "bg-field hover:bg-selected",
      danger && "bg-[#b3261e] text-white hover:bg-[#99201a]",
      !secondary && !danger && "bg-accent text-on-accent hover:brightness-105",
      className
    )}
    {...props}
  />
);

export default Button;
