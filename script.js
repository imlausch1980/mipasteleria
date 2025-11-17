// Constructor de Producto
function Producto(id, nombre, precio) {
  this.id = id;
  this.nombre = nombre;
  this.precio = precio;
}

// Constructor de CartItem
function CartItem(producto, cantidad = 1) {
  this.producto = producto;
  this.cantidad = cantidad;
  this.subtotal = function () {
    return this.producto.precio * this.cantidad;
  };
}

const CART_KEY = "mi_tienda_cart_v1";

// Catálogo inicial
const catalogoInicial = [
  new Producto(1, "Molde para torta", 10000),
  new Producto(2, "Molde para cupcakes", 5000),
  new Producto(3, "Placa rectangular", 6000),
];

// Estado
const state = {
  productos: catalogoInicial.slice(),
  carrito: loadCart(),
  zonaEnvio: "1"
};

// Persistencia
function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(state.carrito));
    // notificar otras pestañas
    window.dispatchEvent(new Event('storage'));
  } catch (e) {
    console.error("Error guardando carrito:", e);
  }
}
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map(item => {
      const prod = new Producto(item.producto.id, item.producto.nombre, item.producto.precio);
      return new CartItem(prod, item.cantidad);
    });
  } catch (e) {
    console.error("Error cargando carrito:", e);
    return [];
  }
}

// Utilidades
const formatCurrency = (n) => `$${Number(n).toFixed(2)}`;

// Operaciones sobre carrito (función de orden superior)
function withCartOperation(op) {
  state.carrito = op(state.carrito) || [];
  saveCart();
  // renderizaciones seguras (no harán nada si los elementos no existen en index)
  renderCart();
  renderTotals();
}

function agregarAlCarrito(productoId, cantidad = 1) {
  const producto = state.productos.find(p => p.id === productoId);
  if (!producto) return;
  withCartOperation((carrito) => {
    const idx = carrito.findIndex(ci => ci.producto.id === productoId);
    if (idx >= 0) {
      carrito[idx].cantidad += cantidad;
      if (carrito[idx].cantidad < 1) carrito[idx].cantidad = 1;
      return carrito;
    } else {
      carrito.push(new CartItem(producto, cantidad));
      return carrito;
    }
  });
}

function actualizarCantidad(productoId, cantidad) {
  withCartOperation((carrito) => {
    return carrito
      .map(ci => {
        if (ci.producto.id === productoId) {
          ci.cantidad = Math.max(0, parseInt(cantidad) || 0);
        }
        return ci;
      })
      .filter(ci => ci.cantidad > 0);
  });
}
function removerDelCarrito(productoId) {
  withCartOperation(carrito => carrito.filter(ci => ci.producto.id !== productoId));
}
function vaciarCarrito() {
  withCartOperation(() => []);
}

// Cálculos
function calcularTotales() {
  const subtotal = state.carrito.reduce((acc, ci) => acc + ci.subtotal(), 0);
  const costoZona = state.zonaEnvio === "2" ? 200 : 100;
  const total = subtotal + costoZona;
  return { subtotal, costoZona, total };
}

// Renderizado seguro: estas funciones no hacen nada si los elementos no existen (p. ej. en index)
function ensureAppStructure() {
  let app = document.getElementById("mi-tienda-app");
  if (!app) {
    app = document.createElement("div");
    app.id = "mi-tienda-app";
    document.body.prepend(app);
  }
  // SOLO catálogo en la página principal
  app.innerHTML = `
    <h2>Catálogo</h2>
    <div id="product-list" aria-label="Lista de productos"></div>
    <p>Haga clic en el icono del carrito (arriba a la derecha) para revisar y finalizar su compra.</p>
    <div style="display:none">
      <button id="calcular">Calcular (legacy)</button>
      <div id="resultado"></div>
    </div>
  `;
}

function renderProducts() {
  const container = document.getElementById("product-list");
  if (!container) return;
  container.innerHTML = "";
  state.productos.forEach(p => {
    const div = document.createElement("div");
    div.className = "producto";
    div.innerHTML = `
      <strong>${p.nombre}</strong> - ${formatCurrency(p.precio)}
      <input type="number" min="1" value="1" id="qty-${p.id}" style="width:60px;margin-left:8px"/>
      <button data-id="${p.id}" class="add-btn">Agregar</button>
    `;
    container.appendChild(div);
  });

  container.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.currentTarget.getAttribute("data-id"));
      const qtyInput = document.getElementById(`qty-${id}`);
      const qty = Math.max(1, parseInt(qtyInput.value) || 1);
      agregarAlCarrito(id, qty);
    });
  });
}

function renderCart() {
  const container = document.getElementById("cart-list");
  if (!container) return; // no renderizar si no existe en la página actual
  container.innerHTML = "";
  if (state.carrito.length === 0) {
    container.textContent = "El carrito está vacío.";
    return;
  }
  state.carrito.forEach(ci => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      ${ci.producto.nombre} - ${formatCurrency(ci.producto.precio)}
      Cantidad: <input type="number" min="0" value="${ci.cantidad}" data-id="${ci.producto.id}" class="cart-qty" style="width:60px"/>
      Subtotal: <span class="subtotal-${ci.producto.id}">${formatCurrency(ci.subtotal())}</span>
      <button data-id="${ci.producto.id}" class="remove-btn">Eliminar</button>
    `;
    container.appendChild(div);
  });

  container.querySelectorAll(".cart-qty").forEach(input => {
    input.addEventListener("change", (e) => {
      const id = parseInt(e.target.getAttribute("data-id"));
      const val = parseInt(e.target.value) || 0;
      actualizarCantidad(id, val);
    });
  });
  container.querySelectorAll(".remove-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.currentTarget.getAttribute("data-id"));
      removerDelCarrito(id);
    });
  });
}

function renderTotals() {
  const el = document.getElementById("totales");
  if (!el) return;
  const { subtotal, costoZona, total } = calcularTotales();
  el.textContent = `Subtotal: ${formatCurrency(subtotal)} · Envío: ${formatCurrency(costoZona)} · Total: ${formatCurrency(total)}`;
}

// Inicialización: NO ejecutar lógica de carrito si estamos en cart.html (esa página usa cart.js)
function init() {
  const path = window.location.pathname.toLowerCase();
  const isCartPage = path.endsWith('cart.html') || path.endsWith('/cart.html');
  if (isCartPage) return;

  ensureAppStructure();
  renderProducts();

  // conectar legacy si existe
  const legacyBtn = document.getElementById("calcular");
  if (legacyBtn) {
    legacyBtn.addEventListener("click", () => {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const subtotal = parsed.reduce((acc, it) => acc + ((it.producto && it.producto.precio) ? it.producto.precio * (it.cantidad || 0) : 0), 0);
      const costoZona = 100;
      const total = subtotal + costoZona;
      const resultado = document.getElementById("resultado");
      if (resultado) {
        if (total > 0) resultado.textContent = `El costo total de los productos más envío es: ${formatCurrency(total)}`;
        else resultado.textContent = "No se realizó el pedido.";
      }
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}