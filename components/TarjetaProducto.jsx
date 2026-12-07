import Link from "next/link";
import { precioTexto } from "@/lib/productos";

export default function TarjetaProducto({ producto }) {
  return (
    <Link href={`/producto/${producto.id}`} className="tarjeta">
      <div className="tarjeta-imagen">
        <img src={producto.imagen} alt={producto.nombre} loading="lazy" />
        <span className="tarjeta-sello">Pruébatelo</span>
      </div>
      <h3>{producto.nombre}</h3>
      <p className="tarjeta-material">{producto.material}</p>
      <p className="tarjeta-precio">{precioTexto(producto)}</p>
    </Link>
  );
}
