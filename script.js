const slider = document.querySelector('.merch-slider');
const nextBtn = document.querySelector('.next');
const prevBtn = document.querySelector('.prev');

if (slider && nextBtn && prevBtn) {

    nextBtn.addEventListener('click', () => {
        slider.scrollBy({
            left: slider.clientWidth,
            behavior: 'smooth'
        });
    });

    prevBtn.addEventListener('click', () => {
        slider.scrollBy({
            left: -slider.clientWidth,
            behavior: 'smooth'
        });
    });
}

const botonMenu = document.querySelector('.menu-toggle');
const menu = document.querySelector('nav ul');

if (botonMenu && menu) {

    const icono = botonMenu.querySelector('i');

    function cerrarMenu() {
        menu.classList.remove('active');
        botonMenu.classList.remove('open');
        botonMenu.setAttribute('aria-expanded', 'false');
        botonMenu.setAttribute('aria-label', 'Abrir menú');
        if (icono) {
            icono.classList.remove('fa-xmark');
            icono.classList.add('fa-bars');
        }
    }

    function abrirMenu() {
        menu.classList.add('active');
        botonMenu.classList.add('open');
        botonMenu.setAttribute('aria-expanded', 'true');
        botonMenu.setAttribute('aria-label', 'Cerrar menú');
        if (icono) {
            icono.classList.remove('fa-bars');
            icono.classList.add('fa-xmark');
        }
    }

    botonMenu.addEventListener('click', () => {
        menu.classList.contains('active') ? cerrarMenu() : abrirMenu();
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', cerrarMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarMenu();
    });

    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !botonMenu.contains(e.target)) {
            cerrarMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) cerrarMenu();
    });
}

/*animaciones*/
const sinAnimaciones = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !sinAnimaciones) {

    const elementos = document.querySelectorAll(
        '.about-image, .about-text, .activities h2, .card, ' +
        '.location-text, .location-map, .faq h2, .faq-item, ' +
        '.tickets h2, .ticket-card, .contact h2, .contact-form, .socials, ' +
        '.store-hero h1, .store-hero p, .store-tickets h2, .merch h2, ' +
        '.store-products .store-card, .carousel-container, ' +
        '.checkout h1, .checkout-form, .order-card, .confirmation-card'
    );

    const observador = new IntersectionObserver((entradas, obs) => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
                obs.unobserve(entrada.target);
                // se limpia el delay para que no afecte al hover
                setTimeout(() => { entrada.target.style.transitionDelay = ''; }, 1500);
            }
        });
    }, { threshold: 0.15 });

    elementos.forEach((el, i) => {
        el.classList.add('reveal');
        // pequeño escalonado entre hermanos (cards, tickets, etc.)
        const indice = Array.from(el.parentElement.children).indexOf(el);
        el.style.transitionDelay = Math.min(indice, 4) * 0.12 + 's';
        observador.observe(el);
    });
}

const CLAVE_CARRITO = 'medievhalia_carrito';
const CLAVE_PEDIDOS = 'medievhalia_pedidos';
const CLAVE_ULTIMO  = 'medievhalia_ultimo';

const leer = (k, def) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? def; }
    catch (e) { return def; }
};
const guardar = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
};
const dinero = n => '$' + n.toLocaleString('es-AR');
const slug = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                   .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const totalCarrito = c => c.reduce((t, i) => t + i.precio * i.cantidad, 0);

function actualizarBadge(animar) {
    const cantidad = leer(CLAVE_CARRITO, []).reduce((t, i) => t + i.cantidad, 0);
    document.querySelectorAll('.cart-count').forEach(b => {
        b.textContent = cantidad;
        b.classList.toggle('vacio', cantidad === 0);
        if (animar) {
            b.classList.remove('bump');
            void b.offsetWidth;
            b.classList.add('bump');
        }
    });
}

function mostrarToast(texto) {
    let t = document.querySelector('.toast');
    if (!t) {
        t = document.createElement('div');
        t.className = 'toast';
        t.setAttribute('role', 'status');
        document.body.appendChild(t);
    }
    t.textContent = texto;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2000);
}

document.querySelectorAll('.store-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const card = btn.closest('.store-card');
        const nombre = card.querySelector('h3').textContent.trim();
        const precio = parseInt(card.querySelector('.store-price').textContent.replace(/\D/g, ''), 10);
        const input = card.querySelector('input[type="number"]');
        const cantidad = input ? Math.max(1, Math.min(20, parseInt(input.value, 10) || 1)) : 1;

        const carrito = leer(CLAVE_CARRITO, []);
        const id = slug(nombre);
        const existente = carrito.find(i => i.id === id);
        existente ? existente.cantidad += cantidad : carrito.push({ id, nombre, precio, cantidad });
        guardar(CLAVE_CARRITO, carrito);

        actualizarBadge(true);
        mostrarToast('✓ ' + nombre + ' añadido al carrito');
        const original = btn.dataset.texto || btn.textContent.trim();
        btn.dataset.texto = original;
        btn.textContent = '✓ Añadido';
        btn.classList.add('added');
        setTimeout(() => { btn.textContent = original; btn.classList.remove('added'); }, 1500);
    });
});

