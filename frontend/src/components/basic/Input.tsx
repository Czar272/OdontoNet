import { useId } from "react";
import clsx from "clsx";

import { controlClass, labelClass } from "./fieldClasses";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const Input: React.FC<InputProps> = ({ label, id, className, ...props }) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className={labelClass}>
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={clsx(
          controlClass,
          className,
        )}
        {...props}
      />
    </div>
  );
};

export default Input;
