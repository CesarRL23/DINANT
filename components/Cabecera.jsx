import Link from "next/link";
import { categorias } from "@/lib/productos";

export default function Cabecera() {
  return (
    <header className="cabecera">
      <div className="anuncio">
        Nuevo: pruébate cualquier joya con la cámara de tu celular o computador
      </div>
      <div className="cabecera-marca">
        <Link href="/" className="logo" aria-label="DINANT, inicio">
          DINANT
        </Link>
      </div>
      <nav className="cabecera-nav" aria-label="Principal">
        <Link href="/joyeria">Toda la joyería</Link>
        {categorias.map((c) => (
          <Link key={c.slug} href={`/joyeria/${c.slug}`}>
            {c.nombre}
          </Link>
        ))}
        <Link href="/#la-casa">La casa</Link>
      </nav>
    </header>
  );
}
