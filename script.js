/* ====================================
   CLASE: PRODUCTO
   ==================================== */
class Producto {
  constructor(id, titulo, categoria, precio, descripcion, calificacion = 4.5, resenas = 12, autor = "Anónimo") {
    this.id = id
    this.titulo = titulo
    this.categoria = categoria
    this.precio = precio
    this.descripcion = descripcion
    this.calificacion = calificacion
    this.resenas = resenas
    this.autor = autor
    this.icono = this.obtenerIcono()
  }

  obtenerIcono() {
    const iconos = {
      Ensayos: "📝",
      Tareas: "✏️",
      Proyectos: "💻",
      Investigaciones: "🔬",
    }
    return iconos[this.categoria] || "📚"
  }

  renderTarjeta() {
    return `
            <div class="card product-card p-4" onclick="app.verDetalleProducto(${this.id})">
                <div class="product-image">${this.icono}</div>
                <h3 class="product-title">${this.titulo}</h3>
                <p class="product-author">Categoría: ${this.categoria}</p>
                <div class="product-rating">⭐ ${this.calificacion}/5 (${this.resenas} reseñas)</div>
                <div class="product-footer">
                    <span class="product-price">$${this.precio.toFixed(2)}</span>
                    <button onclick="event.stopPropagation(); app.cart.agregarProducto(app.market.obtenerProducto(${this.id}))" class="btn btn-primary text-sm">
                        + Agregar
                    </button>
                </div>
            </div>
        `
  }

  renderDetalle() {
    return `
            <div class="product-image" style="width: 100%; height: 250px; margin-bottom: 1.5rem;">${this.icono}</div>
            <h2 class="text-3xl font-bold mb-4">${this.titulo}</h2>
            <div class="mb-4">
                <span class="inline-block bg-purple-100 text-purple-600 px-3 py-1 rounded text-sm font-semibold mb-2">${this.categoria}</span>
            </div>
            <p class="text-sm text-gray-500 mb-2">Por: ${this.autor}</p>
            <div class="product-rating text-lg mb-4">⭐ ${this.calificacion}/5 (${this.resenas} reseñas)</div>
            <p class="text-gray-600 mb-6">${this.descripcion}</p>
            <div class="flex gap-3">
                <button onclick="app.cart.agregarProducto(app.market.obtenerProducto(${this.id})); app.closeWorkDetail();" class="btn btn-primary flex-1">
                    Agregar al Carrito - $${this.precio.toFixed(2)}
                </button>
                <button onclick="app.closeWorkDetail()" class="btn btn-outline flex-1">Cancelar</button>
            </div>
        `
  }
}

/* ====================================
   CLASE: ITEM DEL CARRITO
   ==================================== */
class ItemCarrito {
  constructor(producto, cantidad = 1) {
    this.producto = producto
    this.cantidad = cantidad
  }

  obtenerTotal() {
    return this.producto.precio * this.cantidad
  }

  renderizar() {
    return `
            <div class="cart-item" data-id="${this.producto.id}">
                <div style="width: 100px; height: 100px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 0.5rem; display: flex; align-items: center; justify-content: center; color: white; font-size: 2rem;">
                    ${this.producto.icono}
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-title">${this.producto.titulo}</div>
                    <p style="font-size: 0.875rem; color: #6b7280; margin-bottom: 0.75rem;">$${this.producto.precio.toFixed(2)} c/u</p>
                    <div class="cart-controls">
                        <button class="quantity-btn" onclick="app.cart.disminuirCantidad(${this.producto.id})">−</button>
                        <span style="font-weight: 600; margin: 0 0.5rem;">${this.cantidad}</span>
                        <button class="quantity-btn" onclick="app.cart.aumentarCantidad(${this.producto.id})">+</button>
                        <button class="remove-btn" onclick="app.cart.eliminarProducto(${this.producto.id})">Eliminar</button>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-weight: bold; font-size: 1.125rem; color: #9333ea;">$${this.obtenerTotal().toFixed(2)}</div>
                </div>
            </div>
        `
  }
}

/* ====================================
   CLASE: CARRITO
   ==================================== */
class Carrito {
  constructor() {
    this.items = []
    this.cargarDelLocalStorage()
  }

  agregarProducto(producto) {
    const itemExistente = this.items.find((item) => item.producto.id === producto.id)

    if (itemExistente) {
      itemExistente.cantidad++
    } else {
      this.items.push(new ItemCarrito(producto))
    }

    this.guardarEnLocalStorage()
    this.actualizarUI()
  }

  eliminarProducto(id) {
    this.items = this.items.filter((item) => item.producto.id !== id)
    this.guardarEnLocalStorage()
    this.actualizarUI()
  }

  aumentarCantidad(id) {
    const item = this.items.find((item) => item.producto.id === id)
    if (item) {
      item.cantidad++
      this.guardarEnLocalStorage()
      this.actualizarUI()
    }
  }

