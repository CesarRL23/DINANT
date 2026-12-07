import { productos } from "@/lib/productos";
import Listado from "@/components/Listado";

export const metadata = { title: "Toda la joyería" };

export default function Joyeria() {
  return <Listado titulo="Toda la joyería" descripcion="Cada pieza puede probarse con tu cámara." items={productos} />;
}
