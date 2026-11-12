import { useId } from "react";
import clsx from "clsx";

import { controlClass, labelClass } from "./fieldClasses";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

const Textarea: React.FC<TextareaProps> = ({
  label,
  id,
  className,
  rows = 2,
  ...props
}) => {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className={labelClass}>
          {label}
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        className={clsx(
          controlClass,
          "resize-y",
          className,
        )}
        {...props}
      />
    </div>
  );
};

export default Textarea;
