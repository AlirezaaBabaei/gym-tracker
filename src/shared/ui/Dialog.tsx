import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type DialogProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** "sheet" fills the phone screen; "prompt" is a small question with its own buttons. */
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
        'm-auto flex-col text-print backdrop:bg-[#0b1220]/50 open:flex',
        size === 'sheet'
          ? 'h-dvh max-h-none w-full max-w-none squared-paper sm:h-[80dvh] sm:max-w-100'
          : 'w-[calc(100%-26px)] max-w-72 border-[1.5px] border-pen bg-box',
      )}
    >
      <div className="flex items-end justify-between gap-4 px-3 pt-2">
        <h2 id={titleId}>{title}</h2>
        {size === 'sheet' && (
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 h-8 px-2 underline underline-offset-4 hover:decoration-2"
          >
            Close
          </button>
        )}
      </div>
      {children}
    </dialog>
  );
}
