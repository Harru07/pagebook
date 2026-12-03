interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const buttonClass = "btn btn-sm bg-chalk text-ink shadow-hard-sm hover:shadow-hard-md";

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-4">
      <button className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="border-[3px] border-ink bg-acid-yellow px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider">
        Page {page} of {totalPages}
      </span>
      <button
        className={buttonClass}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
