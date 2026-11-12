import clsx from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  type = "button",
  className,
  ...props
}) => {
  return (
    <button
      type={type}
      className={clsx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-sm font-semibold transition",
        "disabled:cursor-not-allowed disabled:opacity-55",
        {
          "border-transparent bg-primary text-primary-fg shadow-card hover:bg-primary-hover disabled:hover:bg-primary":
            variant === "primary",

          "border-line-strong bg-surface text-primary shadow-card hover:bg-surface-sunken hover:border-gray-400/60 disabled:hover:bg-surface":
            variant === "secondary",

          "border-transparent bg-danger-solid text-white shadow-card hover:bg-danger-hover disabled:hover:bg-danger-solid":
            variant === "danger",
        },
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
