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

// ====================================================================
// --- LÓGICA DE LA APLICACIÓN (Se ejecuta al cargar el DOM) ---
// ====================================================================

document.addEventListener('DOMContentLoaded', () => {

    // ==================================================
    // 1. Lógica de Registro (register.html) - ACTUALIZADA
    // ==================================================

    const registerForm = document.getElementById('registerForm');
    const registerMessage = document.getElementById('register-message');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // CAPTURANDO TODOS LOS DATOS
            const name = document.getElementById('regName').value;
            const matricula = document.getElementById('regMatricula').value;
            const birthdate = document.getElementById('regBirthdate').value;
            const phone = document.getElementById('regPhone').value;
            const program = document.getElementById('regProgram').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            
            let users = getUsers();
            
            // ❌ 1. Validación de Contraseña
            if (password !== confirmPassword) {
                registerMessage.textContent = 'Las contraseñas no coinciden.';
                registerMessage.style.color = '#e74c3c';
                return;
            }

            // ❌ 2. Comprobar si el email o la matrícula ya existen
            if (users.find(u => u.email === email)) {
                registerMessage.textContent = 'Ese correo ya está registrado.';
                registerMessage.style.color = '#e74c3c';
                return;
            }
            if (users.find(u => u.matricula === matricula)) {
                registerMessage.textContent = 'Esa Matrícula/ID ya está registrada.';
                registerMessage.style.color = '#e74c3c';
                return;
            }
            
            // ✅ Crear el nuevo objeto de usuario y guardarlo
            const newUser = { name, matricula, birthdate, email, phone, password, program };
            users.push(newUser);
            saveUsers(users);

            registerMessage.textContent = '¡Registro exitoso! Redirigiendo a Iniciar Sesión...';
            registerMessage.style.color = '#2ecc71'; 
            
            registerForm.reset();
            // Redirigir al login después de un breve mensaje de éxito
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500); 
        });
    }

    // ==================================================
    // 2. Lógica de Login (login.html) - DINÁMICA
    // ==================================================

    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('error-message');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const usernameInput = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            let users = getUsers();
            
            // Buscar usuario por Email O Matrícula Y contraseña
            const userFound = users.find(u => 
                (u.email === usernameInput || u.matricula === usernameInput) && u.password === password
            );

            if (userFound) {
                // Éxito: Guardar el estado de autenticación
                localStorage.setItem('isAuthenticated', 'true');
                localStorage.setItem('currentUsername', userFound.name); 
                localStorage.setItem('currentUserEmail', userFound.email);
                
                errorMessage.textContent = '';
                window.location.href = 'dashboard.html';
            } else {
                // Fallo
                errorMessage.textContent = 'Credenciales inválidas. Por favor, regístrate.';
            }
        });
    }

    // ==================================================
    // 3. Lógica de Cierre de Sesión (LOGOUT) - Redirige al INDEX
    // ==================================================

    const logoutBtn = document.getElementById('logout-btn');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            // LIMPIEZA CRUCIAL DEL LOCALSTORAGE
            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('currentUsername');
            localStorage.removeItem('currentUserEmail');
            
            // Redirigir al inicio público (index.html)
            window.location.href = 'index.html'; 
        });
    }

    // ==================================================
    // 4. Redirección del botón "Iniciar Sesión" del INDEX
    // ==================================================

    const indexLoginBtn = document.getElementById('login-btn');

    if (indexLoginBtn) {
        indexLoginBtn.addEventListener('click', () => {
            window.location.href = 'login.html';
        });
    }
    
    // ==================================================
    // 5. Funcionalidad del Menú Responsivo (Hamburguesa)
    // ==================================================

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

    // ==================================================
    // 6. Verificación de Seguridad del Dashboard (Llamada al final)
    // ==================================================
    
    // Si el body tiene la clase 'dashboard-page', se asegura la verificación.
    if (document.body.classList.contains('dashboard-page')) { 
        // Nota: checkAuthAndDisplayUsername se llama también en un script inline en dashboard.html
        // para asegurar que corra inmediatamente.
    }
});


/**
 * Función para verificar si el usuario está logeado y personalizar el saludo.
 * Si no está logeado, fuerza la redirección al login.
 * Esta función DEBE ser llamada en un script inline al final de dashboard.html.
 */
function checkAuthAndDisplayUsername() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const currentUsername = localStorage.getItem('currentUsername');
    const welcomeMessage = document.getElementById('welcome-message');

    if (isAuthenticated !== 'true') {
        // Redirigir si no está autenticado
        window.location.href = 'login.html';
    } else if (welcomeMessage && currentUsername) {
        // Personalizar el saludo
        const capitalizedUsername = currentUsername.charAt(0).toUpperCase() + currentUsername.slice(1);
        welcomeMessage.textContent = `Bienvenido al Dashboard, ${capitalizedUsername}.`;
    }
}