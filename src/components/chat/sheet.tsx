import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";

/** A view over the chat: the whole screen on a phone, the right side on a laptop. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="top">
        <h2>{title}</h2>
        <button className="close" onClick={onClose} aria-label="Close"><Icon name="x" size={22} /></button>
      </div>
      {children}
    </dialog>
  );
}
