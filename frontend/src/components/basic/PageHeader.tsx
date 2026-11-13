interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  action,
}) => {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem] sm:leading-9">
          {title}
        </h1>

        {description && <p className="mt-1 text-ink-muted">{description}</p>}
      </div>

      {action}
    </div>
  );
};

export default PageHeader;
