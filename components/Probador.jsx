"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Versión de MediaPipe instalada (debe coincidir con package.json)
const MEDIAPIPE_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const MODELO_CARA =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const MODELO_MANO =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// Puntos del modelo de cara de MediaPipe (478 puntos)
const CARA = { frente: 10, menton: 152, nariz: 1, mejillaIzq: 234, mejillaDer: 454, orejaIzq: 93, orejaDer: 323 };
// Puntos del modelo de mano (21 puntos): base y primer nudillo del dedo anular
const MANO = { anularBase: 13, anularNudillo: 14, medioBase: 9, meniqueBase: 17 };

export default function Probador({ producto, onCerrar }) {
  const usaMano = producto.prueba.modo === "anillo";
  const [estado, setEstado] = useState("cargando"); // cargando | listo | error
  const [error, setError] = useState("");
  const [detectado, setDetectado] = useState(true);
  const [escala, setEscala] = useState(1);
  const [altura, setAltura] = useState(0);
  const [camara, setCamara] = useState("user"); // user = frontal | environment = trasera
  const [hayVariasCamaras, setHayVariasCamaras] = useState(false);
  const [foto, setFoto] = useState(null); // { url, blob }
  const [zoom, setZoom] = useState(null); // punto ampliado de la foto { x, y } en %
  const [destello, setDestello] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(0);
  const imagenRef = useRef(null);
  const suavizadoRef = useRef(null);
  const detectadoRef = useRef(true);
  const intentoRef = useRef(0);
  const camaraRef = useRef("user");
  const ajustesRef = useRef({ escala, altura });
  ajustesRef.current = { escala, altura };

  const dibujar = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const detector = detectorRef.current;
    if (!video || !canvas || !detector) return;

    if (video.readyState >= 2) {
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const resultado = detector.detectForVideo(video, performance.now());
      const puntos = usaMano ? resultado.landmarks?.[0] : resultado.faceLandmarks?.[0];
      const hay = Boolean(puntos);
      if (hay !== detectadoRef.current) {
        detectadoRef.current = hay;
        setDetectado(hay);
      }

      const img = imagenRef.current;
      if (puntos && img?.complete && img.naturalWidth) {
        const medidas = usaMano ? medirMano(puntos, canvas.width, canvas.height) : medirCara(puntos, canvas.width, canvas.height);
        suavizadoRef.current = suavizar(suavizadoRef.current, medidas);
        const m = suavizadoRef.current;
        const { escala, altura } = ajustesRef.current;
        const { prueba } = producto;
        if (prueba.modo === "anillo") dibujarAnillo(ctx, img, m, prueba, escala, altura);
        else if (prueba.modo === "aretes") dibujarAretes(ctx, img, m, prueba, escala, altura);
        else dibujarCollar(ctx, img, m, prueba, escala, altura);
      } else if (!puntos) {
        suavizadoRef.current = null;
      }
    }
    frameRef.current = requestAnimationFrame(dibujar);
  }, [producto, usaMano]);

  const apagar = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const encender = useCallback(async () => {
    const intento = ++intentoRef.current;
    setEstado("cargando");
    setError("");
    let stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Este navegador no permite usar la cámara. Prueba con Chrome, Safari o Edge actualizados.");
      }
      if (!imagenRef.current) {
        const img = new Image();
        // Algunas joyas usan una imagen especial para la cámara (ej. la piedra del anillo)
        img.src = producto.prueba.imagen ?? producto.imagen;
        imagenRef.current = img;
      }

      const camaraPedida = navigator.mediaDevices.getUserMedia({
        video: { facingMode: camaraRef.current, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      camaraPedida.then((s) => (stream = s)).catch(() => {});
      const [, detector] = await Promise.all([camaraPedida, detectorRef.current ?? crearDetector(usaMano)]);
      // Si el probador se cerró (o se reintentó) mientras cargaba, se descarta este intento
      if (intento !== intentoRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        if (detector !== detectorRef.current) detector.close();
        return;
      }
      streamRef.current = stream;
      detectorRef.current = detector;
      suavizadoRef.current = null;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setEstado("listo");
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(dibujar);

      // Con el permiso ya dado, se puede saber si el equipo tiene más de una cámara
      const equipos = await navigator.mediaDevices.enumerateDevices();
      setHayVariasCamaras(equipos.filter((d) => d.kind === "videoinput").length > 1);
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      if (intento !== intentoRef.current) return;
      apagar();
      setEstado("error");
      setError(mensajeDeError(e));
    }
  }, [apagar, dibujar, producto.imagen, producto.prueba.imagen, usaMano]);

  const girarCamara = () => {
    const nueva = camaraRef.current === "user" ? "environment" : "user";
    camaraRef.current = nueva;
    setCamara(nueva);
    apagar();
    encender();
  };

  const tomarFoto = () => {
    const video = videoRef.current;
    const capa = canvasRef.current;
    if (!video?.videoWidth) return;
    const lienzo = document.createElement("canvas");
    lienzo.width = video.videoWidth;
    lienzo.height = video.videoHeight;
    const ctx = lienzo.getContext("2d");
    // Con la cámara frontal la foto se guarda como espejo, igual a lo que se ve en pantalla
    if (camaraRef.current === "user") {
      ctx.translate(lienzo.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    ctx.drawImage(capa, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    firmar(ctx, lienzo.width, lienzo.height);

    setDestello(true);
    setTimeout(() => setDestello(false), 350);
    lienzo.toBlob((blob) => blob && setFoto({ blob, url: URL.createObjectURL(blob) }), "image/jpeg", 0.92);
  };

  const cerrarFoto = () => {
    setFoto(null);
    setZoom(null);
  };

  const guardarFoto = async () => {
    const archivo = new File([foto.blob], `DINANT-${producto.id}.jpg`, { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [archivo] })) {
      try {
        await navigator.share({ files: [archivo], title: `${producto.nombre} · DINANT` });
      } catch {
        // El cliente canceló el menú de compartir
      }
      return;
    }
    const enlace = document.createElement("a");
    enlace.href = foto.url;
    enlace.download = archivo.name;
    enlace.click();
  };

  const puntoZoom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  // Libera la memoria de la foto anterior
  useEffect(() => () => foto && URL.revokeObjectURL(foto.url), [foto]);

  // Se enciende al abrir; al cerrar se apaga la cámara y se libera el detector
  useEffect(() => {
    encender();
    const alTeclear = (e) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", alTeclear);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = "";
      intentoRef.current++;
      apagar();
      detectorRef.current?.close();
      detectorRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aviso = usaMano
    ? camara === "user"
      ? "Muestra el dorso de tu mano a la cámara"
      : "Enfoca el dorso de tu mano"
    : "Mírate de frente a la cámara";

  return (
    <div className="probador" role="dialog" aria-modal="true" aria-label={`Probador virtual: ${producto.nombre}`}>
      <div className="probador-barra">
        <div>
          <p className="eyebrow">Probador virtual</p>
          <p className="probador-nombre">{producto.nombre}</p>
        </div>
        <button className="probador-circulo" onClick={onCerrar} aria-label="Cerrar probador">
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>

      <div className="probador-escena">
        <div className={`espejo${camara === "user" ? " volteado" : ""}`}>
          <video ref={videoRef} playsInline muted />
          <canvas ref={canvasRef} />
        </div>

        {estado === "cargando" && (
          <div className="probador-velo">
            <div className="girando" />
            <p>Preparando el probador…</p>
            <p className="probador-privacidad">Tu imagen se procesa solo en este dispositivo. No se graba ni se envía.</p>
          </div>
        )}
        {estado === "error" && (
          <div className="probador-velo">
            <p className="probador-titulo">No pudimos abrir la cámara</p>
            <p>{error}</p>
            <button className="boton boton-claro" onClick={encender}>
              Intentar de nuevo
            </button>
          </div>
        )}
        {estado === "listo" && !detectado && <div className="probador-aviso">{aviso}</div>}
        {destello && <div className="probador-destello" />}
      </div>

      <div className="probador-ajustes">
        <label>
          Tamaño
          <input type="range" min="0.6" max="1.6" step="0.01" value={escala} onChange={(e) => setEscala(+e.target.value)} />
        </label>
        <label>
          Posición
          <input type="range" min="-0.25" max="0.25" step="0.005" value={altura} onChange={(e) => setAltura(+e.target.value)} />
        </label>
      </div>

      <div className="probador-controles">
        <div>
          {hayVariasCamaras && (
            <button
              className="probador-circulo"
              onClick={girarCamara}
              disabled={estado === "cargando"}
              aria-label={camara === "user" ? "Usar la cámara trasera" : "Usar la cámara frontal"}
              title="Girar cámara"
            >
              <IconoGirar />
            </button>
          )}
        </div>
        <button className="obturador" onClick={tomarFoto} disabled={estado !== "listo"} aria-label="Tomar foto">
          <span />
        </button>
        <div />
      </div>

      {foto && (
        <div className="foto" role="dialog" aria-label="Tu foto con la joya">
          <div className="probador-barra">
            <div>
              <p className="eyebrow">Tu foto</p>
              <p className="probador-nombre">{producto.nombre}</p>
            </div>
            <button className="probador-circulo" onClick={cerrarFoto} aria-label="Volver a la cámara">
              <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          <div
            className={`foto-marco${zoom ? " ampliada" : ""}`}
            onClick={(e) => setZoom(zoom ? null : puntoZoom(e))}
            onPointerMove={(e) => zoom && setZoom(puntoZoom(e))}
          >
            <img
              src={foto.url}
              alt={`Foto con ${producto.nombre}`}
              style={zoom ? { transform: "scale(2.6)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              draggable={false}
            />
          </div>
          <p className="foto-pista">{zoom ? "Mueve el dedo para recorrer · toca para alejar" : "Toca la foto para ver el detalle"}</p>

          <div className="foto-acciones">
            <button className="boton boton-borde-claro" onClick={cerrarFoto}>
              Tomar otra
            </button>
            <button className="boton boton-claro" onClick={guardarFoto}>
              Guardar foto
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Firma DINANT en la esquina de la foto
function firmar(ctx, W, H) {
  const familia = getComputedStyle(document.documentElement).getPropertyValue("--font-serif").trim() || "serif";
  const tam = Math.round(Math.max(W, H) * 0.028);
  ctx.save();
  ctx.font = `400 ${tam}px ${familia}`;
  ctx.letterSpacing = `${Math.round(tam * 0.45)}px`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = tam * 0.4;
  ctx.fillText("DINANT", W - tam * 0.9, H - tam * 0.8);
  ctx.restore();
}

function IconoGirar() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.6l1.5-2h6.8l1.5 2h2.6A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <path d="M8.6 12.2a3.5 3.5 0 0 1 6.2-1.6M15.4 13.8a3.5 3.5 0 0 1-6.2 1.6" />
      <path d="M15 8.6v2.2h-2.2M9 17.4v-2.2h2.2" />
    </svg>
  );
}

// ---------- Detectores ----------

async function crearDetector(usaMano) {
  const { FaceLandmarker, HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const archivos = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
  const Clase = usaMano ? HandLandmarker : FaceLandmarker;
  const opciones = (delegate) => ({
    baseOptions: { modelAssetPath: usaMano ? MODELO_MANO : MODELO_CARA, delegate },
    runningMode: "VIDEO",
    ...(usaMano ? { numHands: 1 } : { numFaces: 1 }),
  });
  try {
    return await Clase.createFromOptions(archivos, opciones("GPU"));
  } catch {
    // Algunos equipos no tienen GPU disponible para el navegador
    return await Clase.createFromOptions(archivos, opciones("CPU"));
  }
}

function mensajeDeError(e) {
  if (e?.name === "NotAllowedError")
    return "El navegador no tiene permiso para usar la cámara. Actívalo desde el ícono junto a la dirección de la página y vuelve a intentar.";
  if (e?.name === "NotFoundError") return "No encontramos ninguna cámara en este dispositivo.";
  if (e?.name === "NotReadableError") return "La cámara está siendo usada por otra aplicación. Ciérrala y vuelve a intentar.";
  return e?.message || "Ocurrió un error inesperado.";
}

// ---------- Medidas ----------

function medirCara(puntos, W, H) {
  const p = (i) => ({ x: puntos[i].x * W, y: puntos[i].y * H });
  const izq = p(CARA.mejillaIzq);
  const der = p(CARA.mejillaDer);
  const nariz = p(CARA.nariz);
  const dIzq = dist(nariz, izq);
  const dDer = dist(nariz, der);
  return {
    ref: dist(izq, der), // ancho de la cara
    alto: dist(p(CARA.frente), p(CARA.menton)),
    giro: Math.atan2(der.y - izq.y, der.x - izq.x),
    lado: dIzq / (dIzq + dDer), // 0.5 = de frente
    orejaIzq: p(CARA.orejaIzq),
    orejaDer: p(CARA.orejaDer),
    menton: p(CARA.menton),
    centro: { x: (izq.x + der.x) / 2, y: (izq.y + der.y) / 2 },
  };
}

function medirMano(puntos, W, H) {
  const p = (i) => ({ x: puntos[i].x * W, y: puntos[i].y * H });
  const base = p(MANO.anularBase);
  const nudillo = p(MANO.anularNudillo);
  return {
    // Separación entre nudillos vecinos ≈ grosor del dedo (no cambia si el dedo se dobla)
    ref: (dist(p(MANO.medioBase), base) + dist(base, p(MANO.meniqueBase))) / 2,
    giro: Math.atan2(nudillo.y - base.y, nudillo.x - base.x),
    base,
    nudillo,
  };
}

// Suavizado: sigue rápido los movimientos grandes y elimina el temblor de los pequeños
function suavizar(previo, actual) {
  if (!previo) return actual;
  const ref = actual.ref || 1;
  const salida = {};
  for (const clave of Object.keys(actual)) {
    const a = previo[clave];
    const b = actual[clave];
    if (typeof b === "number") {
      const k = clave === "giro" || clave === "lado" ? 0.4 : Math.min(1, 0.25 + (4 * Math.abs(b - a)) / ref);
      salida[clave] = a + (b - a) * k;
    } else {
      const k = Math.min(1, 0.25 + (4 * Math.hypot(b.x - a.x, b.y - a.y)) / ref);
      salida[clave] = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
  }
  return salida;
}

// ---------- Dibujo ----------

function sombra(ctx, tam) {
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = tam * 0.06;
  ctx.shadowOffsetY = tam * 0.02;
}

function dibujarCollar(ctx, img, m, prueba, escala, altura) {
  const ancho = m.ref * prueba.ancho * escala;
  const alto = ancho * (img.naturalHeight / img.naturalWidth);
  // El collar descansa sobre el cuello: sigue poco la inclinación de la cabeza
  const x = (m.centro.x + m.menton.x) / 2;
  const y = m.menton.y + m.alto * (prueba.bajada + altura);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(m.giro * 0.3);
  sombra(ctx, ancho * 0.3);
  ctx.drawImage(img, -ancho / 2, 0, ancho, alto);
  ctx.restore();
}

function dibujarAretes(ctx, img, m, prueba, escala, altura) {
  const ancho = m.ref * prueba.ancho * escala;
  const alto = ancho * (img.naturalHeight / img.naturalWidth);
  const ux = Math.cos(m.giro);
  const uy = Math.sin(m.giro);
  const afuera = m.ref * 0.05;
  const abajo = m.alto * (0.04 + altura);
  const lados = [
    { oreja: m.orejaIzq, signo: -1, opacidad: limitar((m.lado - 0.22) / 0.1) },
    { oreja: m.orejaDer, signo: 1, opacidad: limitar((0.78 - m.lado) / 0.1) },
  ];
  for (const { oreja, signo, opacidad } of lados) {
    if (opacidad <= 0) continue;
    ctx.save();
    ctx.globalAlpha = opacidad;
    ctx.translate(oreja.x + ux * afuera * signo - uy * abajo, oreja.y + uy * afuera * signo + ux * abajo);
    ctx.rotate(m.giro * 0.25); // cuelgan por gravedad
    sombra(ctx, ancho);
    ctx.drawImage(img, -ancho / 2, -alto * (prueba.enganche ?? 0.03), ancho, alto);
    ctx.restore();
  }
}

// El anillo se dibuja "envuelto" alrededor del dedo: solo se ve la mitad delantera de la banda,
// las piedras del centro se ven de frente y las de los bordes se ven angostas y más oscuras.
// Ejes locales: x = a lo ancho del dedo, y = a lo largo del dedo (positivo hacia la punta).
function dibujarAnillo(ctx, piedra, m, prueba, escala, altura) {
  const R = (m.ref * prueba.ancho * escala) / 2; // radio del anillo en pantalla
  const banda = R * (prueba.banda ?? 0.5); // alto de la banda (a lo largo del dedo)
  const caida = R * 0.16; // perspectiva: el centro de la banda se ve un poco más abajo
  const t = 0.3 + altura; // posición entre el nudillo y la primera articulación
  const x = m.base.x + (m.nudillo.x - m.base.x) * t;
  const y = m.base.y + (m.nudillo.y - m.base.y) * t;
  const curva = (th) => ({ x: R * Math.sin(th), y: -caida * Math.cos(th) });

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(m.giro - Math.PI / 2);

  // 1. Banda de metal (mitad delantera)
  const N = 40;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const p = curva(-Math.PI / 2 + (Math.PI * i) / N);
    ctx.lineTo(p.x, p.y + banda / 2);
  }
  for (let i = N; i >= 0; i--) {
    const p = curva(-Math.PI / 2 + (Math.PI * i) / N);
    ctx.lineTo(p.x, p.y - banda / 2);
  }
  ctx.closePath();
  const metal = ctx.createLinearGradient(-R, 0, R, 0);
  metal.addColorStop(0, "#5d5f63");
  metal.addColorStop(0.3, "#d9dbde");
  metal.addColorStop(0.5, "#ffffff");
  metal.addColorStop(0.7, "#cfd1d5");
  metal.addColorStop(1, "#55575b");
  ctx.fillStyle = metal;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = R * 0.25;
  ctx.shadowOffsetY = R * 0.06;
  ctx.fill();
  ctx.shadowColor = "transparent";

  // 2. Piedras, de los bordes hacia el centro (las del centro quedan encima)
  const d = banda * 0.92; // diámetro de cada piedra
  const paso = d / R; // separación angular entre piedras
  const angulos = [];
  for (let th = 0; th < Math.PI / 2; th += paso) {
    angulos.push(th);
    if (th > 0) angulos.push(-th);
  }
  angulos.sort((a, b) => Math.abs(b) - Math.abs(a));
  for (const th of angulos) {
    const p = curva(th);
    const ancho = d * Math.cos(th);
    if (ancho < 1) continue;
    ctx.drawImage(piedra, p.x - ancho / 2, p.y - d / 2, ancho, d);
  }

  // 3. Garras de metal entre piedra y piedra, arriba y abajo
  for (let th = paso / 2; th < Math.PI / 2; th += paso) {
    for (const lado of [th, -th]) {
      const p = curva(lado);
      const r = d * 0.13 * Math.max(0.35, Math.cos(lado));
      for (const borde of [-1, 1]) {
        const gy = p.y + borde * d * 0.46;
        const g = ctx.createRadialGradient(p.x - r * 0.3, gy - r * 0.3, r * 0.1, p.x, gy, r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.6, "#c3c6cb");
        g.addColorStop(1, "#6b6e73");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, gy, r, r * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 4. Sombreado del cilindro: oscurece los costados del anillo
  ctx.globalCompositeOperation = "source-atop";
  const luz = ctx.createLinearGradient(-R, 0, R, 0);
  luz.addColorStop(0, "rgba(0,0,0,0.55)");
  luz.addColorStop(0.25, "rgba(0,0,0,0.1)");
  luz.addColorStop(0.5, "rgba(0,0,0,0)");
  luz.addColorStop(0.75, "rgba(0,0,0,0.1)");
  luz.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = luz;
  ctx.fillRect(-R * 1.1, -caida - banda, R * 2.2, caida + banda * 2);
  ctx.restore();
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const limitar = (v) => Math.max(0, Math.min(1, v));
