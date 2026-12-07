import Link from "next/link";
import { notFound } from "next/navigation";
import { productos, buscarProducto, buscarCategoria, precioTexto } from "@/lib/productos";
import TarjetaProducto from "@/components/TarjetaProducto";
import BotonProbar from "@/components/BotonProbar";

export const dynamicParams = false;

export function generateStaticParams() {
  return productos.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = buscarProducto(id);
  return p ? { title: p.nombre, description: p.descripcion } : {};
}

export default async function Producto({ params }) {
  const { id } = await params;
  const p = buscarProducto(id);
  if (!p) notFound();
  const categoria = buscarCategoria(p.categoria);
  const relacionados = productos.filter((x) => x.id !== p.id).slice(0, 3);

  return (
    <main>
      <nav className="migas" aria-label="Ruta">
        <Link href="/">Inicio</Link>
        <span>/</span>
        <Link href={`/joyeria/${categoria.slug}`}>{categoria.nombre}</Link>
        <span>/</span>
        <span aria-current="page">{p.nombre}</span>
      </nav>

      <section className="ficha">
        <div className="ficha-imagen">
          <img src={p.imagen} alt={p.nombre} />
        </div>

        <div className="ficha-info">
          <p className="eyebrow">{categoria.nombre}</p>
          <h1>{p.nombre}</h1>
          <p className="ficha-material">{p.material}</p>
          <p className="ficha-precio">{precioTexto(p)}</p>

          <BotonProbar producto={p} />
          <p className="ficha-nota">
            {p.prueba.modo === "anillo"
              ? "Muestra el dorso de tu mano a la cámara para ver el anillo en tu dedo anular."
              : "Mírate de frente a la cámara para ver el collar puesto."}
          </p>

          <p className="ficha-descripcion">{p.descripcion}</p>

          <details open>
            <summary>Detalles de la pieza</summary>
            <ul>
              {p.detalles.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>
          <details>
            <summary>Cuidado de tu joya</summary>
            <p>
              Guárdala por separado en su estuche, lejos de perfumes y cremas. Límpiala con un paño suave y seco. Te
              recomendamos una revisión de engastes una vez al año.
            </p>
          </details>
          <details>
            <summary>Empaque DINANT</summary>
            <p>Cada pieza se entrega en su estuche DINANT con certificado de autenticidad.</p>
          </details>
        </div>
      </section>

      <section className="seccion">
        <h2 className="titulo-seccion">También te puede gustar</h2>
        <div className="rejilla">
          {relacionados.map((r) => (
            <TarjetaProducto key={r.id} producto={r} />
          ))}
        </div>
      </section>
    </main>
  );
}
