import Link from "next/link";
import { categorias } from "@/lib/productos";
import TarjetaProducto from "@/components/TarjetaProducto";

export default function Listado({ titulo, descripcion, items, activa }) {
  return (
    <main className="listado">
      <div className="listado-cabecera">
        <h1>{titulo}</h1>
        {descripcion && <p>{descripcion}</p>}
        <nav className="filtros" aria-label="Categorías">
          <Link href="/joyeria" className={!activa ? "activo" : ""}>
            Todo
          </Link>
          {categorias.map((c) => (
            <Link key={c.slug} href={`/joyeria/${c.slug}`} className={activa === c.slug ? "activo" : ""}>
              {c.nombre}
            </Link>
          ))}
        </nav>
      </div>
      <p className="conteo">{items.length} {items.length === 1 ? "pieza" : "piezas"}</p>
      <div className="rejilla">
        {items.map((p) => (
          <TarjetaProducto key={p.id} producto={p} />
        ))}
      </div>
    </main>
  );
}