const contCarrito = document.getElementById('cart-items');
if (contCarrito) {

    function dibujarCarrito(primera) {
        const carrito = leer(CLAVE_CARRITO, []);
        const totalEl = document.getElementById('cart-total');
        const pagar = document.getElementById('cart-pay');

        if (carrito.length === 0) {
            contCarrito.innerHTML = '<p class="cart-empty">Tu carrito está vacío. ¡Sumá entradas o merch desde la tienda!</p>';
            totalEl.textContent = '';
            pagar.classList.add('disabled');
            pagar.setAttribute('aria-disabled', 'true');
            return;
        }
        pagar.classList.remove('disabled');
        pagar.removeAttribute('aria-disabled');

        contCarrito.innerHTML = carrito.map(i => `
            <div class="cart-item${primera ? ' entra' : ''}" data-id="${i.id}">
                <div class="cart-info">
                    <h3>${i.nombre}</h3>
                    <span>${dinero(i.precio)} c/u</span>
                </div>
                <div class="cart-qty">
                    <button type="button" data-accion="menos" aria-label="Quitar una unidad de ${i.nombre}">−</button>
                    <span>${i.cantidad}</span>
                    <button type="button" data-accion="mas" aria-label="Agregar una unidad de ${i.nombre}">+</button>
                </div>
                <strong class="cart-subtotal">${dinero(i.precio * i.cantidad)}</strong>
                <button type="button" class="cart-remove" data-accion="borrar" aria-label="Eliminar ${i.nombre}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>`).join('');
        totalEl.textContent = 'Total: ' + dinero(totalCarrito(carrito));
    }

    contCarrito.addEventListener('click', e => {
        const boton = e.target.closest('button[data-accion]');
        if (!boton) return;
        const fila = boton.closest('.cart-item');
        let carrito = leer(CLAVE_CARRITO, []);
        const item = carrito.find(i => i.id === fila.dataset.id);
        if (!item) return;

        const accion = boton.dataset.accion;
        if (accion === 'mas') item.cantidad = Math.min(20, item.cantidad + 1);
        if (accion === 'menos') item.cantidad -= 1;
        if (accion === 'borrar') item.cantidad = 0;
        carrito = carrito.filter(i => i.cantidad > 0);

        const terminar = () => { guardar(CLAVE_CARRITO, carrito); actualizarBadge(false); dibujarCarrito(); };
        if (item.cantidad <= 0 && !sinAnimaciones) {
            fila.classList.add('saliendo');
            setTimeout(terminar, 350);
        } else {
            terminar();
        }
    });

    document.getElementById('cart-pay').addEventListener('click', e => {
        if (leer(CLAVE_CARRITO, []).length === 0) e.preventDefault();
    });

    dibujarCarrito(true);
}

[['form-datos', 'checkout2.html'], ['form-pago', 'checkout3.html']].forEach(([id, destino]) => {
    const form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        if (form.checkValidity()) window.location.href = destino;
    });
});

const listaPedido = document.getElementById('order-list');
if (listaPedido) {
    let carrito = leer(CLAVE_CARRITO, []);
    let pedido;

    if (carrito.length > 0) {
        const pedidos = leer(CLAVE_PEDIDOS, []);
        const f = new Date();
        pedido = {
            id: 'MED-2026-' + String(46 + pedidos.length).padStart(3, '0'),
            fecha: f.toLocaleDateString('es-AR'),
            items: carrito,
            total: totalCarrito(carrito),
            estado: 'Pago Confirmado'
        };
        pedidos.unshift(pedido);
        guardar(CLAVE_PEDIDOS, pedidos);
        guardar(CLAVE_ULTIMO, pedido);
        guardar(CLAVE_CARRITO, []);
        actualizarBadge(false);
    } else {
        pedido = leer(CLAVE_ULTIMO, null);
    }

    if (pedido) {
        document.getElementById('order-number').textContent = 'Pedido #' + pedido.id;
        listaPedido.innerHTML = pedido.items.map(i => `<li>✓ ${i.nombre} x${i.cantidad}</li>`).join('');
        document.getElementById('order-total').textContent = 'Total: ' + dinero(pedido.total);
    } else {
        document.getElementById('order-number').textContent = 'No hay un pedido para mostrar';
    }
}

const contPedidos = document.getElementById('orders-dynamic');
if (contPedidos) {
    contPedidos.innerHTML = leer(CLAVE_PEDIDOS, []).map(p => `
        <div class="order-card">
            <h3>Pedido #${p.id}</h3>
            <p><strong>Fecha:</strong> ${p.fecha}</p>
            <p><strong>Productos:</strong></p>
            <ul>${p.items.map(i => `<li>${i.nombre} x${i.cantidad}</li>`).join('')}</ul>
            <p class="order-total">Total: ${dinero(p.total)}</p>
            <span class="order-status">${p.estado}</span>
        </div>`).join('');
}

const formContacto = document.getElementById('form-contacto');
if (formContacto) {
    formContacto.addEventListener('submit', e => {
        e.preventDefault();
        if (!formContacto.checkValidity()) return;
        formContacto.reset();
        const ok = formContacto.querySelector('.success-message');
        ok.style.display = 'block';
        ok.classList.add('pop');
        setTimeout(() => { ok.style.display = 'none'; ok.classList.remove('pop'); }, 5000);
    });
}

actualizarBadge(false);
