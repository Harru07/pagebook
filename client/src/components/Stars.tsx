// Read-only stars, for example "★★★★☆".
export function Stars({ value }: { value: number }) {
  return (
    <span aria-label={`${value} out of 5 stars`} className="whitespace-nowrap text-lg tracking-wide">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? "text-ink" : "text-ink/20"}>
          &#9733;
        </span>
      ))}
    </span>
  );
}

// Clickable stars for the review form.
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
          aria-pressed={n === value}
          className={`h-11 w-11 border-[3px] border-ink text-2xl leading-none transition ${
            n <= value ? "bg-acid-yellow shadow-hard-sm" : "bg-chalk hover:bg-bone"
          }`}
        >
          &#9733;
        </button>
      ))}
    </div>
  );
}
