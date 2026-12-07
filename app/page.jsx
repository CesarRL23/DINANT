import Link from "next/link";
import { categorias, productos, productosDe } from "@/lib/productos";
import TarjetaProducto from "@/components/TarjetaProducto";

export default function Inicio() {
  return (
    <main>
      <section className="hero">
        <div className="hero-texto">
          <p className="eyebrow">Colección Eternidad</p>
          <h1>
            El arte
            <br />
            de <em>brillar</em>
          </h1>
          <p>
            Diamantes y oro de 18 quilates, trabajados con paciencia para durar toda una vida. Y ahora, puedes verlos
            en ti antes de elegir.
          </p>
          <div className="acciones">
            <Link href="/joyeria" className="boton">
              Descubrir la colección
            </Link>
            <Link href="/producto/anillo-eternidad" className="enlace">
              Probar el Anillo Eternidad
            </Link>
          </div>
        </div>
        <div className="hero-imagen">
          <img src="/productos/anillo-eternidad.webp" alt="Anillo Eternidad de DINANT" />
        </div>
      </section>

      <section className="seccion">
        <h2 className="titulo-seccion">Explora por categoría</h2>
        <div className="categorias">
          {categorias.map((c) => {
            const portada = productosDe(c.slug).at(-1);
            return (
              <Link key={c.slug} href={`/joyeria/${c.slug}`} className="categoria">
                <div className="categoria-imagen">
                  <img src={portada.imagen} alt="" />
                </div>
                <h3>{c.nombre}</h3>
                <p>{c.descripcion}</p>
                <span className="enlace">Ver {c.nombre.toLowerCase()}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="banda-probador">
        <div className="banda-contenido">
          <p className="eyebrow">Probador virtual DINANT</p>
          <h2>
            Mírate con ella <em>antes de elegirla</em>
          </h2>
          <ol className="pasos">
            <li>
              <span>I</span>
              <h4>Elige tu joya</h4>
              <p>Entra a cualquier anillo o collar de la colección.</p>
            </li>
            <li>
              <span>II</span>
              <h4>Enciende tu cámara</h4>
              <p>Pulsa “Pruébatelo” desde tu celular o computador.</p>
            </li>
            <li>
              <span>III</span>
              <h4>Mírate en tiempo real</h4>
              <p>La joya sigue tus movimientos. Tu imagen nunca sale de tu dispositivo.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="seccion">
        <h2 className="titulo-seccion">Selección DINANT</h2>
        <div className="rejilla">
          {productos.map((p) => (
            <TarjetaProducto key={p.id} producto={p} />
          ))}
        </div>
      </section>

      <section className="la-casa" id="la-casa">
        <p className="eyebrow">La casa DINANT</p>
        <blockquote>
          “Una joya no se compra para un día. Se elige para acompañar una historia.”
        </blockquote>
        <p>
          En DINANT cada pieza nace del oficio: oro de 18 quilates, piedras seleccionadas una a una y acabados hechos a
          mano. Creamos joyas para las promesas, los aniversarios y los días que merecen recordarse.
        </p>
      </section>
    </main>
  );
}
