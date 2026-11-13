interface TableProps {
  children: React.ReactNode;
}

const Table: React.FC<TableProps> = ({ children }) => {
  return (
    <div className="overflow-hidden rounded-card border border-line-subtle bg-surface shadow-card">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
};

export default Table;
