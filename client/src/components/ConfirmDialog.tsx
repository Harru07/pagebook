import { useEffect, useRef } from "react";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  pendingLabel?: string;
  cancelLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// A styled replacement for the browser's window.confirm() popup.
// It uses the native <dialog> element, which gives us Escape-to-close,
// focus trapping and the dimmed backdrop for free.
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  pendingLabel = "Deleting...",
  cancelLabel = "Cancel",
  pending = false,
  onConfirm,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // Escape key: let our state close it, not the browser.
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onCancel();
      }}
      // A click on the dimmed backdrop lands on the dialog element itself.
      onClick={(e) => {
        if (e.target === ref.current && !pending) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md border-[3px] border-ink bg-chalk p-0 text-ink shadow-hard-lg backdrop:bg-ink/60"
    >
      <div className="p-6">
        <h2 className="text-3xl">{title}</h2>
        <p className="mt-3 text-ink/80">{message}</p>
        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <button onClick={onCancel} disabled={pending} className="btn btn-ghost btn-sm bg-chalk hover:bg-ink hover:text-chalk">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} disabled={pending} className="btn btn-coral btn-sm">
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
