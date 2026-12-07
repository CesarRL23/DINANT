import { notFound } from "next/navigation";
import { categorias, buscarCategoria, productosDe } from "@/lib/productos";
import Listado from "@/components/Listado";

export const dynamicParams = false;

export function generateStaticParams() {
  return categorias.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }) {
  const { categoria } = await params;
  return { title: buscarCategoria(categoria)?.nombre };
}

export default async function Categoria({ params }) {
  const { categoria } = await params;
  const c = buscarCategoria(categoria);
  if (!c) notFound();
  return <Listado titulo={c.nombre} descripcion={c.descripcion} items={productosDe(c.slug)} activa={c.slug} />;
}
