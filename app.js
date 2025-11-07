const API_URL = 'https://ferreteria-api-b6b6.onrender.com';
let clienteId = localStorage.getItem('clienteId') || null;

// Actualizar info del cliente en el header
function actualizarInfoCliente() {
    const infoDiv = document.getElementById('cliente-info');
    if (clienteId) {
        infoDiv.innerHTML = `<strong>Cliente ID:</strong> ${clienteId} <button onclick="cerrarSesion()" style="margin-left: 10px; padding: 5px 10px; font-size: 0.8em;">Cerrar Sesión</button>`;
    } else {
        infoDiv.innerHTML = '<em>No has iniciado sesión como cliente</em>';
    }
}

function cerrarSesion() {
    localStorage.removeItem('clienteId');
    clienteId = null;
    actualizarInfoCliente();
    mostrarMensaje('Sesión cerrada');
}

// Manejo de tabs
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(`tab-${tabName}`).classList.add('active');
    });
});

// Crear cliente
document.getElementById('form-crear-cliente').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nombre = document.getElementById('nombre').value;
    const email = document.getElementById('email').value;
    
    try {
        const response = await fetch(`${API_URL}/clientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email })
        });
        
        const data = await response.json();
        clienteId = data.clienteId;
        localStorage.setItem('clienteId', clienteId);
        
        actualizarInfoCliente();
        mostrarMensaje('Cliente creado exitosamente');
        
        document.getElementById('nombre').value = '';
        document.getElementById('email').value = '';
    } catch (error) {
        mostrarMensaje('Error al crear cliente: ' + error.message, true);
    }
});

function setClienteId() {
    const id = document.getElementById('cliente-id-manual').value;
    if (id) {
        clienteId = id;
        localStorage.setItem('clienteId', clienteId);
        actualizarInfoCliente();
        mostrarMensaje('Cliente establecido');
    }
}

// Buscar productos
async function buscarProductos() {
    const params = new URLSearchParams();
    
    const buscar = document.getElementById('buscar').value;
    const categoria = document.getElementById('categoria').value;
    const marca = document.getElementById('marca').value;
    const precioMin = document.getElementById('precioMin').value;
    const precioMax = document.getElementById('precioMax').value;
    
    if (buscar) params.append('buscar', buscar);
    if (categoria) params.append('categoria', categoria);
    if (marca) params.append('marca', marca);
    if (precioMin) params.append('precioMin', precioMin);
    if (precioMax) params.append('precioMax', precioMax);
    
    try {
        const response = await fetch(`${API_URL}/productos?${params}`);
        const productos = await response.json();
        
        mostrarProductos(productos);
    } catch (error) {
        mostrarMensaje('Error al buscar productos: ' + error.message, true);
    }
}

function mostrarProductos(productos) {
    const container = document.getElementById('productos-lista');
    
    if (productos.length === 0) {
        container.innerHTML = '<div class="card"><p>No se encontraron productos</p></div>';
        return;
    }
    
    container.innerHTML = productos.map(p => `
        <div class="producto-card">
            <h3>${p.nombre}</h3>
            <p><strong>Marca:</strong> ${p.marca}</p>
            <p>${p.descripcion}</p>
            <div class="precio">$${p.precio.toFixed(2)}</div>
            <p class="stock">Stock disponible: ${p.stock}</p>
            <div class="agregar-form">
                <input type="number" id="cant-${p.id}" min="1" max="${p.stock}" value="1">
                <button onclick="agregarAlCarrito('${p.id}')">Agregar</button>
            </div>
        </div>
    `).join('');
}

// Agregar al carrito
async function agregarAlCarrito(productoId) {
    if (!clienteId) {
        mostrarMensaje('Primero debes crear o seleccionar un cliente', true);
        return;
    }
    
    const cantidad = parseInt(document.getElementById(`cant-${productoId}`).value);
    
    try {
        const response = await fetch(`${API_URL}/carrito/agregar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clienteId, productoId, cantidad })
        });
        
        const data = await response.json();
        mostrarMensaje('Producto agregado al carrito');
    } catch (error) {
        mostrarMensaje('Error al agregar al carrito: ' + error.message, true);
    }
}

