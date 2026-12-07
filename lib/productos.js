// Catálogo de DINANT.
// Para agregar una joya: pon la imagen (PNG o WebP con fondo transparente) en /public/productos
// y agrega un objeto aquí. Nombres, materiales y descripciones son de ejemplo: cámbialos por los reales.
//
// Campos del probador con cámara (objeto "prueba"):
//  - modo: "collar" (usa la cara), "aretes" (usa la cara) o "anillo" (usa la mano)
//  - ancho: tamaño de la joya. Collar/aretes: en relación al ancho de la cara.
//           Anillo: en relación al largo del dedo anular.
//  - bajada (collar): qué tan abajo del mentón empieza el collar, en altura de cara
//  - enganche (aretes): punto de la imagen (0 a 1 desde arriba) que va en el lóbulo

export const categorias = [
  {
    slug: "anillos",
    nombre: "Anillos",
    descripcion: "Promesas que se llevan todos los días.",
  },
  {
    slug: "collares",
    nombre: "Collares",
    descripcion: "Luz que enmarca el rostro.",
  },
];

export const productos = [
  {
    id: "anillo-eternidad",
    nombre: "Anillo Eternidad",
    categoria: "anillos",
    material: "Oro blanco 18k · Diamantes",
    precio: null,
    imagen: "/productos/anillo-eternidad.webp",
    descripcion:
      "Una fila continua de diamantes de talla brillante, engastados en garras para dejar pasar la luz desde cada ángulo. Un símbolo de amor que no tiene principio ni fin.",
    detalles: ["Oro blanco de 18 quilates", "Diamantes de talla brillante", "Engaste de garras", "Acabado pulido a espejo"],
    // En la cámara se arma la banda con la foto de una piedra, envuelta alrededor del dedo
    prueba: { modo: "anillo", ancho: 1.0, banda: 0.5, imagen: "/productos/anillo-eternidad-piedra.webp" },
  },
  {
    id: "collar-corazon",
    nombre: "Collar Corazón",
    categoria: "collares",
    material: "Oro amarillo 18k",
    precio: null,
    imagen: "/productos/collar-corazon.webp",
    descripcion:
      "Un corazón de oro con volumen suave, suspendido de una cadena torzal que atrapa la luz con cada movimiento.",
    detalles: ["Oro amarillo de 18 quilates", "Dije de corazón en volumen", "Cadena torzal", "Cierre de mosquetón"],
    prueba: { modo: "collar", ancho: 0.95, bajada: 0.28 },
  },
  {
    id: "collar-espiga",
    nombre: "Collar Espiga",
    categoria: "collares",
    material: "Oro amarillo 18k",
    precio: null,
    imagen: "/productos/collar-espiga.webp",
    descripcion:
      "Eslabones en forma de espiga que se entrelazan en una línea fluida. Delicado para el día, luminoso para la noche.",
    detalles: ["Oro amarillo de 18 quilates", "Eslabón espiga", "Largo princesa", "Cierre de mosquetón"],
    prueba: { modo: "collar", ancho: 1.0, bajada: 0.3 },
  },
  {
    id: "collar-gala",
    nombre: "Collar Gala",
    categoria: "collares",
    material: "Oro blanco 18k · Diamantes",
    precio: null,
    imagen: "/productos/collar-gala.webp",
    descripcion:
      "Una cascada de diamantes en talla pera y brillante que se abre sobre el escote. Pensado para las noches que se recuerdan.",
    detalles: ["Oro blanco de 18 quilates", "Diamantes talla pera y brillante", "Diseño en cascada", "Cierre de seguridad"],
    prueba: { modo: "collar", ancho: 1.2, bajada: 0.24 },
  },
];

export function buscarProducto(id) {
  return productos.find((p) => p.id === id);
}

export function buscarCategoria(slug) {
  return categorias.find((c) => c.slug === slug);
}

export function productosDe(slug) {
  return productos.filter((p) => p.categoria === slug);
}

export function precioTexto(p) {
  return p.precio
    ? new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(p.precio)
    : "Precio a consultar";
}
