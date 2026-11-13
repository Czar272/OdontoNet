import clsx from "clsx";
import { Search } from "lucide-react";

import Input from "./Input";

/** Campo de búsqueda con lupa decorativa. */
export default function SearchInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative min-w-0">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-subtle"
      />
      <Input {...props} className={clsx("w-full !pl-8", className)} />
    </div>
  );
}
