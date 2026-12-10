"use strict";

// Ajusta este valor (entre 0 y 1) para elegir qué fracción de la página hay que recorrer antes de la sorpresa.
const UMBRAL_SCROLL = 0.82;

// Cambia esta ruta cuando compartas la foto; se muestra un respaldo si el archivo aún no existe.
const RUTA_FOTO_AMIGOS = "./img/WhatsApp Image 2026-12-09 at 21.30.43.jpeg";

const tienda = document.querySelector("#tienda");
const escenaCumpleanos = document.querySelector("#escena-cumpleanos");
const botonMenu = document.querySelector("#boton-menu");
const menuPrincipal = document.querySelector("#menu-principal");
const contadorCarrito = document.querySelector("#contador-carrito");
const botonCarrito = document.querySelector("#boton-carrito");
const fotoAmigos = document.querySelector("#foto-amigos");
const respaldoFoto = document.querySelector("#respaldo-foto");
let cantidadEnCarrito = 0;
let modoCumpleanosActivo = false;
let ultimaPosicionScroll = window.scrollY;

botonMenu.addEventListener("click", () => {
  const menuAbierto = botonMenu.getAttribute("aria-expanded") === "true";
  botonMenu.setAttribute("aria-expanded", String(!menuAbierto));
  botonMenu.setAttribute("aria-label", menuAbierto ? "Abrir menú" : "Cerrar menú");
  menuPrincipal.hidden = menuAbierto;
});

menuPrincipal.addEventListener("click", (event) => {
  if (event.target.closest("a")) cerrarMenu();
});

document.addEventListener("click", (event) => {
  if (!menuPrincipal.hidden && !event.target.closest(".site-header")) cerrarMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menuPrincipal.hidden) {
    cerrarMenu();
    botonMenu.focus();
  }
});

function cerrarMenu() {
  menuPrincipal.hidden = true;
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", "Abrir menú");
}

document.querySelectorAll("[data-add]").forEach((boton) => {
  boton.addEventListener("click", () => {
    cantidadEnCarrito += 1;
    contadorCarrito.textContent = String(cantidadEnCarrito);
    botonCarrito.setAttribute("aria-label", `Carrito, ${cantidadEnCarrito} productos`);
    boton.textContent = "✓";
    window.setTimeout(() => { boton.textContent = "+"; }, 850);
  });
});

botonCarrito.addEventListener("click", () => {
  const texto = cantidadEnCarrito === 1 ? "producto" : "productos";
  window.alert(cantidadEnCarrito ? `Tienes ${cantidadEnCarrito} ${texto} en tu carrito.` : "Tu carrito está esperando algo bonito.");
});

document.querySelector("#form-busqueda").addEventListener("submit", (event) => event.preventDefault());
document.querySelector("#busqueda").addEventListener("input", (event) => {
  const consulta = event.target.value.trim().toLocaleLowerCase("es");
  let productosVisibles = 0;

  document.querySelectorAll(".product").forEach((producto) => {
    const coincide = producto.dataset.name.toLocaleLowerCase("es").includes(consulta);
    producto.hidden = !coincide;
    if (coincide) productosVisibles += 1;
  });

  document.querySelector("#sin-resultados").hidden = productosVisibles > 0;
});

window.addEventListener("scroll", () => {
  const posicionActual = window.scrollY;
  const maximoScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progreso = maximoScroll > 0 ? posicionActual / maximoScroll : 0;
  const seDesplazaHaciaAbajo = posicionActual > ultimaPosicionScroll;
  ultimaPosicionScroll = posicionActual;

  if (seDesplazaHaciaAbajo && progreso >= UMBRAL_SCROLL) activarModoCumpleanos();
}, { passive: true });

// Transición completa: cierra la navegación, desvanece la tienda y activa la escena festiva una sola vez.
function activarModoCumpleanos() {
  if (modoCumpleanosActivo) return;
  modoCumpleanosActivo = true;
  cerrarMenu();
  let salidaFinalizada = false;
  const finalizarSalida = () => {
    if (salidaFinalizada) return;
    salidaFinalizada = true;
    tienda.hidden = true;
    tienda.removeEventListener("transitionend", ocultarTiendaAlFinalizar);
  };
  const ocultarTiendaAlFinalizar = (evento) => {
    if (evento.target === tienda && evento.propertyName === "transform") finalizarSalida();
  };
  tienda.addEventListener("transitionend", ocultarTiendaAlFinalizar);
  tienda.classList.add("is-leaving");
  escenaCumpleanos.hidden = false;
  escenaCumpleanos.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => escenaCumpleanos.classList.add("is-visible"));
  });
  iniciarConfeti();
  window.setTimeout(finalizarSalida, 1400);
}

fotoAmigos.src = RUTA_FOTO_AMIGOS;
fotoAmigos.addEventListener("load", () => {
  fotoAmigos.hidden = false;
  respaldoFoto.hidden = true;
});
fotoAmigos.addEventListener("error", () => {
  fotoAmigos.hidden = true;
  respaldoFoto.hidden = false;
});

