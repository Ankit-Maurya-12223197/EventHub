import {
  useEffect,
  useRef,
  useId,
} from "react";

import { X } from "lucide-react";

export default function Modal({
  title,
  children,
  onClose,
  closeDisabled = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  function handleCancel(event) {
    event.preventDefault();

    if (!closeDisabled) {
      onClose();
    }
  }

  function handleBackdropClick(event) {
    if (
      event.target === event.currentTarget &&
      !closeDisabled
    ) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className="
        fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-2rem)]
        max-w-lg overflow-y-auto
        rounded-2xl bg-white p-0
        text-slate-900 shadow-2xl
        backdrop:bg-slate-950/60
        backdrop:backdrop-blur-sm
      "
    >
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <h2
            id={titleId}
            className="text-xl font-bold"
          >
            {title}
          </h2>

          <button
            type="button"
            aria-label="Close modal"
            disabled={closeDisabled}
            onClick={onClose}
            className="
              rounded-lg p-2 text-slate-400
              hover:bg-slate-100
              hover:text-slate-700
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <X size={22} />
          </button>
        </div>

        {children}
      </div>
    </dialog>
  );
}