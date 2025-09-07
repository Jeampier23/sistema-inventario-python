// Configuración de la API
const API_BASE = 'http://localhost:5000/api';

// Elementos del DOM
const loginScreen = document.getElementById('login-screen');
const registerScreen = document.getElementById('register-screen');
const mainScreen = document.getElementById('main-screen');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');
const logoutBtn = document.getElementById('logout-btn');
const usernameDisplay = document.getElementById('username-display');
const menuItems = document.querySelectorAll('.menu-item');
const views = document.querySelectorAll('.view');
const equiposBody = document.getElementById('equipos-body');
const usuariosBody = document.getElementById('usuarios-body');
const addEquipoForm = document.getElementById('add-equipo-form');
const refreshBtn = document.getElementById('refresh-btn');
const searchInput = document.getElementById('search-input');
const editModal = document.getElementById('edit-modal');
const editEquipoForm = document.getElementById('edit-equipo-form');
const closeModal = document.querySelector('.close');
const cancelEdit = document.getElementById('cancel-edit');

// Estado de la aplicación
let currentUser = null;
let equipos = [];

// Event Listeners
document.addEventListener('DOMContentLoaded', initApp);
loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleRegister);
showRegisterLink.addEventListener('click', showRegister);
showLoginLink.addEventListener('click', showLogin);
logoutBtn.addEventListener('click', handleLogout);
menuItems.forEach(item => item.addEventListener('click', changeView));
addEquipoForm.addEventListener('submit', handleAddEquipo);
refreshBtn.addEventListener('click', loadEquipos);
searchInput.addEventListener('input', filterEquipos);
closeModal.addEventListener('click', closeEditModal);
cancelEdit.addEventListener('click', closeEditModal);
window.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
});

// Inicializar la aplicación
function initApp() {
    // Verificar si hay un usuario logueado
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainScreen();
        loadEquipos();
        loadUsuarios();
    } else {
        showLoginScreen();
    }
}

// Mostrar pantalla de login
function showLoginScreen() {
    loginScreen.classList.add('active');
    registerScreen.classList.remove('active');
    mainScreen.classList.remove('active');
}

// Mostrar pantalla de registro
function showRegisterScreen() {
    loginScreen.classList.remove('active');
    registerScreen.classList.add('active');
    mainScreen.classList.remove('active');
}

// Mostrar pantalla principal
function showMainScreen() {
    loginScreen.classList.remove('active');
    registerScreen.classList.remove('active');
    mainScreen.classList.add('active');
    usernameDisplay.textContent = currentUser.usuario;
}

// Manejar login
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario: username, clave: password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = { usuario: data.usuario };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showMainScreen();
            loadEquipos();
            loadUsuarios();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error en login:', error);
        alert('Error de conexión con el servidor');
    }
}

// Manejar registro
async function handleRegister(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('reg-name').value;
    const apellido = document.getElementById('reg-lastname').value;
    const correo = document.getElementById('reg-email').value;
    const usuario = document.getElementById('reg-username').value;
    const telefono = document.getElementById('reg-phone').value;
    const clave = document.getElementById('reg-password').value;
    const confirmClave = document.getElementById('reg-confirm-password').value;
    
    if (clave !== confirmClave) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre, apellido, correo, usuario, telefono, clave })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Usuario registrado correctamente');
            showLoginScreen();
            registerForm.reset();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error en registro:', error);
        alert('Error de conexión con el servidor');
    }
}

// Manejar logout
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLoginScreen();
    loginForm.reset();
}

// Cambiar vista
function changeView(e) {
    const viewName = e.currentTarget.dataset.view;
    
    // Actualizar menú
    menuItems.forEach(item => item.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    // Mostrar vista correspondiente
    views.forEach(view => view.classList.remove('active'));
    document.getElementById(`${viewName}-view`).classList.add('active');
    
    // Cargar datos si es necesario
    if (viewName === 'equipos') loadEquipos();
    if (viewName === 'usuarios') loadUsuarios();
}

// Cargar equipos
async function loadEquipos() {
    try {
        const response = await fetch(`${API_BASE}/equipos`);
        const data = await response.json();
        
        if (data.success) {
            equipos = data.equipos;
            renderEquipos(equipos);
        } else {
            console.error('Error cargando equipos:', data.message);
        }
    } catch (error) {
        console.error('Error cargando equipos:', error);
    }
}

// Renderizar equipos en la tabla
function renderEquipos(equiposList) {
    equiposBody.innerHTML = '';
    
    equiposList.forEach(equipo => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${equipo.id}</td>
            <td>${equipo.equipo}</td>
            <td>${equipo.marca}</td>
            <td>${equipo.modelo}</td>
            <td>${equipo.serial}</td>
            <td>${equipo.usuario}</td>
            <td class="action-buttons">
                <button class="btn-edit" data-id="${equipo.id}">Editar</button>
                <button class="btn-delete" data-id="${equipo.id}">Eliminar</button>
            </td>
        `;
        equiposBody.appendChild(row);
    });
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => deleteEquipo(btn.dataset.id));
    });
}

// Filtrar equipos
function filterEquipos() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredEquipos = equipos.filter(equipo => 
        equipo.equipo.toLowerCase().includes(searchTerm) ||
        equipo.marca.toLowerCase().includes(searchTerm) ||
        equipo.modelo.toLowerCase().includes(searchTerm) ||
        equipo.serial.toLowerCase().includes(searchTerm) ||
        equipo.usuario.toLowerCase().includes(searchTerm)
    );
    
    renderEquipos(filteredEquipos);
}

// Cargar usuarios
async function loadUsuarios() {
    try {
        const response = await fetch(`${API_BASE}/usuarios`);
        const data = await response.json();
        
        if (data.success) {
            renderUsuarios(data.usuarios);
        } else {
            console.error('Error cargando usuarios:', data.message);
        }
    } catch (error) {
        console.error('Error cargando usuarios:', error);
    }
}

// Renderizar usuarios en la tabla
function renderUsuarios(usuarios) {
    usuariosBody.innerHTML = '';
    
    usuarios.forEach(usuario => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${usuario.id}</td>
            <td>${usuario.nombre}</td>
            <td>${usuario.apellido}</td>
            <td>${usuario.correo}</td>
            <td>${usuario.usuario}</td>
            <td>${usuario.telefono}</td>
        `;
        usuariosBody.appendChild(row);
    });
}

