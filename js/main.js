// ==========================================================
// PORTAFOLIO — Jeicob Beltrán
// ==========================================================

var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1) Pantalla de carga ---------- */
(function () {
    var carga = document.getElementById('carga');
    var barra = document.getElementById('carga-barra');
    var numero = document.getElementById('carga-numero');
    var inicio = Date.now();
    var TIEMPO_MINIMO = sinMovimiento ? 0 : 1600;   // milisegundos
    var avance = 0;
    var paginaLista = false;

    var intervalo = setInterval(function () {
        var limite = paginaLista ? 100 : 88;            // se frena hasta que la página cargue
        avance += Math.max(0.6, (limite - avance) * 0.07);
        if (avance > limite) avance = limite;

        barra.style.width = avance + '%';
        numero.textContent = Math.round(avance);

        if (avance >= 100) {
            clearInterval(intervalo);
            setTimeout(terminar, 250);
        }
    }, 30);

    window.addEventListener('load', function () {
        var espera = Math.max(0, TIEMPO_MINIMO - (Date.now() - inicio));
        setTimeout(function () { paginaLista = true; }, espera);
    });

    // Por seguridad: si algo tarda demasiado, la pantalla se quita igual
    setTimeout(function () { paginaLista = true; }, 6000);

    function terminar() {
        carga.classList.add('oculta');
        document.body.classList.remove('cargando');
        // Aparece el contenido de arriba
        document.querySelectorAll('.inicio .aparecer').forEach(function (el, i) {
            setTimeout(function () { el.classList.add('visible'); }, 300 + i * 120);
        });
    }
})();

/* ---------- 2) Encabezado con fondo al bajar + enlace activo ---------- */
var encabezado = document.getElementById('encabezado');
var enlacesMenu = document.querySelectorAll('.menu a');
var secciones = document.querySelectorAll('main section[id]');

function revisarEncabezado() {
    encabezado.classList.toggle('con-fondo', window.scrollY > 20);

    var actual = '';
    secciones.forEach(function (s) {
        if (window.scrollY >= s.offsetTop - 160) actual = s.id;
    });
    enlacesMenu.forEach(function (a) {
        a.classList.toggle('activo', a.getAttribute('href') === '#' + actual);
    });
}

/* ---------- 3) Menú de celular ---------- */
var botonMenu = document.getElementById('btn-menu');
var menuMovil = document.getElementById('menu-movil');

function cambiarMenu(abrir) {
    menuMovil.classList.toggle('abierto', abrir);
    menuMovil.setAttribute('aria-hidden', !abrir);
    botonMenu.setAttribute('aria-expanded', abrir);
    botonMenu.querySelector('.btn-menu-texto').textContent = abrir ? 'Cerrar' : 'Menú';
    document.body.classList.toggle('menu-abierto', abrir);
}

botonMenu.addEventListener('click', function () {
    cambiarMenu(!menuMovil.classList.contains('abierto'));
});

menuMovil.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { cambiarMenu(false); });
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cambiarMenu(false);
});

/* ---------- 4) Aparición de elementos al bajar ---------- */
var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
            entrada.target.classList.add('visible');
            observador.unobserve(entrada.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.aparecer').forEach(function (el) {
    if (!el.closest('.inicio')) observador.observe(el);   // los de arriba los muestra la carga
});

/* ---------- 5) Galería horizontal de proyectos (solo computador) ---------- */
var seccionProyectos = document.getElementById('proyectos');
var galeria = document.getElementById('galeria');
var barraGaleria = document.getElementById('galeria-barra');
var contador = document.getElementById('proyecto-actual');
var totalProyectos = galeria.children.length;
var esComputador = window.matchMedia('(min-width: 992px)');
var recorrido = 0;

function prepararGaleria() {
    if (esComputador.matches && !sinMovimiento) {
        seccionProyectos.classList.add('horizontal');
        // Cuánto debe moverse la galería hacia la izquierda
        recorrido = Math.max(0, galeria.scrollWidth - window.innerWidth);
        // La sección mide lo que tarda en recorrerse + una pantalla
        seccionProyectos.style.height = (recorrido + window.innerHeight) + 'px';
    } else {
        seccionProyectos.classList.remove('horizontal');
        seccionProyectos.style.height = '';
        galeria.style.transform = '';
    }
    moverGaleria();
}

function moverGaleria() {
    if (!seccionProyectos.classList.contains('horizontal')) return;

    var arriba = seccionProyectos.getBoundingClientRect().top;
    var progreso = Math.min(1, Math.max(0, -arriba / recorrido || 0));

    galeria.style.transform = 'translateX(' + (-progreso * recorrido) + 'px)';
    barraGaleria.style.width = (progreso * 100) + '%';

    var n = Math.min(totalProyectos, Math.floor(progreso * totalProyectos) + 1);
    contador.textContent = String(n).padStart(2, '0');
}

/* ---------- 5b) Fondo de la portada con profundidad (parallax) ---------- */
var fondoInicio = document.querySelector('.inicio-fondo');

function moverFondo() {
    if (sinMovimiento || window.scrollY > window.innerHeight) return;
    // el fondo baja más lento que la página
    fondoInicio.style.transform = 'translateY(' + (window.scrollY * 0.3) + 'px)';
}

window.addEventListener('scroll', function () {
    revisarEncabezado();
    moverGaleria();
    moverFondo();
}, { passive: true });

window.addEventListener('resize', prepararGaleria);
window.addEventListener('load', prepararGaleria);
prepararGaleria();
revisarEncabezado();

/* ---------- 6) Formulario: abre el correo con el mensaje listo ---------- */
document.getElementById('formulario').addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = document.getElementById('nombre').value.trim();
    var correo = document.getElementById('correo').value.trim();
    var mensaje = document.getElementById('mensaje').value.trim();
    var asunto = encodeURIComponent('Contacto desde el portafolio — ' + nombre);
    var cuerpo = encodeURIComponent(mensaje + '\n\n' + nombre + '\n' + correo);
    window.location.href = 'mailto:jeicobulcue3@gmail.com?subject=' + asunto + '&body=' + cuerpo;
});

/* ---------- 7) Año del pie de página ---------- */
document.getElementById('año').textContent = new Date().getFullYear();
