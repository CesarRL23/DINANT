"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// El probador (cámara + detección) solo se descarga cuando el cliente lo abre
const Probador = dynamic(() => import("@/components/Probador"), { ssr: false });

export default function BotonProbar({ producto }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button className="boton boton-ancho" onClick={() => setAbierto(true)}>
        <IconoCamara />
        Pruébatelo con tu cámara
      </button>
      {abierto && <Probador producto={producto} onCerrar={() => setAbierto(false)} />}
    </>
  );
}

function IconoCamara() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.6l1.5-2h6.8l1.5 2h2.6A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <circle cx="12" cy="13" r="3.6" />
    </svg>
  );
}