  disminuirCantidad(id) {
    const item = this.items.find((item) => item.producto.id === id)
    if (item) {
      if (item.cantidad > 1) {
        item.cantidad--
      } else {
        this.eliminarProducto(id)
      }
      this.guardarEnLocalStorage()
      this.actualizarUI()
    }
  }

  obtenerSubtotal() {
    return this.items.reduce((total, item) => total + item.obtenerTotal(), 0)
  }

  obtenerImpuestos() {
    return this.obtenerSubtotal() * 0.1
  }

  obtenerTotal() {
    return this.obtenerSubtotal() + this.obtenerImpuestos()
  }

  actualizarUI() {
    const totalItems = this.items.reduce((sum, item) => sum + item.cantidad, 0)
    document.getElementById("cartCount").textContent = totalItems

    const container = document.getElementById("cartItems")
    if (this.items.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 2rem;">Tu carrito está vacío</p>'
    } else {
      container.innerHTML = this.items.map((item) => item.renderizar()).join("")
    }

    document.getElementById("subtotal").textContent = `$${this.obtenerSubtotal().toFixed(2)}`
    document.getElementById("tax").textContent = `$${this.obtenerImpuestos().toFixed(2)}`
    document.getElementById("total").textContent = `$${this.obtenerTotal().toFixed(2)}`
  }

  guardarEnLocalStorage() {
    const datos = this.items.map((item) => ({
      producto: item.producto,
      cantidad: item.cantidad,
    }))
    localStorage.setItem("carrito", JSON.stringify(datos))
  }

  cargarDelLocalStorage() {
    const datos = localStorage.getItem("carrito")
    if (datos) {
      try {
        const items = JSON.parse(datos)
        this.items = items.map((item) => new ItemCarrito(item.producto, item.cantidad))
        this.actualizarUI()
      } catch (e) {
        console.log("[v0] Error cargando carrito:", e)
      }
    }
  }

  checkout() {
    if (this.items.length === 0) {
      alert("Tu carrito está vacío")
      return
    }

    if (!app.usuario) {
      alert("Debes iniciar sesión para realizar una compra")
      app.openAuth("login")
      return
    }

    const total = this.obtenerTotal().toFixed(2)
    alert(`✓ ¡Compra realizada! Total: $${total}`)
    this.items = []
    this.guardarEnLocalStorage()
    this.actualizarUI()
    app.showPage("home")
  }

  vaciar() {
    this.items = []
    this.guardarEnLocalStorage()
    this.actualizarUI()
  }
}

/* ====================================
   CLASE: USUARIO
   ==================================== */
class Usuario {
  constructor(nombre, email) {
    this.nombre = nombre
    this.email = email
    this.trabajosPublicados = []
  }
}

/* ====================================
   CLASE: MARKETPLACE
   ==================================== */
class Marketplace {
  constructor() {
    this.productos = []
    this.usuarioActual = null
    this.inicializarProductos()
    this.cargarTrabajosDelLocalStorage()
  }

  inicializarProductos() {
    this.productos = [
      new Producto(
        1,
        "Ensayo: Economía Digital y Blockchain",
        "Ensayos",
        45,
        "Ensayo profundo sobre economía digital",
        4.8,
        24,
      ),
      new Producto(
        2,
        "Proyecto: App de Gestión de Tareas",
        "Proyectos",
        60,
        "Aplicación web completa con React",
        4.9,
        31,
      ),
      new Producto(
        3,
        "Investigación: IA en Medicina",
        "Investigaciones",
        55,
        "Aplicaciones de inteligencia artificial",
        4.7,
        18,
      ),
      new Producto(4, "Tarea: Cálculo Integral", "Tareas", 25, "Solución de 50 problemas resueltos", 4.6, 15),
      new Producto(5, "Ensayo: Literatura Latinoamericana", "Ensayos", 40, "Análisis crítico de autores", 4.5, 12),
      new Producto(6, "Proyecto: Sistema de Inventario", "Proyectos", 70, "Sistema completo con dashboard", 4.9, 28),
      new Producto(7, "Tarea: Estadística Inferencial", "Tareas", 30, "Ejercicios de hipótesis", 4.4, 9),
      new Producto(8, "Investigación: Sostenibilidad", "Investigaciones", 50, "Políticas de sostenibilidad", 4.7, 22),
    ]
  }

  cargarTrabajosDelLocalStorage() {
    const trabajos = localStorage.getItem("trabajosPublicados")
    if (trabajos) {
      try {
        const datos = JSON.parse(trabajos)
        datos.forEach((data) => {
          const nuevoProducto = new Producto(
            data.id,
            data.titulo,
            data.categoria,
            data.precio,
            data.descripcion,
            data.calificacion,
            data.resenas,
            data.autor,
          )
          this.productos.push(nuevoProducto)
        })
      } catch (e) {
        console.log("[v0] Error cargando trabajos:", e)
      }
    }
  }

