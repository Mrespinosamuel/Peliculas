/* Variables globales */

let USUARIOS = {
    admin: "admin123",
    usuario: "usuario123",
    demo: "demo123",
};

let usuarioActual = null;

let peliculasGlobales = [];

let peliculaEnEdiccion = null;

let peliculasRecientes = [];

let carouselPosition = 0;


// Función para validar el inicio de sesión

document.addEventListener("DOMContentLoaded", () => {

    inicializarApp();
    eventos();

});

function inicializarApp() {

    // cargar usuarios registrados desde localStorage al objeto USUARIOS
    cargarUsuariosRegistrados();

    // verificar si el usuario ya ha iniciado sesión
    let userLoggedIn = localStorage.getItem("usuarioLogueado");
    if (userLoggedIn) {

        usuarioActual = JSON.parse(userLoggedIn);
        mostrarDashboard();

    }


    // cargar películas de ejemplo en localStorage (si no existen)
    if (!localStorage.getItem("peliculas")) {
        cargarPeliculasEjemplo();
    }

    // 

}

function cargarUsuariosRegistrados() {

    // obtener usuarios registrados desde localStorage y agregaarlos al objeto USUARIOS
    let usuariosGuardados = JSON.parse(localStorage.getItem("usuariosRegistrados"));
    if (usuariosGuardados) {
        Object.assign(USUARIOS, usuariosGuardados)
    }

}

// evento del usuario para iniciar sesión

function eventos() {
    // boton login
    document.querySelector("#loginForm").addEventListener("submit", login);

    // boton logout
    document.querySelector("#btn-salir").addEventListener("click", logout);

    // boton registro
    document.querySelector("#registroForm").addEventListener("submit", userRegister);

    // boton guardar pelicula (Modal Bootstrap)
    const btnGuardar = document.querySelector("#btn-save-movie");
    if (btnGuardar) {
        btnGuardar.addEventListener("click", guardarPeli);
    }

    // Limpiar formulario cuando se cierra el modal
    const addMovieModal = document.getElementById('addMovieModal');
    if (addMovieModal) {
        addMovieModal.addEventListener('hidden.bs.modal', () => {
            document.getElementById('formAgregarPelicula').reset();
            peliculaEnEdiccion = null;
            document.getElementById('addMovieModalLabel').innerHTML = '<i class="bi bi-film"></i> Agregar Nueva Película';
        });
    }

    // Eventos de filtros
    const filterNombre = document.getElementById('filterNombre');
    const filterGenero = document.getElementById('filterGenero');
    const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');

    if (filterNombre) {
        filterNombre.addEventListener('input', aplicarFiltros);
    }

    if (filterGenero) {
        filterGenero.addEventListener('change', aplicarFiltros);
    }

    if (btnLimpiarFiltros) {
        btnLimpiarFiltros.addEventListener('click', limpiarFiltros);
    }

    // Botón de cambio de tema
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Cargar tema guardado
    cargarTemaGuardado();
}


function login(e) {
    e.preventDefault();
    let user = document.querySelector("#userEmail").value;
    let userPass = document.querySelector("#userPassword").value;

    if (USUARIOS[user] && USUARIOS[user] === userPass) {
        usuarioActual = user;
        localStorage.setItem("usuarioLogueado", JSON.stringify(user));

        // Primero mostramos la alerta y al confirmar mostramos el dashboard
        Swal.fire({
            title: '¡Bienvenido!',
            text: 'Has iniciado sesión correctamente',
            icon: 'success',
            confirmButtonText: 'Aceptar',
            timer: 1500, // Se cierra sola en 1.5 seg
            showConfirmButton: false
        }).then(() => {
            mostrarDashboard();
            document.querySelector("#loginForm").reset();
        });

    } else {

        Swal.fire({
            title: 'Error',
            text: 'Credenciales incorrectas. Inténtalo de nuevo.',
            icon: 'error',
            confirmButtonText: 'Intentar de nuevo'
        });

    }

}

function mostrarDashboard() {

    document.querySelector("#loginSection").style.display = "none";
    document.querySelector("#btn-entrar").style.display = "none";
    document.querySelector("#btn-salir").style.display = "block";
    const btnAgregar = document.querySelector("#btn-agregar-pelicula");
    if(btnAgregar) btnAgregar.style.display = "block";

    document.querySelector("#mostrarDashboard").style.display = "block";
    document.querySelector(".userLogged").textContent = usuarioActual;

    // cargar películas desde localStorage al array global peliculasGlobales
    cargarPeliculas();

}

