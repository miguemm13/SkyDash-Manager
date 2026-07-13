// app.js
const App = {
    ubicacionActual: null, // { lat, lon, nombre }
    datosClimaActuales: null,

    iniciar: () => {
        UI.iniciar();
        
        if (Almacenamiento.estaAutenticado()) {
            UI.mostrarDashboard();
            App.inicializarDashboard();
        } else {
            UI.mostrarLogin();
        }

        App.configurarEventos();
        App.registrarServiceWorker();
    },

    configurarEventos: () => {
        // Eventos de Login
        UI.elementos.formLogin.addEventListener('submit', App.manejarLogin);
        
        // Eventos del Dashboard
        UI.elementos.btnCerrarSesion.addEventListener('click', App.manejarCerrarSesion);
        UI.elementos.btnTema.addEventListener('click', UI.alternarTema);
        
        // Eventos de Búsqueda
        UI.elementos.formBusqueda.addEventListener('submit', App.manejarBusqueda);
        
        // Guardar Favorito
        UI.elementos.btnGuardarFavorito.addEventListener('click', App.guardarFavoritoActual);
    },

    manejarLogin: (e) => {
        e.preventDefault();
        const usuario = document.getElementById('usuario').value;
        const contrasena = document.getElementById('contrasena').value;

        UI.mostrarErrorLogin(false);
        UI.mostrarCargaLogin(true);

        // Simular retardo de red para mostrar spinner
        setTimeout(() => {
            if (usuario === 'miguelmoya' && contrasena === '123456') {
                Almacenamiento.iniciarSesion();
                UI.mostrarDashboard();
                App.inicializarDashboard();
                UI.elementos.formLogin.reset();
            } else {
                UI.mostrarErrorLogin(true);
            }
            UI.mostrarCargaLogin(false);
        }, 1500);
    },

    manejarCerrarSesion: () => {
        Almacenamiento.cerrarSesion();
        UI.mostrarLogin();
        App.ubicacionActual = null;
        App.datosClimaActuales = null;
        UI.elementos.btnGuardarFavorito.classList.add('oculto');
    },

    inicializarDashboard: () => {
        if (!Mapa.instancia) {
            Mapa.cbClick = App.manejarClickMapa;
            Mapa.inicializar('mapa');
        } else {
            Mapa.redimensionar();
        }
        App.actualizarListaFavoritos();
    },

    manejarClickMapa: async (lat, lon) => {
        UI.mostrarCargaMapa(true);
        const nombre = await Api.obtenerNombreUbicacion(lat, lon);
        UI.mostrarCargaMapa(false);
        
        App.procesarNuevaUbicacion(lat, lon, nombre);
    },

    manejarBusqueda: async (e) => {
        e.preventDefault();
        const texto = UI.elementos.inputBusqueda.value.trim();
        if (!texto) return;

        UI.mostrarCargaBusqueda(true);
        const ubicacion = await Api.buscarUbicacionPorTexto(texto);
        UI.mostrarCargaBusqueda(false);

        if (ubicacion) {
            App.procesarNuevaUbicacion(ubicacion.lat, ubicacion.lon, ubicacion.nombre);
            UI.elementos.inputBusqueda.value = ''; // Limpiar input
        } else {
            alert('No se encontró la ubicación. Intenta con un nombre de ciudad.');
        }
    },

    procesarNuevaUbicacion: async (lat, lon, nombre) => {
        App.ubicacionActual = { lat, lon, nombre };
        
        UI.mostrarCargaClima(true);
        const datosClima = await Api.obtenerClima(lat, lon);
        UI.mostrarCargaClima(false);

        if (datosClima) {
            App.datosClimaActuales = datosClima;
            UI.actualizarTarjetaClima(datosClima, App.ubicacionActual);
            UI.renderizarPronostico(datosClima);
            
            const infoClima = interpretarClima(datosClima.current_weather.weathercode);
            Mapa.actualizarMarcador(lat, lon, infoClima.emoji);
        } else {
            alert('No se pudieron obtener los datos meteorológicos.');
        }
    },

    guardarFavoritoActual: () => {
        if (App.ubicacionActual) {
            const guardado = Almacenamiento.guardarFavorito(App.ubicacionActual);
            if (guardado) {
                App.actualizarListaFavoritos();
                const btn = UI.elementos.btnGuardarFavorito;
                const origHtml = btn.innerHTML;
                btn.innerHTML = '¡Guardado!';
                setTimeout(() => { btn.innerHTML = origHtml; }, 2000);
            } else {
                alert('Esta ubicación ya está en tus favoritos.');
            }
        }
    },

    actualizarListaFavoritos: () => {
        UI.renderizarFavoritos(
            (fav) => {
                // Click en favorito
                App.procesarNuevaUbicacion(fav.lat, fav.lon, fav.nombre);
            },
            (id) => {
                // Eliminar favorito
                Almacenamiento.eliminarFavorito(id);
                App.actualizarListaFavoritos();
            }
        );
    },

    registrarServiceWorker: () => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log('Service Worker registrado:', reg.scope))
                .catch(err => console.error('Error registrando SW:', err));
        }
    }
};

// Iniciar aplicación
document.addEventListener('DOMContentLoaded', App.iniciar);
