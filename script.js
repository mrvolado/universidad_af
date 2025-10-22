// script.js

// ====================================================================
// --- FUNCIONES DE GESTIÓN DE USUARIOS EN LOCALSTORAGE (Base de datos simulada) ---
// ====================================================================

/**
 * Obtiene la lista de usuarios registrados del LocalStorage.
 * @returns {Array} Lista de usuarios o array vacío.
 */
const getUsers = () => {
    const users = localStorage.getItem('registeredUsers');
    return users ? JSON.parse(users) : []; 
};

/**
 * Guarda la lista de usuarios en el LocalStorage.
 * @param {Array} users - La lista de usuarios a guardar.
 */
const saveUsers = (users) => {
    localStorage.setItem('registeredUsers', JSON.stringify(users));
};

let CURRENT_USER_EMAIL = null; // Variable global para almacenar el email del usuario logeado

// ====================================================================
// --- LÓGICA DEL DASHBOARD (CRUD y Seguridad) ---
// ====================================================================

function loadUserProfile() {
    // Si la función es llamada sin email, detenemos la ejecución.
    if (!CURRENT_USER_EMAIL) return; 

    const users = getUsers();
    // Encuentra al usuario logeado usando el email
    const user = users.find(u => u.email === CURRENT_USER_EMAIL);

    if (user) {
        // --- Rellenar Vista de Perfil (READ) ---
        document.getElementById('view-name').textContent = user.name || '';
        document.getElementById('view-matricula').textContent = user.matricula || '';
        document.getElementById('view-email').textContent = user.email || '';
        document.getElementById('view-program').textContent = user.program || '';
        document.getElementById('view-birthdate').textContent = user.birthdate || '';
        document.getElementById('view-phone').textContent = user.phone || '';

        // --- Rellenar Formulario de Edición (UPDATE) ---
        document.getElementById('edit-name').value = user.name || '';
        document.getElementById('edit-email').value = user.email || '';
        document.getElementById('edit-phone').value = user.phone || '';
        document.getElementById('edit-matricula').value = user.matricula || '';
        document.getElementById('edit-program').value = user.program || '';
        document.getElementById('edit-birthdate').value = user.birthdate || '';

        // Actualizar el saludo
        const welcomeMessage = document.getElementById('welcome-message');
        if (welcomeMessage && user.name) {
            const capitalizedUsername = user.name.charAt(0).toUpperCase() + user.name.slice(1);
            welcomeMessage.textContent = `Bienvenido al Dashboard, ${capitalizedUsername}.`;
        }
    }
}

function initializeDashboardCRUD() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    
    // 1. SEGURIDAD: Redirigir si no está autenticado
    if (isAuthenticated !== 'true') {
        window.location.href = 'login.html';
        return; 
    }

    // 2. ASIGNACIÓN CRUCIAL: Obtener el email del usuario logeado
    CURRENT_USER_EMAIL = localStorage.getItem('currentUserEmail');
    
    // Si no tenemos el email, también redirigimos
    if (!CURRENT_USER_EMAIL) {
         window.location.href = 'login.html';
         return;
    }

    // 3. CARGAR PERFIL (READ)
    loadUserProfile(); 

    // --- Lógica de Vistas, Pestañas y Eventos CRUD ---
    const profileView = document.getElementById('profile-view');
    const editView = document.getElementById('edit-view');
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const editProfileForm = document.getElementById('editProfileForm');
    const editMessage = document.getElementById('edit-message');
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    // Inicialización de Pestañas
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.style.display = 'none');
            
            button.classList.add('active');
            const targetId = button.id.replace('tab-', '');
            // Mostrar el contenido correcto (ej: profile-view o courses-view)
            const targetContent = document.getElementById(targetId + '-view');
            if(targetContent) {
                targetContent.style.display = 'block';
            }
        });
    });

    // Evento para cambiar a la vista de edición (Editar Perfil)
    if (editProfileBtn && profileView && editView) {
        editProfileBtn.addEventListener('click', () => {
            profileView.style.display = 'none';
            editView.style.display = 'block';
            editMessage.textContent = ''; 
        });
    }

    // Evento para cancelar la edición
    if (cancelEditBtn && profileView && editView) {
        cancelEditBtn.addEventListener('click', () => {
            editView.style.display = 'none';
            profileView.style.display = 'block';
            loadUserProfile(); // Recarga los datos originales
        });
    }

    // Evento para guardar los cambios (UPDATE)
    if (editProfileForm && editView && profileView) {
        editProfileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            let users = getUsers();
            const userIndex = users.findIndex(u => u.email === CURRENT_USER_EMAIL);

            if (userIndex > -1) {
                // Actualizar campos editables
                users[userIndex].name = document.getElementById('edit-name').value;
                users[userIndex].phone = document.getElementById('edit-phone').value;
                users[userIndex].program = document.getElementById('edit-program').value;
                users[userIndex].birthdate = document.getElementById('edit-birthdate').value;
                
                saveUsers(users); 

                editMessage.textContent = '¡Perfil actualizado exitosamente!';
                editMessage.style.color = '#2ecc71';
                
                // Volver a la vista de perfil después de un breve mensaje
                setTimeout(() => {
                    editView.style.display = 'none';
                    profileView.style.display = 'block';
                    loadUserProfile(); 
                }, 1500);

            } else {
                editMessage.textContent = 'Error: No se encontró el usuario para actualizar.';
                editMessage.style.color = '#e74c3c';
            }
        });
    }
}