function mostrarLogin() {

    document.querySelector("#loginSection").style.display = "flex";
    document.querySelector("#btn-entrar").style.display = "block";
    document.querySelector("#btn-salir").style.display = "none";
    document.querySelector("#btn-agregar-pelicula").style.display = "none";
    document.querySelector("#mostrarDashboard").style.display = "none";

}

function logout() {

    Swal.fire({
        title: '¿Estás seguro?',
        text: "¿Deseas cerrar sesión?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#8b5cf6',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            usuarioActual = null;
            localStorage.removeItem("usuarioLogueado");
            mostrarLogin();
            Swal.fire(
                '¡Sesión cerrada!',
                'Has cerrado sesión correctamente.',
                'success'
            );
        }
    });

}

function userRegister(e) {

    e.preventDefault();

    let fullName = document.querySelector("#fullNombre").value.trim();
    let userName = document.querySelector("#regUsuario").value.trim();
    let userEmail = document.querySelector("#regEmail").value.trim();
    let userPass = document.querySelector("#regPassword").value.trim();
    let confirmPass = document.querySelector("#regPasswordConfirm").value.trim();

    if (fullName && userName && userEmail && userPass && confirmPass) {

        // verificar si el usuario ya existe en el objeto USUARIOS o en localStorage
        if (USUARIOS[userName] || (JSON.parse(localStorage.getItem("usuariosRegistrados")) || {})[userName]) {
            return Swal.fire({
                icon: 'error',
                title: 'Usuario existente',
                text: 'El nombre de usuario ya está en uso.'
            });
        }

        USUARIOS[userName] = userPass;

        // guardar el nuevo usuario en localStorage 

        let usuariosGuardados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
        usuariosGuardados[userName] = userPass;
        localStorage.setItem("usuariosRegistrados", JSON.stringify(usuariosGuardados));

        // Exito en el registro, mostrar alerta y resetear formulario

        Swal.fire({
            icon: 'success',
            title: 'Registro Exitoso',
            text: 'Usuario registrado correctamente. Ahora puedes iniciar sesión.'
        });

        document.querySelector("#registroForm").reset();
        document.querySelector("#btnLogin").click();

    } else {
        return Swal.fire({
            icon: 'error',
            title: 'Campos incompletos',
            text: 'Por favor, completa todos los campos.'
        });
    }

    if (userPass !== confirmPass) {
        return Swal.fire({
            icon: 'error',
            title: 'Contraseñas no coinciden',
            text: 'Las contraseñas ingresadas no coinciden.'
        });
    }

    if (userName.length < 3) {
        return Swal.fire({
            icon: 'warning',
            title: 'Usuario muy corto',
            text: 'El nombre de usuario debe tener al menos 3 caracteres.'
        });
    }

    if (userPass.length < 6) {
        return Swal.fire({
            icon: 'warning',
            title: 'Contraseña débil',
            text: 'La contraseña debe tener al menos 6 caracteres.'
        });
    }

    document.querySelector("#registroForm").reset();

}


/* PELICULAS DE EJEMPLO */