// Agregar equipo
async function handleAddEquipo(e) {
    e.preventDefault();
    
    const equipoData = {
        equipo: document.getElementById('equipo').value,
        marca: document.getElementById('marca').value,
        modelo: document.getElementById('modelo').value,
        sistema_operativo: document.getElementById('sistema_operativo').value,
        año: parseInt(document.getElementById('año').value),
        serial: document.getElementById('serial').value,
        numero_bien: document.getElementById('numero_bien').value,
        tipo_ram: document.getElementById('tipo_ram').value,
        ram: parseInt(document.getElementById('ram').value),
        tipo_disco: document.getElementById('tipo_disco').value,
        almacenamiento: parseInt(document.getElementById('almacenamiento').value),
        procesador: document.getElementById('procesador').value,
        usuario: currentUser.usuario
    };
    
    try {
        const response = await fetch(`${API_BASE}/equipos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(equipoData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Equipo agregado correctamente');
            addEquipoForm.reset();
            loadEquipos();
            // Cambiar a la vista de equipos
            document.querySelector('[data-view="equipos"]').click();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error agregando equipo:', error);
        alert('Error de conexión con el servidor');
    }
}

// Abrir modal de edición
async function openEditModal(id) {
    const equipo = equipos.find(e => e.id == id);
    
    if (!equipo) return;
    
    // Llenar el formulario con los datos del equipo
    document.getElementById('edit-id').value = equipo.id;
    document.getElementById('edit-equipo').value = equipo.equipo;
    document.getElementById('edit-marca').value = equipo.marca;
    document.getElementById('edit-modelo').value = equipo.modelo;
    document.getElementById('edit-sistema_operativo').value = equipo.sistema_operativo;
    document.getElementById('edit-año').value = equipo.año;
    document.getElementById('edit-serial').value = equipo.serial;
    document.getElementById('edit-numero_bien').value = equipo.numero_bien;
    document.getElementById('edit-tipo_ram').value = equipo.tipo_ram;
    document.getElementById('edit-ram').value = equipo.ram;
    document.getElementById('edit-tipo_disco').value = equipo.tipo_disco;
    document.getElementById('edit-almacenamiento').value = equipo.almacenamiento;
    document.getElementById('edit-procesador').value = equipo.procesador;
    
    // Mostrar el modal
    editModal.style.display = 'block';
}

// Cerrar modal de edición
function closeEditModal() {
    editModal.style.display = 'none';
    editEquipoForm.reset();
}

// Manejar edición de equipo
editEquipoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('edit-id').value;
    const equipoData = {
        equipo: document.getElementById('edit-equipo').value,
        marca: document.getElementById('edit-marca').value,
        modelo: document.getElementById('edit-modelo').value,
        sistema_operativo: document.getElementById('edit-sistema_operativo').value,
        año: parseInt(document.getElementById('edit-año').value),
        serial: document.getElementById('edit-serial').value,
        numero_bien: document.getElementById('edit-numero_bien').value,
        tipo_ram: document.getElementById('edit-tipo_ram').value,
        ram: parseInt(document.getElementById('edit-ram').value),
        tipo_disco: document.getElementById('edit-tipo_disco').value,
        almacenamiento: parseInt(document.getElementById('edit-almacenamiento').value),
        procesador: document.getElementById('edit-procesador').value,
        usuario: currentUser.usuario
    };
    
    try {
        const response = await fetch(`${API_BASE}/equipos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(equipoData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Equipo actualizado correctamente');
            closeEditModal();
            loadEquipos();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error actualizando equipo:', error);
        alert('Error de conexión con el servidor');
    }
});

// Eliminar equipo
async function deleteEquipo(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este equipo?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/equipos/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Equipo eliminado correctamente');
            loadEquipos();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error eliminando equipo:', error);
        alert('Error de conexión con el servidor');
    }
}

// Funciones auxiliares para mostrar/ocultar pantallas
function showRegister() {
    showRegisterScreen();
}

function showLogin() {
    showLoginScreen();
}