// ====================================================================
// --- INICIALIZACIÓN PRINCIPAL DEL DOM (Mantiene el resto de la lógica) ---
// ====================================================================

document.addEventListener('DOMContentLoaded', () => {

    // 1. Lógica de Registro (register.html)
    const registerForm = document.getElementById('registerForm');
    const registerMessage = document.getElementById('register-message');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('regName').value;
            const matricula = document.getElementById('regMatricula').value;
            const birthdate = document.getElementById('regBirthdate').value;
            const phone = document.getElementById('regPhone').value;
            const program = document.getElementById('regProgram').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            
            let users = getUsers();
            
            if (password !== confirmPassword) {
                registerMessage.textContent = 'Las contraseñas no coinciden.';
                registerMessage.style.color = '#e74c3c';
                return;
            }

            if (users.find(u => u.email === email) || users.find(u => u.matricula === matricula)) {
                registerMessage.textContent = 'El correo o la matrícula ya están registrados.';
                registerMessage.style.color = '#e74c3c';
                return;
            }
            
            const newUser = { name, matricula, birthdate, email, phone, password, program };
            users.push(newUser);
            saveUsers(users);

            registerMessage.textContent = '¡Registro exitoso! Redirigiendo a Iniciar Sesión...';
            registerMessage.style.color = '#2ecc71'; 
            
            registerForm.reset();
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500); 
        });
    }

    // 2. Lógica de Login (login.html)
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('error-message');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const usernameInput = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            let users = getUsers();
            
            const userFound = users.find(u => 
                (u.email === usernameInput || u.matricula === usernameInput) && u.password === password
            );

            if (userFound) {
                // Éxito: Guardar la información necesaria para el Dashboard
                localStorage.setItem('isAuthenticated', 'true');
                localStorage.setItem('currentUsername', userFound.name); 
                localStorage.setItem('currentUserEmail', userFound.email); 
                
                errorMessage.textContent = '';
                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = 'Credenciales inválidas. Por favor, regístrate.';
            }
        });
    }

    // 3. Lógica de Cierre de Sesión (LOGOUT)
    const logoutBtn = document.getElementById('logout-btn');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('currentUsername');
            localStorage.removeItem('currentUserEmail'); 
            
            window.location.href = 'index.html'; 
        });
    }

    // 4. Redirección del botón "Iniciar Sesión" del INDEX
    const indexLoginBtn = document.getElementById('login-btn');
    if (indexLoginBtn) {
        indexLoginBtn.addEventListener('click', () => {
            window.location.href = 'login.html';
        });
    }

    // 5. Funcionalidad del Menú Responsivo (Hamburguesa)
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggleBtn && navLinks) {
        menuToggleBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = menuToggleBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
    
    // 6. INICIALIZACIÓN DEL DASHBOARD Y SEGURIDAD
    // ✅ Se llama a la función principal del CRUD si estamos en la página correcta.
    if (document.body.classList.contains('dashboard-page')) {
        initializeDashboardCRUD();
    }
});