function cargarPeliculasEjemplo() {
    let peliculasEjemplo = [
        {id: 1, titulo: 'Whiplash', genero: 'Drama', director: 'Damien Chazelle', año: 2014, calificacion: 8.5, descripcion: 'Un joven baterista se enfrenta a un instructor abusivo en su búsqueda de la perfección musical.', imagen: 'https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg'},
        {id: 2, titulo: 'Mad Max: Fury Road', genero: 'Acción', director: 'George Miller', año: 2015, calificacion: 8.1, descripcion: 'En un desierto postapocalíptico, una mujer rebelde se une a Max para huir de un tirano.', imagen: 'https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFBO.jpg'},
        {id: 3, titulo: 'El Gran Hotel Budapest', genero: 'Comedia', director: 'Wes Anderson', año: 2014, calificacion: 8.1, descripcion: 'Las aventuras de un legendario conserje de hotel y su joven protegido.', imagen: 'https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg'},
        {id: 4, titulo: 'Blade Runner 2049', genero: 'Ciencia Ficción', director: 'Denis Villeneuve', año: 2017, calificacion: 8.0, descripcion: 'Un nuevo blade runner descubre un secreto que podría sumir al mundo en el caos.', imagen: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg'},
        {id: 5, titulo: 'Oldboy', genero: 'Crimen', director: 'Park Chan-wook', año: 2003, calificacion: 8.4, descripcion: 'Un hombre es encarcelado 15 años sin razón y busca venganza al ser liberado.', imagen: 'https://image.tmdb.org/t/p/w500/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg'},
        {id: 6, titulo: 'Hereditary', genero: 'Terror', director: 'Ari Aster', año: 2018, calificacion: 7.3, descripcion: 'Tras la muerte de la abuela, una familia descubre secretos aterradores sobre su linaje.', imagen: 'https://image.tmdb.org/t/p/w500/p9fmuz2Oj5QegO9XpOdSJopfFj1.jpg'},
        {id: 7, titulo: 'Moonlight', genero: 'Drama', director: 'Barry Jenkins', año: 2016, calificacion: 7.4, descripcion: 'La vida de un joven afroamericano contada en tres etapas de su vida en Miami.', imagen: 'https://image.tmdb.org/t/p/w500/4911T5FbJ9eD2Faz5Z8cT3SUhU3.jpg'},
        {id: 8, titulo: 'El Laberinto del Fauno', genero: 'Aventura', director: 'Guillermo del Toro', año: 2006, calificacion: 8.2, descripcion: 'Una niña descubre un mundo mágico y oscuro en la España de la posguerra.', imagen: 'https://image.tmdb.org/t/p/w500/gOICADzaytiHo2W3BTY8IfSqD8Q.jpg'},
        {id: 9, titulo: 'Drive', genero: 'Acción', director: 'Nicolas Winding Refn', año: 2011, calificacion: 7.8, descripcion: 'Un conductor de acrobacias de Hollywood se ve envuelto en un atraco que sale mal.', imagen: 'https://image.tmdb.org/t/p/w500/602vevIURmpDfzbnv5Ubi6wIkQm.jpg'},
        {id: 10, titulo: 'La La Land', genero: 'Romance', director: 'Damien Chazelle', año: 2016, calificacion: 8.0, descripcion: 'Un pianista de jazz y una aspirante a actriz se enamoran en Los Ángeles.', imagen: 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg'},
        {id: 11, titulo: 'Todo en Todas Partes al Mismo Tiempo', genero: 'Ciencia Ficción', director: 'Daniel Kwan', año: 2022, calificacion: 7.8, descripcion: 'Una inmigrante china se ve envuelta en una aventura a través del multiverso.', imagen: 'https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg'},
        {id: 12, titulo: 'El Secreto de sus Ojos', genero: 'Crimen', director: 'Juan José Campanella', año: 2009, calificacion: 8.2, descripcion: 'Un oficial de justicia retirado escribe una novela sobre un caso sin resolver que lo obsesiona.', imagen: 'https://image.tmdb.org/t/p/w500/nER8KyPGHhIMqzSBMOiEiEiPb2g.jpg'},
        {id: 13, titulo: 'Midsommar', genero: 'Terror', director: 'Ari Aster', año: 2019, calificacion: 7.1, descripcion: 'Un grupo de amigos viaja a un festival en Suecia que se convierte en una pesadilla.', imagen: 'https://image.tmdb.org/t/p/w500/7LEI8ulZEOvEMz0JOjKJBWVqlDo.jpg'},
        {id: 14, titulo: 'Spider-Man: Into the Spider-Verse', genero: 'Animación', director: 'Bob Persichetti', año: 2018, calificacion: 8.4, descripcion: 'Miles Morales se convierte en Spider-Man y descubre el multiverso.', imagen: 'https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg'},
        {id: 15, titulo: 'Roma', genero: 'Drama', director: 'Alfonso Cuarón', año: 2018, calificacion: 7.7, descripcion: 'La vida de una empleada doméstica en la Ciudad de México de los años 70.', imagen: 'https://image.tmdb.org/t/p/w500/dtIII6fIkjRKVXVaOBjMQhszuPi.jpg'},
        {id: 16, titulo: 'Sicario', genero: 'Acción', director: 'Denis Villeneuve', año: 2015, calificacion: 7.6, descripcion: 'Una agente del FBI es reclutada para una misión contra el narcotráfico en la frontera.', imagen: 'https://image.tmdb.org/t/p/w500/lx3FHMOuFKmBgnDYGsPLDJkwYew.jpg'},
        {id: 17, titulo: 'El Cisne Negro', genero: 'Drama', director: 'Darren Aronofsky', año: 2010, calificacion: 8.0, descripcion: 'Una bailarina pierde la cordura mientras se prepara para el papel principal en El Lago de los Cisnes.', imagen: 'https://image.tmdb.org/t/p/w500/cGvxTEwMpKgaOVcE5sBjEQENIZ5.jpg'},
        {id: 18, titulo: 'Joker', genero: 'Crimen', director: 'Todd Phillips', año: 2019, calificacion: 8.4, descripcion: 'Un comediante fracasado se transforma en el villano más icónico de Gotham.', imagen: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg'},
        {id: 19, titulo: 'Soul', genero: 'Animación', director: 'Pete Docter', año: 2020, calificacion: 8.1, descripcion: 'Un músico de jazz viaja al mundo de las almas antes de nacer.', imagen: 'https://image.tmdb.org/t/p/w500/hm58Jw4Lw8OIeECIq5qyPYhAeRJ.jpg'},
        {id: 20, titulo: 'Her', genero: 'Romance', director: 'Spike Jonze', año: 2013, calificacion: 8.0, descripcion: 'Un hombre solitario se enamora de un sistema operativo con inteligencia artificial.', imagen: 'https://image.tmdb.org/t/p/w500/eCOtqtfvn7mxGl6nfmq4b1exJRc.jpg'},
        {id: 21, titulo: 'Nightcrawler', genero: 'Crimen', director: 'Dan Gilroy', año: 2014, calificacion: 7.9, descripcion: 'Un hombre desesperado se introduce en el mundo del periodismo nocturno de crímenes en LA.', imagen: 'https://image.tmdb.org/t/p/w500/j9HrX8f7GbZQm1BrBiR40uFQsiF.jpg'},
        {id: 22, titulo: 'Annihilation', genero: 'Ciencia Ficción', director: 'Alex Garland', año: 2018, calificacion: 6.9, descripcion: 'Un grupo de científicas explora una zona misteriosa donde las leyes de la naturaleza no aplican.', imagen: 'https://image.tmdb.org/t/p/w500/d3qcpfNwbAMCNqWDHzPQsUoj7it.jpg'},
        {id: 23, titulo: 'Un Lugar en Silencio', genero: 'Terror', director: 'John Krasinski', año: 2018, calificacion: 7.5, descripcion: 'Una familia debe vivir en absoluto silencio para sobrevivir a criaturas que cazan por el sonido.', imagen: 'https://image.tmdb.org/t/p/w500/rAGiXaUfPzY7CDEyNKUofk3Kw2e.jpg'},
        {id: 24, titulo: 'Birdman', genero: 'Comedia', director: 'Alejandro González Iñárritu', año: 2014, calificacion: 7.7, descripcion: 'Un actor famoso por interpretar a un superhéroe intenta revivir su carrera en Broadway.', imagen: 'https://image.tmdb.org/t/p/w500/rSZs93P0LLxqlVEbI001UKoeCQC.jpg'},
        {id: 25, titulo: 'Ex Machina', genero: 'Ciencia Ficción', director: 'Alex Garland', año: 2014, calificacion: 7.7, descripcion: 'Un programador es invitado a aplicar el test de Turing a un robot con inteligencia artificial.', imagen: 'https://image.tmdb.org/t/p/w500/btbRB7BrD887j5NrvjxcelkSNtE.jpg'}
    ];

    // guardar en variable en loclaalStorage
    localStorage.setItem("peliculas" , JSON.stringify(peliculasEjemplo));
}

// función para cargar películas desde localStorage al array global peliculasGlobales
function cargarPeliculas() {
    
    let peliculas = localStorage.getItem("peliculas");

    peliculasGlobales = peliculas ? JSON.parse(peliculas) : [];

    // Cargar géneros disponibles en el select
    cargarGenerosSelect();

    // renderizar películas en el dashboard
    renderizarPeliculas(peliculasGlobales);
    
    // Cargar y renderizar carrusel de películas recientes
    cargarPeliculasRecientes();

}

/* ==========================================================================
   FILTROS DE BÚSQUEDA
   ========================================================================== 
*/

// Cargar géneros únicos en el select
function cargarGenerosSelect() {
    const select = document.getElementById('filterGenero');
    if (!select) return;

    // Obtener todos los géneros únicos
    const generosSet = new Set();
    peliculasGlobales.forEach(p => {
        if (p.genero) {
            // Dividir por comas si hay múltiples géneros
            const generos = p.genero.split(',').map(g => g.trim());
            generos.forEach(g => generosSet.add(g));
        }
    });

    // Ordenar alfabéticamente
    const generosOrdenados = Array.from(generosSet).sort();

    // Limpiar opciones existentes (excepto la primera)
    select.innerHTML = '<option value="">Todos los géneros</option>';

    // Agregar opciones
    generosOrdenados.forEach(genero => {
        const option = document.createElement('option');
        option.value = genero;
        option.textContent = genero;
        select.appendChild(option);
    });
}

// Aplicar filtros
function aplicarFiltros() {
    const nombreFiltro = document.getElementById('filterNombre')?.value.toLowerCase().trim() || '';
    const generoFiltro = document.getElementById('filterGenero')?.value || '';

    let peliculasFiltradas = peliculasGlobales;

    // Filtrar por nombre
    if (nombreFiltro) {
        peliculasFiltradas = peliculasFiltradas.filter(p => 
            p.titulo.toLowerCase().includes(nombreFiltro)
        );
    }

    // Filtrar por género
    if (generoFiltro) {
        peliculasFiltradas = peliculasFiltradas.filter(p => {
            if (!p.genero) return false;
            const generos = p.genero.split(',').map(g => g.trim().toLowerCase());
            return generos.includes(generoFiltro.toLowerCase());
        });
    }

    renderizarPeliculas(peliculasFiltradas);
}

// Limpiar filtros
function limpiarFiltros() {
    const filterNombre = document.getElementById('filterNombre');
    const filterGenero = document.getElementById('filterGenero');

    if (filterNombre) filterNombre.value = '';
    if (filterGenero) filterGenero.value = '';

    renderizarPeliculas(peliculasGlobales);
}

// renderizar peliculas

function renderizarPeliculas(pelis) {

    let grid = document.querySelector("#gridPeliculas");
    let sinResultados = document.querySelector("#sinResultados");

    if (pelis.length === 0) {
        grid.innerHTML = "";
        sinResultados.style.display = "block";
        return;
    }

    sinResultados.style.display = "none";
    grid.innerHTML = pelis.map( p => {
        // Determinar color del badge según calificación
        let ratingClass = 'rating-low';
        if (p.calificacion >= 8) ratingClass = 'rating-high';
        else if (p.calificacion >= 6) ratingClass = 'rating-mid';
        
        return `
        <div class="movie-card" data-id="${p.id}">
            <div class="movie-poster">
                <img src="${p.imagen}" alt="${p.titulo}">
                <div class="movie-rating ${ratingClass}">
                    <i class="bi bi-star-fill"></i> ${p.calificacion}
                </div>
                <div class="movie-overlay">
                    <p class="movie-description">${p.descripcion}</p>
                    <div class="movie-actions">
                        <button class="btn-movie btn-view" data-id="${p.id}" title="Ver detalles">
                            <i class="bi bi-eye-fill"></i>
                        </button>
                        <button class="btn-movie btn-edit" data-id="${p.id}" title="Editar">
                            <i class="bi bi-pencil-fill"></i>
                        </button>
                        <button class="btn-movie btn-delete" data-id="${p.id}" title="Eliminar">
                            <i class="bi bi-trash-fill"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="movie-info">
                <h3 class="movie-title">${p.titulo}</h3>
                <div class="movie-meta">
                    <span class="movie-year"><i class="bi bi-calendar3"></i> ${p.año}</span>
                    <span class="movie-genre"><i class="bi bi-tag-fill"></i> ${p.genero}</span>
                </div>
                <p class="movie-director"><i class="bi bi-camera-reels"></i> ${p.director}</p>
            </div>
        </div>
        `;
    }).join("");

    // Agregar event listeners a los botones de editar y eliminar
    agregarEventosBotones();
}

// Agregar o editar peliculas
function guardarPeli() {
    
    // obtener los datos del modal de peliculas

    let titulo = document.getElementById('movieTitle').value.trim();
    let genero = document.getElementById('movieGenre').value;
    let director = document.getElementById('movieDirector').value.trim();
    let año = parseInt(document.getElementById('movieYear').value);
    let calificacion = parseFloat(document.getElementById('movieRating').value);
    let imagen = document.getElementById('movieImage').value.trim();
    let descripcion = document.getElementById('movieDescription').value.trim();

    // Validaciones
    if (!titulo || !genero || !director || !año || !calificacion || !imagen || !descripcion) {
        return Swal.fire({
            icon: 'warning',
            title: 'Faltan datos',
            text: 'Por favor completa todos los campos del formulario.'
        });
    }

    // validar si se esta editando o agregando una nueva pelicula

    if (peliculaEnEdiccion) {

        // Editando película existente
        const index = peliculasGlobales.findIndex(p => p.id === peliculaEnEdiccion.id);
        
        if (index !== -1) {
            peliculasGlobales[index] = {
                ...peliculasGlobales[index],
                titulo,
                genero,
                director,
                año,
                calificacion,
                imagen,
                descripcion
            };

            // Guardar en localStorage
            localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales));

            Swal.fire({
                icon: 'success',
                title: '¡Película Actualizada!',
                text: `${titulo} se ha actualizado correctamente.`,
                timer: 2000,
                showConfirmButton: false
            });
        }

    } else {

        // Agregando nueva película
        let nuevaPeli = {
            id: Date.now(),
            titulo,
            genero,
            director,
            año,
            calificacion,
            imagen,
            descripcion
        };

        peliculasGlobales.unshift(nuevaPeli);

        localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales));

        Swal.fire({
            icon: 'success',
            title: '¡Película Agregada!',
            text: `${titulo} se ha añadido correctamente.`,
            timer: 2000,
            showConfirmButton: false
        });
    }

    // Cerrar modal
    const modalElement = document.getElementById('addMovieModal');
    const modalInstance = bootstrap.Modal.getInstance(modalElement);
    if (modalInstance) {
        modalInstance.hide();
    }

    // Limpiar formulario y variable de edición
    document.getElementById('formAgregarPelicula').reset();
    peliculaEnEdiccion = null;

    // Actualizar título del modal a "Agregar"
    document.getElementById('addMovieModalLabel').innerHTML = '<i class="bi bi-film"></i> Agregar Nueva Película';

    // Actualizar select de géneros
    cargarGenerosSelect();

    // Re-renderizar películas (aplicando filtros actuales)
    aplicarFiltros();
}

