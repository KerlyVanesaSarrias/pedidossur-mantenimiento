import { useEffect, useRef, type ReactNode } from 'react';
import Icono from './Icono.tsx';

/** Ventana emergente accesible: se cierra con Escape o con el botón ×. */
interface PropsModal {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
  ancho?: number;
}

export default function Modal({ titulo, onCerrar, children, ancho = 460 }: PropsModal) {
  const ref = useRef<HTMLDivElement>(null);
  // useRef guarda la función de cierre sin volver a ejecutar el efecto en cada render
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('input, select, textarea')?.focus();
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && cerrar.current();
    window.addEventListener('keydown', alTeclear);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      anterior?.focus?.();
    };
  }, []);

  return (
    <div className="velo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal card" role="dialog" aria-modal="true" aria-label={titulo} ref={ref} style={{ width: `min(${ancho}px, 100%)` }}>
        <div className="modal-cab">
          <h3>{titulo}</h3>
          <button type="button" className="btn icono-solo" onClick={onCerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