// Ver carrito
async function verCarrito() {
    if (!clienteId) {
        mostrarMensaje('Primero debes crear o seleccionar un cliente', true);
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/carrito?clienteId=${clienteId}`);
        const data = await response.json();
        
        const container = document.getElementById('carrito-contenido');
        
        if (data.items.length === 0) {
            container.innerHTML = '<div class="card"><p>El carrito está vacío</p></div>';
            return;
        }
        
        container.innerHTML = `
            ${data.items.map(item => `
                <div class="carrito-item">
                    <div>
                        <h3>${item.nombre}</h3>
                        <p>Cantidad: ${item.cantidad} x $${item.precioUnitario.toFixed(2)}</p>
                    </div>
                    <div class="precio">$${item.subtotal.toFixed(2)}</div>
                </div>
            `).join('')}
            <div class="carrito-total">
                Total: $${data.total.toFixed(2)}
            </div>
        `;
    } catch (error) {
        mostrarMensaje('Error al ver carrito: ' + error.message, true);
    }
}

// Generar cotización
async function generarCotizacion() {
    if (!clienteId) {
        mostrarMensaje('Primero debes crear o seleccionar un cliente', true);
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cotizacion/pdf?clienteId=${clienteId}`);
        const data = await response.json();
        
        const container = document.getElementById('cotizacion-resultado');
        container.innerHTML = `
            <div class="cotizacion-card">
                <h3>✅ ${data.mensaje}</h3>
                <p><strong>PDF generado:</strong></p>
                <p><a href="${data.pdfUrl}" target="_blank">📄 Descargar PDF</a></p>
                <p style="margin-top: 10px; color: #666; font-size: 0.9em;">También puedes ver esta cotización en la pestaña "Listados"</p>
            </div>
        `;
        
        mostrarMensaje('PDF generado exitosamente');
    } catch (error) {
        mostrarMensaje('Error al generar cotización: ' + error.message, true);
    }
}

// Listar clientes
async function listarClientes() {
    try {
        const response = await fetch(`${API_URL}/clientes`);
        const clientes = await response.json();
        
        const container = document.getElementById('lista-clientes');
        
        if (clientes.length === 0) {
            container.innerHTML = '<p style="margin-top: 15px;">No hay clientes registrados</p>';
            return;
        }
        
        container.innerHTML = clientes.map(c => `
            <div class="cliente-card ${c.id === clienteId ? 'selected' : ''}" onclick="seleccionarCliente('${c.id}')">
                <h4>${c.nombre}</h4>
                <p><strong>Email:</strong> ${c.email}</p>
                <p><strong>ID:</strong> ${c.id}</p>
                <p style="font-size: 0.85em; color: #666;">Creado: ${new Date(c.fechaCreacion).toLocaleString('es-MX')}</p>
            </div>
        `).join('');
    } catch (error) {
        mostrarMensaje('Error al listar clientes: ' + error.message, true);
    }
}

function seleccionarCliente(id) {
    clienteId = id;
    localStorage.setItem('clienteId', clienteId);
    actualizarInfoCliente();
    listarClientes();
    mostrarMensaje('Cliente seleccionado');
}

// Listar cotizaciones
async function listarCotizaciones() {
    if (!clienteId) {
        mostrarMensaje('Primero debes crear o seleccionar un cliente', true);
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cotizacion/listado?clienteId=${clienteId}`);
        const data = await response.json();
        
        const container = document.getElementById('lista-cotizaciones');
        
        if (data.cotizaciones.length === 0) {
            container.innerHTML = '<p style="margin-top: 15px;">No tienes cotizaciones generadas</p>';
            return;
        }
        
        container.innerHTML = data.cotizaciones.map(cot => `
            <div class="cotizacion-card">
                <h3>Cotización ${cot.id}</h3>
                <p><strong>Fecha:</strong> ${new Date(cot.fecha).toLocaleString('es-MX')}</p>
                <p><strong>Total:</strong> $${cot.total.toFixed(2)}</p>
                <p><strong>Productos:</strong> ${cot.items.length} item(s)</p>
                <p><a href="${cot.pdfUrl}" target="_blank">📄 Descargar PDF</a></p>
                <details style="margin-top: 10px;">
                    <summary style="cursor: pointer; color: #667eea;">Ver detalle de productos</summary>
                    <ul style="margin-top: 10px;">
                        ${cot.items.map(item => `
                            <li>${item.nombre} - ${item.cantidad} x $${item.precioUnitario.toFixed(2)} = $${item.subtotal.toFixed(2)}</li>
                        `).join('')}
                    </ul>
                </details>
            </div>
        `).join('');
    } catch (error) {
        mostrarMensaje('Error al listar cotizaciones: ' + error.message, true);
    }
}

// Mostrar mensaje
function mostrarMensaje(texto, esError = false) {
    const mensaje = document.getElementById('mensaje');
    mensaje.textContent = texto;
    mensaje.className = esError ? 'mensaje error' : 'mensaje';
    mensaje.style.display = 'block';
    
    setTimeout(() => {
        mensaje.style.display = 'none';
    }, 3000);
}

// Inicialización
actualizarInfoCliente();
buscarProductos();