/* ==========================================================================
   EVENTO BOTONES DE EDITAR Y ELIMINAR
   ========================================================================== 
*/
function agregarEventosBotones() {
    // Botones de ver detalles
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            verDetalles(id);
        });
    });

    // Botones de editar
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            editarPelicula(id);
        });
    });

    // Botones de eliminar
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            eliminarPelicula(id);
        });
    });
}

/* ==========================================================================
   EDITAR PELÍCULA
   ========================================================================== 
*/
function editarPelicula(id) {
    // Buscar la película por ID
    const pelicula = peliculasGlobales.find(p => p.id === id);
    
    if (!pelicula) {
        return Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se encontró la película.'
        });
    }

    // Guardar referencia de la película en edición
    peliculaEnEdiccion = pelicula;

    // Llenar el formulario con los datos de la película
    document.getElementById('movieTitle').value = pelicula.titulo;
    document.getElementById('movieGenre').value = pelicula.genero;
    document.getElementById('movieDirector').value = pelicula.director;
    document.getElementById('movieYear').value = pelicula.año || '';
    document.getElementById('movieRating').value = pelicula.calificacion;
    document.getElementById('movieImage').value = pelicula.imagen;
    document.getElementById('movieDescription').value = pelicula.descripcion;

    // Cambiar título del modal
    document.getElementById('addMovieModalLabel').innerHTML = '<i class="bi bi-pencil-fill"></i> Editar Película';

    // Abrir el modal
    const modal = new bootstrap.Modal(document.getElementById('addMovieModal'));
    modal.show();
}

