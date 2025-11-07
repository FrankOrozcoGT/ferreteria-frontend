const API_URL = 'https://ferreteria-api-b6b6.onrender.com';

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

// Listar clientes
async function listarClientes() {
    mostrarMensaje('Cargando clientes...');
    try {
        const response = await fetch(`${API_URL}/clientes`, {
            cache: 'no-store',
            headers: {
                'Cache-Control': 'no-cache'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const clientes = await response.json();
        
        const container = document.getElementById('lista-clientes');
        
        if (clientes.length === 0) {
            container.innerHTML = '<p style="margin-top: 15px;">No hay clientes registrados</p>';
            mostrarMensaje('No hay clientes registrados');
            return;
        }
        
        container.innerHTML = clientes.map(c => `
            <div class="cliente-card">
                <h4>${c.nombre}</h4>
                <p><strong>Email:</strong> ${c.email}</p>
                <p><strong>ID:</strong> <code>${c.id}</code></p>
                <p style="font-size: 0.85em; color: #666;">Creado: ${new Date(c.fechaCreacion).toLocaleString('es-MX')}</p>
            </div>
        `).join('');
        
        mostrarMensaje(`${clientes.length} cliente(s) encontrado(s)`);
    } catch (error) {
        document.getElementById('lista-clientes').innerHTML = `
            <div style="padding: 20px; background: #ffebee; border-radius: 8px; margin-top: 15px;">
                <p style="color: #c62828; font-weight: bold;">Error al cargar clientes:</p>
                <p style="color: #c62828;">${error.message}</p>
            </div>
        `;
        mostrarMensaje('Error al listar clientes: ' + error.message, true);
    }
}

// Listar cotizaciones
async function listarCotizaciones() {
    const clienteId = document.getElementById('cliente-id-input').value.trim();
    
    if (!clienteId) {
        mostrarMensaje('Ingresa un ID de cliente', true);
        return;
    }
    
    mostrarMensaje('Cargando cotizaciones...');
    try {
        const response = await fetch(`${API_URL}/cotizacion/listado?clienteId=${clienteId}`, {
            cache: 'no-store',
            headers: {
                'Cache-Control': 'no-cache'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        const container = document.getElementById('lista-cotizaciones');
        
        if (data.cotizaciones.length === 0) {
            container.innerHTML = '<p style="margin-top: 15px;">Este cliente no tiene cotizaciones generadas</p>';
            mostrarMensaje('No hay cotizaciones para este cliente');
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
        
        mostrarMensaje(`${data.cotizaciones.length} cotización(es) encontrada(s)`);
    } catch (error) {
        document.getElementById('lista-cotizaciones').innerHTML = `
            <div style="padding: 20px; background: #ffebee; border-radius: 8px; margin-top: 15px;">
                <p style="color: #c62828; font-weight: bold;">Error al cargar cotizaciones:</p>
                <p style="color: #c62828;">${error.message}</p>
            </div>
        `;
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

// Cargar clientes al inicio
listarClientes();
