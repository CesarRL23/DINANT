import Link from "next/link";
import { categorias } from "@/lib/productos";

export default function Pie() {
  return (
    <footer className="pie">
      <div className="pie-columnas">
        <div>
          <p className="logo logo-pie">DINANT</p>
          <p className="pie-texto">Alta joyería hecha para acompañar los momentos que importan.</p>
        </div>
        <div>
          <h4>Joyería</h4>
          {categorias.map((c) => (
            <Link key={c.slug} href={`/joyeria/${c.slug}`}>
              {c.nombre}
            </Link>
          ))}
          <Link href="/joyeria">Ver todo</Link>
        </div>
        <div>
          <h4>Servicios</h4>
          <span>Probador virtual</span>
          <span>Cuidado de tus joyas</span>
          <span>Grabado personalizado</span>
        </div>
        <div>
          <h4>La casa</h4>
          <Link href="/#la-casa">Nuestra historia</Link>
          <span>Contacto</span>
        </div>
      </div>
      <p className="pie-legal">© {new Date().getFullYear()} DINANT. Todos los derechos reservados.</p>
    </footer>
  );
}
