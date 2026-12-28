import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="sheet-handle" />
        <button type="button" className="sheet-close" aria-label="Fermer" onClick={onClose}>
          <X size={19} />
        </button>
        {children}
      </section>
    </div>
  );
}
