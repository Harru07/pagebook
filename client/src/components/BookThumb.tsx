import { useState } from "react";

// A small book cover. Falls back to a blue title tile if the image is missing.
export default function BookThumb({ src, title }: { src: string | null; title: string | null }) {
  const [failed, setFailed] = useState(false);
  const name = title ?? "Book";
  return (
    <div className="aspect-[2/3] overflow-hidden border-[3px] border-ink bg-bone">
      {src && !failed ? (
        <img
          src={src}
          alt={`Cover of ${name}`}
          loading="lazy"
          onError={() => setFailed(true)}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 1) setFailed(true);
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-electric-blue p-1 text-center font-display text-[0.6rem] font-black leading-tight text-chalk">
          {name}
        </div>
      )}
    </div>
  );
}
