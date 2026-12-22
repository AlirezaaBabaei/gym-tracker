import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type DialogProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** "sheet" fills the phone screen; "prompt" is a small question. */
  size?: 'sheet' | 'prompt';
};

/** Mount it to open it, unmount it to close it. */
export function Dialog({ title, onClose, children, size = 'prompt' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={cn(
        'm-auto flex-col bg-floor text-ink backdrop:bg-on-mark/60 open:flex',
        size === 'sheet'
          ? 'h-dvh max-h-none w-full max-w-none sm:h-[80dvh] sm:max-w-xl sm:rounded-sm'
          : 'w-[calc(100%-2rem)] max-w-md rounded-sm',
      )}
    >
      <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-2">
        <h2 id={titleId} className="text-2xl">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 min-h-11 px-2 font-medium text-ink-soft hover:text-ink"
        >
          Close
        </button>
      </div>
      {children}
    </dialog>
  );
}
