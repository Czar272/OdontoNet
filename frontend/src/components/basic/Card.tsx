import clsx from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div
      className={clsx(
        "rounded-card border border-line-subtle bg-surface p-6 shadow-card",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default Card;