/* ==========================================================================
   ELIMINAR PELÍCULA
   ========================================================================== 
*/
function eliminarPelicula(id) {
    const pelicula = peliculasGlobales.find(p => p.id === id);
    
    if (!pelicula) return;

    Swal.fire({
        title: '¿Eliminar película?',
        text: `¿Estás seguro de eliminar "${pelicula.titulo}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#f43f5e',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            // Filtrar la película del array
            peliculasGlobales = peliculasGlobales.filter(p => p.id !== id);
            
            // Guardar en localStorage
            localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales));
            
            // Actualizar select de géneros
            cargarGenerosSelect();
            
            // Re-renderizar (aplicando filtros actuales)
            aplicarFiltros();
            
            Swal.fire({
                icon: 'success',
                title: '¡Eliminada!',
                text: `${pelicula.titulo} ha sido eliminada.`,
                timer: 1500,
                showConfirmButton: false
            });
        }
    });
}

/* ==========================================================================
   VER DETALLES DE PELÍCULA
   ========================================================================== 
*/
function verDetalles(id) {
    const pelicula = peliculasGlobales.find(p => p.id === id);
    
    if (!pelicula) {
        return Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se encontró la película.'
        });
    }

    // Guardar en vistas recientemente
    guardarPeliculaReciente(id);

    // Generar estrellas visuales
    const rating = pelicula.calificacion;
    const fullStars = Math.floor(rating / 2);
    const halfStar = (rating % 2) >= 1;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let starsHTML = '';
    for (let i = 0; i < fullStars; i++) starsHTML += '<i class="bi bi-star-fill"></i>';
    if (halfStar) starsHTML += '<i class="bi bi-star-half"></i>';
    for (let i = 0; i < emptyStars; i++) starsHTML += '<i class="bi bi-star"></i>';

    // Determinar color del badge según calificación
    let ratingClass = 'rating-low';
    if (rating >= 8) ratingClass = 'rating-high';
    else if (rating >= 6) ratingClass = 'rating-medium';

    // Generar tags de género
    const generos = pelicula.genero.split(',').map(g => g.trim());
    const generosHTML = generos.map(g => `<span class="genre-tag">${g}</span>`).join('');

    Swal.fire({
        html: `
            <div class="movie-detail-container">
                <!-- Header con backdrop -->
                <div class="movie-detail-header" style="background-image: url('${pelicula.imagen}')">
                    <div class="header-overlay"></div>
                    <div class="header-content">
                        <div class="movie-detail-poster">
                            <img src="${pelicula.imagen}" alt="${pelicula.titulo}">
                            <div class="poster-glow"></div>
                        </div>
                        <div class="header-info">
                            <h2 class="movie-detail-title">${pelicula.titulo}</h2>
                            <div class="movie-detail-year-badge">
                                <i class="bi bi-calendar-event"></i> ${pelicula.año || 'N/A'}
                            </div>
                            <div class="movie-detail-rating ${ratingClass}">
                                <div class="stars-container">
                                    ${starsHTML}
                                </div>
                                <span class="rating-number">${rating}<span class="rating-max">/10</span></span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Contenido principal -->
                <div class="movie-detail-body">
                    <!-- Tags de género -->
                    <div class="genre-tags-container">
                        ${generosHTML}
                    </div>

                    <!-- Info grid -->
                    <div class="movie-info-grid">
                        <div class="info-card">
                            <i class="bi bi-camera-reels-fill"></i>
                            <div class="info-card-content">
                                <span class="info-label">Director</span>
                                <span class="info-value">${pelicula.director}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Sinopsis -->
                    <div class="movie-detail-synopsis">
                        <h4><i class="bi bi-journal-text"></i> Sinopsis</h4>
                        <p>${pelicula.descripcion}</p>
                    </div>
                </div>
            </div>
        `,
        width: '800px',
        showCloseButton: true,
        showConfirmButton: false,
        padding: 0,
        customClass: {
            popup: 'movie-detail-popup',
            closeButton: 'movie-detail-close'
        },
        showClass: {
            popup: 'animate__animated animate__fadeInUp animate__faster'
        },
        hideClass: {
            popup: 'animate__animated animate__fadeOutDown animate__faster'
        }
    });
}

/* ==========================================================================
   CARRUSEL DE PELÍCULAS VISTAS RECIENTEMENTE
   ========================================================================== 
*/

// Guardar película en vistas recientes
function guardarPeliculaReciente(id) {
    // Cargar lista existente
    let recientes = JSON.parse(localStorage.getItem('peliculasRecientes')) || [];
    
    // Eliminar si ya existe (para moverla al inicio)
    recientes = recientes.filter(pId => pId !== id);
    
    // Agregar al inicio
    recientes.unshift(id);
    
    // Limitar a 15 películas
    if (recientes.length > 15) {
        recientes = recientes.slice(0, 15);
    }
    
    // Guardar en localStorage
    localStorage.setItem('peliculasRecientes', JSON.stringify(recientes));
    
    // Actualizar variable global y renderizar
    peliculasRecientes = recientes;
    renderizarCarrusel();
}

// Cargar películas recientes desde localStorage
function cargarPeliculasRecientes() {
    peliculasRecientes = JSON.parse(localStorage.getItem('peliculasRecientes')) || [];
    renderizarCarrusel();
    inicializarCarruselEventos();
}

// Renderizar el carrusel
function renderizarCarrusel() {
    const section = document.getElementById('recentlyViewedSection');
    const carousel = document.getElementById('recentlyViewedCarousel');
    
    if (!carousel || !section) return;
    
    // Si no hay películas recientes, ocultar sección
    if (peliculasRecientes.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    // Mostrar sección
    section.style.display = 'block';
    
    // Obtener datos de las películas
    const peliculasData = peliculasRecientes
        .map(id => peliculasGlobales.find(p => p.id === id))
        .filter(p => p !== undefined);
    
    if (peliculasData.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    // Generar HTML
    carousel.innerHTML = peliculasData.map(p => `
        <div class="carousel-card" data-id="${p.id}">
            <div class="carousel-poster">
                <img src="${p.imagen}" alt="${p.titulo}">
                <div class="carousel-poster-overlay">
                    <span><i class="bi bi-eye"></i> Ver detalles</span>
                </div>
            </div>
            <div class="carousel-info">
                <p class="carousel-title">${p.titulo}</p>
                <span class="carousel-rating">
                    <i class="bi bi-star-fill"></i> ${p.calificacion}/10
                </span>
            </div>
        </div>
    `).join('');
    
    // Resetear posición
    carouselPosition = 0;
    actualizarCarruselPosicion();
    
    // Agregar eventos a las tarjetas
    carousel.querySelectorAll('.carousel-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = parseInt(card.dataset.id);
            verDetalles(id);
        });
    });
}

// Inicializar eventos del carrusel
function inicializarCarruselEventos() {
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => moverCarrusel(-1));
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => moverCarrusel(1));
    }
}

// Mover el carrusel
function moverCarrusel(direccion) {
    const carousel = document.getElementById('recentlyViewedCarousel');
    const wrapper = carousel.parentElement;
    
    if (!carousel || !wrapper) return;
    
    const cardWidth = 180; // Ancho de tarjeta + gap
    const visibleCards = Math.floor(wrapper.offsetWidth / cardWidth);
    const maxPosition = Math.max(0, peliculasRecientes.length - visibleCards);
    
    carouselPosition += direccion;
    carouselPosition = Math.max(0, Math.min(carouselPosition, maxPosition));
    
    actualizarCarruselPosicion();
}

// Actualizar posición visual del carrusel
function actualizarCarruselPosicion() {
    const carousel = document.getElementById('recentlyViewedCarousel');
    const wrapper = carousel?.parentElement;
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    
    if (!carousel || !wrapper) return;
    
    const cardWidth = 180;
    const visibleCards = Math.floor(wrapper.offsetWidth / cardWidth);
    const maxPosition = Math.max(0, peliculasRecientes.length - visibleCards);
    
    // Aplicar transformación
    carousel.style.transform = `translateX(-${carouselPosition * cardWidth}px)`;
    
    // Actualizar estado de botones
    if (prevBtn) prevBtn.disabled = carouselPosition <= 0;
    if (nextBtn) nextBtn.disabled = carouselPosition >= maxPosition;
}

/* ==========================================================================
   CAMBIO DE TEMA (MODO CLARO / OSCURO)
   ========================================================================== 
*/

// Cargar tema guardado al iniciar
function cargarTemaGuardado() {
    const temaGuardado = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Si hay tema guardado, usarlo. Si no, usar preferencia del sistema
    if (temaGuardado === 'light') {
        document.body.classList.add('light-mode');
        actualizarIconoTema(true);
    } else if (temaGuardado === 'dark') {
        document.body.classList.remove('light-mode');
        actualizarIconoTema(false);
    } else if (!prefersDark) {
        // Si el sistema prefiere modo claro y no hay tema guardado
        document.body.classList.add('light-mode');
        actualizarIconoTema(true);
    }
}

// Alternar entre modo claro y oscuro
function toggleTheme() {
    const isLight = document.body.classList.toggle('light-mode');
    
    // Guardar preferencia
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    
    // Actualizar icono
    actualizarIconoTema(isLight);
    
    // Animación del botón
    const btn = document.getElementById('themeToggle');
    if (btn) {
        btn.classList.add('theme-toggle-animate');
        setTimeout(() => btn.classList.remove('theme-toggle-animate'), 300);
    }
}

// Actualizar el icono del botón de tema
function actualizarIconoTema(isLight) {
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.className = isLight ? 'bi bi-moon-fill' : 'bi bi-sun-fill';
    }
}