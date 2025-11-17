const CART_KEY = "mi_tienda_cart_v1";
const ZONE_KEY = "mi_tienda_zone_v1";

function Producto(id, nombre, precio) {
  this.id = id; this.nombre = nombre; this.precio = precio;
}
function CartItem(producto, cantidad = 1) {
  this.producto = producto; this.cantidad = cantidad;
  this.subtotal = () => this.producto.precio * this.cantidad;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map(it => new CartItem(new Producto(it.producto.id, it.producto.nombre, it.producto.precio), it.cantidad));
  } catch (e) { console.error(e); return []; }
}
function saveCart(carrito) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(carrito)); window.dispatchEvent(new Event('storage')); } catch (e) { console.error(e); }
}

function loadZone() {
  try { return localStorage.getItem(ZONE_KEY) || '1'; } catch (e) { return '1'; }
}
function saveZone(z) {
  try { localStorage.setItem(ZONE_KEY, String(z)); window.dispatchEvent(new Event('storage')); } catch (e) { /* ignore */ }
}

const ZONE_COST = { '1': 100, '2': 200, '3': 300 };
const fmt = n => `$${Number(n).toFixed(2)}`;

function calcularTotales(carrito) {
  const subtotal = carrito.reduce((s, ci) => s + ci.subtotal(), 0);
  const zona = loadZone();
  const envio = ZONE_COST[zona] || 0;
  return { subtotal, envio, total: subtotal + envio, zona };
}

function renderTotals(carrito) {
  const el = document.getElementById('totales');
  if (!el) return;
  const { subtotal, envio, total, zona } = calcularTotales(carrito);
  el.textContent = `Zona: ${zona} · Subtotal: ${fmt(subtotal)} · Envío: ${fmt(envio)} · Total: ${fmt(total)}`;
}

function renderCart() {
  const container = document.getElementById('cart-list');
  if (!container) return;
  const carrito = loadCart();
  container.innerHTML = '';
  if (carrito.length === 0) {
    container.textContent = 'El carrito está vacío.';
    renderTotals([]);
    return;
  }
  carrito.forEach(ci => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="ci-left">
        <strong>${ci.producto.nombre}</strong>
        <div>Precio: ${fmt(ci.producto.precio)}</div>
      </div>
      <div class="ci-right">
        Cantidad: <input type="number" min="0" value="${ci.cantidad}" data-id="${ci.producto.id}" class="cart-qty" />
        Subtotal: <span class="subtotal">${fmt(ci.subtotal())}</span>
        <button class="remove-btn" data-id="${ci.producto.id}">Eliminar</button>
      </div>
    `;
    container.appendChild(div);
  });

  container.querySelectorAll('.cart-qty').forEach(inp => {
    inp.addEventListener('change', (e) => {
      const id = parseInt(e.target.dataset.id);
      const val = Math.max(0, parseInt(e.target.value) || 0);
      let carrito = loadCart();
      carrito = carrito.map(ci => {
        if (ci.producto.id === id) ci.cantidad = val;
        return ci;
      }).filter(ci => ci.cantidad > 0);
      saveCart(carrito);
      renderCart();
    });
  });

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.currentTarget.dataset.id);
      const carrito = loadCart().filter(ci => ci.producto.id !== id);
      saveCart(carrito);
      renderCart();
    });
  });

  renderTotals(carrito);
}

function initNavbar() {
  const links = document.querySelectorAll('.nav-link');
  if (!links || links.length === 0) return;
  const page = document.body.dataset.page || (location.pathname.split('/').pop() || 'index.html');
  links.forEach(l => {
    l.classList.remove('active');
    const linkPath = l.dataset.path || l.getAttribute('href') || '';
    if (linkPath === page || linkPath === location.pathname.split('/').pop()) {
      l.classList.add('active');
    }
  });
}

function initCartPage() {
  const zonaSelect = document.getElementById('zona-select');
  if (zonaSelect) {
    zonaSelect.value = loadZone();
    zonaSelect.addEventListener('change', (e) => {
      saveZone(e.target.value);
      renderCart();
    });
  }

 const vaciar = document.getElementById('vaciar-carrito');
  if (vaciar) {
    vaciar.addEventListener('click', () => {
      const doEmpty = () => {
        saveCart([]);
        renderCart();
      };
      if (window.Swal) {
        Swal.fire({
          title: '¿Vaciar carrito?',
          text: 'Esta acción no se puede deshacer.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Sí, vaciar',
          cancelButtonText: 'Cancelar'
        }).then((result) => { if (result.isConfirmed) doEmpty(); });
      } else {
        if (confirm('¿Vaciar carrito? Esta acción no se puede deshacer.')) doEmpty();
      }
    });
  }

  const logo = document.getElementById('finalize-cart');
  if (logo) {
    logo.addEventListener('click', () => {
      const carrito = loadCart();
      if (carrito.length === 0) {
        if (window.Swal) Swal.fire('Carrito vacío', 'Agrega productos primero.', 'info');
        else alert('El carrito está vacío. Agrega productos primero.');
        return;
      }
      const { subtotal, envio, total } = calcularTotales(carrito);
      const confirmAction = () => {
        saveCart([]);
        if (window.Swal) {
          Swal.fire('¡Pedido confirmado!', 'Gracias por tu compra.', 'success').then(() => { window.location.href = 'gracias.html'; });
        } else {
          alert('Pedido confirmado. Gracias por tu compra.');
          window.location.href = 'gracias.html';
        }
      };
      if (window.Swal) {
        Swal.fire({
          title: 'Confirmar pedido',
          html: `<strong>Zona de envío:</strong> ${loadZone()}<br><strong>Subtotal:</strong> ${fmt(subtotal)}<br><strong>Envío:</strong> ${fmt(envio)}<br><strong>Total:</strong> ${fmt(total)}`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Confirmar',
          cancelButtonText: 'Cancelar'
        }).then((result) => { if (result.isConfirmed) confirmAction(); });
      } else {
        if (confirm(`Zona: ${loadZone()}\nSubtotal: ${fmt(subtotal)}\nEnvío: ${fmt(envio)}\nTotal: ${fmt(total)}\n\nConfirmar pedido?`)) confirmAction();
      }
    });
  }
  initNavbar();
  window.addEventListener('storage', renderCart);
  renderCart();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCartPage);
} else {
  initCartPage();
}