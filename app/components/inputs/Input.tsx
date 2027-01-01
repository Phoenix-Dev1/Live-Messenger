"use client";

import clsx from "clsx";
import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";

interface InputProps {
  label: string;
  id: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  register: UseFormRegister<FieldValues>;
  errors: FieldErrors;
  disabled?: boolean;
}

const Input: React.FC<InputProps> = ({
  label,
  id,
  type = "text",
  autoComplete,
  required,
  register,
  errors,
  disabled,
}) => (
  <div>
    <label htmlFor={id} className="block text-sm font-semibold mb-1.5">
      {label}
    </label>
    <input
      id={id}
      type={type}
      autoComplete={autoComplete ?? id}
      disabled={disabled}
      aria-invalid={!!errors[id]}
      aria-describedby={errors[id] ? `${id}-error` : undefined}
      {...register(id, { required })}
      className={clsx(
        "block w-full h-[50px] rounded-2xl bg-field px-4 text-base border disabled:opacity-50",
        errors[id] ? "border-accent" : "border-transparent"
      )}
    />
    {errors[id] && (
      <p id={`${id}-error`} className="text-accent text-sm mt-1.5">
        Please fill in this field
      </p>
    )}
  </div>
);

export default Input;