  guardarTrabajo(producto) {
    const trabajos = localStorage.getItem("trabajosPublicados") || "[]"
    const datos = JSON.parse(trabajos)
    datos.push({
      id: producto.id,
      titulo: producto.titulo,
      categoria: producto.categoria,
      precio: producto.precio,
      descripcion: producto.descripcion,
      calificacion: producto.calificacion,
      resenas: producto.resenas,
      autor: producto.autor,
    })
    localStorage.setItem("trabajosPublicados", JSON.stringify(datos))
  }

  obtenerProducto(id) {
    return this.productos.find((p) => p.id === id)
  }

  filtrarProductos() {
    const categoria = document.getElementById("filterCategory").value
    const precioMax = Number.parseFloat(document.getElementById("filterPrice").value) || Number.POSITIVE_INFINITY
    const busqueda = document.getElementById("searchInput").value.toLowerCase()

    return this.productos.filter((p) => {
      const cumpleCategoria = !categoria || p.categoria === categoria
      const cumpleprecio = p.precio <= precioMax
      const cumpleBusqueda = !busqueda || p.titulo.toLowerCase().includes(busqueda)
      return cumpleCategoria && cumpleprecio && cumpleBusqueda
    })
  }

  renderizarProductos() {
    const filtrados = this.filtrarProductos()
    const container = document.getElementById("worksGrid")

    if (filtrados.length === 0) {
      container.innerHTML =
        '<p style="grid-column: 1 / -1; text-align: center; color: #6b7280; padding: 2rem;">No se encontraron productos</p>'
      return
    }

    container.innerHTML = filtrados.map((p) => p.renderTarjeta()).join("")
  }

  resetFilters() {
    document.getElementById("filterCategory").value = ""
    document.getElementById("filterPrice").value = ""
    document.getElementById("searchInput").value = ""
    this.renderizarProductos()
  }
}

/* ====================================
   APLICACIÓN PRINCIPAL
   ==================================== */
class App {
  constructor() {
    this.market = new Marketplace()
    this.cart = new Carrito()
    this.usuario = null
    this.inicializarEventos()
  }

  inicializarEventos() {
    // Filtros
    ;["filterCategory", "filterPrice", "searchInput"].forEach((id) => {
      const el = document.getElementById(id)
      if (el) {
        el.addEventListener("change", () => this.market.renderizarProductos())
        el.addEventListener("keyup", () => this.market.renderizarProductos())
      }
    })

    // Tabs de autenticación
    document.querySelectorAll(".auth-tab").forEach((tab) => {
      tab.addEventListener("click", (e) => this.cambiarTabAuth(e.target.dataset.tab))
    })

    // Formulario de publicación
    document.getElementById("sellForm").addEventListener("submit", (e) => this.publicarTrabajo(e))

    // Renderizar destacados
    this.renderizarDestacados()
  }

  renderizarDestacados() {
    const container = document.getElementById("featuredWorks")
    container.innerHTML = this.market.productos
      .slice(0, 4)
      .map((p) => p.renderTarjeta())
      .join("")
  }

  showPage(page) {
    if (page === "sell" && !this.usuario) {
      alert("Debes iniciar sesión para publicar trabajos")
      this.openAuth("signup")
      return
    }

    document.querySelectorAll(".page-content").forEach((el) => el.classList.add("hidden"))
    document.getElementById(page).classList.remove("hidden")

    if (page === "browse") this.market.renderizarProductos()
    if (page === "cart") this.cart.actualizarUI()
  }

  openCart() {
    this.showPage("cart")
  }

  openAuth(tab) {
    document.getElementById("authModal").classList.add("active")
    this.cambiarTabAuth(tab)
  }

  closeAuth() {
    document.getElementById("authModal").classList.remove("active")
    document.getElementById("authForm").reset()
  }

  closeWorkDetail() {
    document.getElementById("workDetailModal").classList.remove("active")
  }

  cambiarTabAuth(tab) {
    document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"))
    document.querySelector(`[data-tab="${tab}"]`).classList.add("active")

    document.querySelectorAll(".auth-form").forEach((f) => f.classList.remove("active"))
    document.getElementById(tab === "login" ? "loginForm" : "signupForm").classList.add("active")
  }

  verDetalleProducto(id) {
    const producto = this.market.obtenerProducto(id)
    document.getElementById("workDetailContent").innerHTML = producto.renderDetalle()
    document.getElementById("workDetailModal").classList.add("active")
  }

