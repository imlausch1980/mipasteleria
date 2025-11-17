# 🛒 Mi Tienda - Simulador de Carrito de Compras

Un simulador interactivo de carrito de compras construido con **JavaScript vanilla** para practicar manipulación del DOM, almacenamiento local (localStorage) y flujos básicos de e-commerce.

## ✨ Características

- ✅ Catálogo de productos dinámico
- ✅ Agregar/eliminar productos del carrito
- ✅ Ajustar cantidades en tiempo real
- ✅ Seleccionar zona de envío
- ✅ Cálculo automático de subtotales, envío y total
- ✅ Persistencia de datos con localStorage
- ✅ Alertas visuales con SweetAlert2
- ✅ Navbar responsive con navegación entre secciones
- ✅ Sincronización entre pestañas del navegador

## 📁 Estructura del Proyecto

```
Entregable2Lauscher/
├── index.html          # Página principal con catálogo
├── cart.html           # Página del carrito
├── about.html          # Página acerca de
├── script.js           # Lógica principal (index.html)
├── cart.js             # Lógica del carrito (cart.html)
├── nav.js              # Marcado de navbar activo
├── estilos.css         # Estilos globales
└── README.md           # Este archivo
```

## 🚀 Cómo Usar

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/mi-tienda.git
cd mi-tienda
```

### 2. Abrir en el navegador
Abre `index.html` en tu navegador preferido (o usa un servidor local):
```bash
# Con Python 3
python -m http.server 8000

# Con Node.js (http-server)
npx http-server
```

Luego accede a `http://localhost:8000`

### 3. Flujo de uso
1. **Inicio**: Ve el catálogo de productos disponibles
2. **Agregar productos**: Selecciona cantidad y haz clic en "Agregar"
3. **Carrito**: Haz clic en el icono del carrito (arriba a la derecha)
4. **Ajustar**: Modifica cantidades o elimina productos
5. **Zona de envío**: Selecciona zona y ve el costo actualizado
6. **Finalizar**: Haz clic en el carrito grande para confirmar el pedido

## 🛠️ Tecnologías

- **HTML5** - Estructura semántica
- **CSS3** - Estilos responsivos
- **JavaScript ES6** - Lógica de aplicación
- **localStorage** - Persistencia de datos
- **SweetAlert2** - Alertas visuales

## 📦 Dependencias (CDN)

- [SweetAlert2](https://sweetalert2.js.org/) v11.10.5

## 🎯 Funcionalidades Principales

### Estado Global (`script.js`)
```javascript
const state = {
  productos: [...],
  carrito: [...],
  zonaEnvio: "1"
};
```

### Operaciones del Carrito
- `agregarAlCarrito(productoId, cantidad)`
- `actualizarCantidad(productoId, cantidad)`
- `removerDelCarrito(productoId)`
- `vaciarCarrito()`
- `calcularTotales()`

### Persistencia
- Los datos se guardan en `localStorage` con clave `mi_tienda_cart_v1`
- Se sincronizan automáticamente entre pestañas abiertas

## 🎨 Personalización

### Agregar productos
Edita `script.js` y modifica el array `catalogoInicial`:
```javascript
const catalogoInicial = [
  new Producto(1, "Nombre del producto", 10000),
  new Producto(2, "Otro producto", 5000),
];
```

### Cambiar costos de envío
En `cart.js`, modifica:
```javascript
const ZONE_COST = { '1': 100, '2': 200, '3': 300 };
```

### Personalizar estilos
Edita `estilos.css` para cambiar colores, fonts y layouts.

## 📝 Notas

- No requiere backend ni base de datos
- Los datos se pierden al limpiar el cache del navegador
- Para un proyecto real, integrar con un backend y base de datos
- Compatible con navegadores modernos (Chrome, Firefox, Safari, Edge)

## 👨‍💻 Autor

Proyecto educativo para aprender JavaScript, DOM y localStorage.

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

**¿Preguntas o mejoras?** Abre un issue o envía un pull request. 🚀