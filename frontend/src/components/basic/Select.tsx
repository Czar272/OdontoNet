import { useId } from "react";
import clsx from "clsx";

import { controlClass, labelClass } from "./fieldClasses";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

const Select: React.FC<SelectProps> = ({
  label,
  id,
  className,
  children,
  ...props
}) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className={labelClass}>
          {label}
        </label>
      )}

      <select
        id={selectId}
        className={clsx(
          controlClass,
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
};

export default Select;