  publicarTrabajo(e) {
    e.preventDefault()

    if (!this.usuario) {
      alert("Debes iniciar sesión")
      return
    }

    const inputs = e.target.querySelectorAll("input, textarea, select")
    const titulo = inputs[0].value.trim()
    const categoria = inputs[1].value
    const precio = Number.parseFloat(inputs[2].value)
    const descripcion = inputs[3].value.trim()

    if (titulo && categoria && precio && descripcion) {
      const nuevoId = Math.max(...this.market.productos.map((p) => p.id), 0) + 1
      const nuevoProducto = new Producto(nuevoId, titulo, categoria, precio, descripcion, 5, 1, this.usuario.nombre)

      this.market.productos.push(nuevoProducto)
      this.market.guardarTrabajo(nuevoProducto)
      this.usuario.trabajosPublicados.push(nuevoProducto)

      alert("✓ ¡Trabajo publicado exitosamente! Visualízalo en la página de Explorar")
      e.target.reset()
      this.showPage("browse")
      this.market.renderizarProductos()
    } else {
      alert("⚠️ Por favor completa todos los campos")
    }
  }
}

// Inicializar la aplicación
const app = new App()

// Import Firebase
const firebase = window.firebase

// Inicializar Firebase v8
const firebaseConfig = {
  apiKey: "AIzaSyBylsK1xjAArggeMTulcSQSBBUdUVEYIqs",
  authDomain: "marketplace-c638b.firebaseapp.com",
  projectId: "marketplace-c638b",
  storageBucket: "marketplace-c638b.appspot.com",
  messagingSenderId: "576723550834",
  appId: "1:576723550834:web:f7504941c76f122910f8eb",
  measurementId: "G-19MXL0SKDJ",
}
firebase.initializeApp(firebaseConfig)
const auth = firebase.auth()

// 🔥 REGISTRO SOLO AUTH
async function registrarUsuario(email, password, password2) {
  if (!email || !password || !password2) return alert("Completa todos los campos de registro")
  if (password !== password2) return alert("Las contraseñas no coinciden ")
  if (password.length < 6) return alert("La contraseña debe tener al menos 6 caracteres")

  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password)
    const user = userCredential.user

    app.usuario = new Usuario(user.email.split("@")[0], user.email)

    actualizarBotonesAuth(user)

    app.closeAuth()
    app.showPage("sell")
    alert("Registro exitoso ✔️")
  } catch (error) {
    alert("Error al registrarse: " + error.message)
    console.error(error)
  }
}

// LOGIN SOLO AUTH
async function iniciarSesion(email, password) {
  if (!email || !password) return alert("Completa todos los campos de login")

  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password)
    const user = userCredential.user

    app.usuario = new Usuario(user.email.split("@")[0], user.email)
    app.closeAuth()

    actualizarBotonesAuth(user)

    app.showPage("home")
    alert("Inicio de sesión exitoso ✔️")
  } catch (error) {
    alert("Error al iniciar sesión: " + error.message)
    console.error(error)
  }
}

function actualizarBotonesAuth(user) {
  const authBtn = document.getElementById("authBtn")
  const logoutBtn = document.getElementById("logoutBtn")

  if (authBtn) authBtn.style.display = "none"
  if (logoutBtn) logoutBtn.style.display = "inline-block"
}

// CERRAR SESIÓN
async function cerrarSesion() {
  try {
    await auth.signOut()
    alert("Sesión cerrada ✔️")
    app.usuario = null

    const authBtn = document.getElementById("authBtn")
    const logoutBtn = document.getElementById("logoutBtn")

    if (authBtn) authBtn.style.display = "inline-block"
    if (logoutBtn) logoutBtn.style.display = "none"

    app.showPage("home")
  } catch (error) {
    alert("Error al cerrar sesión: " + error.message)
    console.error(error)
  }
}

// DETECTAR SESIÓN
auth.onAuthStateChanged((user) => {
  const authBtn = document.getElementById("authBtn")
  const logoutBtn = document.getElementById("logoutBtn")

  if (!authBtn || !logoutBtn) return

  if (user) {
    authBtn.style.display = "none"
    logoutBtn.style.display = "inline-block"
  } else {
    authBtn.style.display = "inline-block"
    logoutBtn.style.display = "none"
  }
})

// FORMULARIO LOGIN/REGISTRO
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("authForm")

  form.addEventListener("submit", (e) => {
    e.preventDefault()

    const esLogin = document.getElementById("loginForm").classList.contains("active")

    if (esLogin) {
      const email = document.getElementById("emailLogin").value.trim()
      const password = document.getElementById("passwordLogin").value.trim()
      iniciarSesion(email, password)
    } else {
      const email = document.getElementById("emailRegistro").value.trim()
      const password = document.getElementById("passwordRegistro").value.trim()
      const password2 = document.getElementById("confirmRegistro").value.trim()
      registrarUsuario(email, password, password2)
    }
  })
})