const botonCarta = document.querySelector("#abrir-carta");
const carta = document.querySelector("#carta-interactiva");
const textoCarta = document.querySelector("#texto-carta");
const contenidoCompletoCarta = textoCarta.textContent;
const caracteresCarta = Array.from(contenidoCompletoCarta);
const partesPosteriores = [
  document.querySelector("#mensaje-amistad"),
  document.querySelector(".letter-signoff"),
  document.querySelector(".photo-frame")
];
let cartaAbierta = false;

function revelarParte(parte) {
  parte.hidden = false;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => parte.classList.add("is-revealed"));
  });
}

function escribirTextoCarta(tiempoActual, tiempoInicio = tiempoActual) {
  const duracion = 20000;
  const progreso = Math.min((tiempoActual - tiempoInicio) / duracion, 1);
  const cantidadVisible = Math.floor(progreso * caracteresCarta.length);
  textoCarta.textContent = caracteresCarta.slice(0, cantidadVisible).join("");

  if (progreso < 1) {
    window.requestAnimationFrame((siguienteFrame) => escribirTextoCarta(siguienteFrame, tiempoInicio));
    return;
  }

  textoCarta.textContent = contenidoCompletoCarta;
  textoCarta.classList.remove("is-typing");
  window.setTimeout(() => revelarParte(partesPosteriores[0]), 350);
  window.setTimeout(() => revelarParte(partesPosteriores[1]), 900);
  window.setTimeout(() => revelarParte(partesPosteriores[2]), 1450);
}

botonCarta.addEventListener("click", () => {
  if (cartaAbierta) return;
  cartaAbierta = true;
  botonCarta.setAttribute("aria-expanded", "true");
  partesPosteriores.forEach((parte) => {
    parte.hidden = true;
    parte.classList.remove("is-revealed");
  });
  textoCarta.setAttribute("aria-label", contenidoCompletoCarta);
  textoCarta.textContent = "";
  textoCarta.classList.add("is-typing");
  carta.classList.add("is-open");
  window.setTimeout(() => {
    textoCarta.classList.add("is-revealed");
    window.requestAnimationFrame(escribirTextoCarta);
  }, 500);
});

const canvasConfeti = document.querySelector("#lienzo-confeti");
const contextoConfeti = canvasConfeti.getContext("2d");
const coloresConfeti = ["#ee8069", "#d3ec8b", "#6e9a80", "#e4b844", "#8198c8", "#e9a4a0"];
let piezasConfeti = [];
let animacionConfeti;

function ajustarLienzoConfeti() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  canvasConfeti.width = Math.round(window.innerWidth * escala);
  canvasConfeti.height = Math.round(window.innerHeight * escala);
  contextoConfeti.setTransform(escala, 0, 0, escala, 0, 0);
}

function crearPiezaConfeti(x = Math.random() * window.innerWidth, y = -15 - Math.random() * window.innerHeight) {
  return {
    x,
    y,
    ancho: 5 + Math.random() * 7,
    alto: 4 + Math.random() * 5,
    color: coloresConfeti[Math.floor(Math.random() * coloresConfeti.length)],
    velocidadY: 1.1 + Math.random() * 2.3,
    velocidadX: (Math.random() - 0.5) * 1.2,
    giro: Math.random() * Math.PI,
    velocidadGiro: (Math.random() - 0.5) * 0.11
  };
}

function dibujarConfeti() {
  contextoConfeti.clearRect(0, 0, window.innerWidth, window.innerHeight);
  piezasConfeti.forEach((pieza, indice) => {
    pieza.x += pieza.velocidadX + Math.sin(pieza.y * 0.012) * 0.25;
    pieza.y += pieza.velocidadY;
    pieza.giro += pieza.velocidadGiro;
    if (pieza.y > window.innerHeight + 20) piezasConfeti[indice] = crearPiezaConfeti(Math.random() * window.innerWidth, -12);
    contextoConfeti.save();
    contextoConfeti.translate(pieza.x, pieza.y);
    contextoConfeti.rotate(pieza.giro);
    contextoConfeti.fillStyle = pieza.color;
    contextoConfeti.fillRect(-pieza.ancho / 2, -pieza.alto / 2, pieza.ancho, pieza.alto);
    contextoConfeti.restore();
  });
  animacionConfeti = window.requestAnimationFrame(dibujarConfeti);
}

function iniciarConfeti() {
  ajustarLienzoConfeti();
  piezasConfeti = Array.from({ length: 115 }, () => crearPiezaConfeti());
  if (!animacionConfeti) dibujarConfeti();
}

window.addEventListener("resize", () => {
  if (!escenaCumpleanos.hidden) ajustarLienzoConfeti();
});

const tituloCumpleanos = document.querySelector("#titulo-cumpleanos");

function lanzarRafagaConfeti(event) {
  const rectangulo = event.currentTarget.getBoundingClientRect();
  for (let indice = 0; indice < 44; indice += 1) {
    piezasConfeti.push(crearPiezaConfeti(rectangulo.left + rectangulo.width / 2, rectangulo.top + rectangulo.height / 2));
  }
  if (piezasConfeti.length > 260) piezasConfeti.splice(0, piezasConfeti.length - 260);
}

tituloCumpleanos.addEventListener("pointerenter", lanzarRafagaConfeti);
tituloCumpleanos.addEventListener("click", lanzarRafagaConfeti);