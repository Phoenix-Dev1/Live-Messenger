"use client";

import ReactSelect from "react-select";

type Option = { value: string; label: string };

interface SelectProps {
  label: string;
  value?: Option[];
  onChange: (value: readonly Option[]) => void;
  options: Option[];
  disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({
  label,
  value,
  onChange,
  options,
  disabled,
}) => (
  <div>
    <label htmlFor="members" className="block text-sm font-semibold mb-1.5">
      {label}
    </label>
    <ReactSelect
      inputId="members"
      instanceId="members"
      unstyled
      isMulti
      isDisabled={disabled}
      value={value}
      onChange={onChange}
      options={options}
      placeholder="Choose people"
      menuPlacement="auto"
      maxMenuHeight={200}
      classNames={{
        control: () => "rounded-2xl bg-field px-3 min-h-[50px]",
        placeholder: () => "text-dim",
        valueContainer: () => "gap-1.5 py-2",
        multiValue: () => "bg-selected rounded-full pl-3 pr-1 py-1",
        multiValueRemove: () => "px-1.5 hover:text-accent",
        indicatorsContainer: () => "text-dim gap-2",
        menu: () =>
          "mt-2 rounded-2xl bg-panel border border-line shadow-xl overflow-hidden",
        option: ({ isFocused }) =>
          isFocused ? "px-4 py-3 bg-field" : "px-4 py-3",
        noOptionsMessage: () => "px-4 py-3 text-dim",
      }}
    />
  </div>
);

export default Select;
