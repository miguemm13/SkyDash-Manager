// ui.js
const UI = {
    // Referencias DOM
    elementos: {
        html: document.documentElement,
        btnTema: document.getElementById('btn-tema'),
        iconoTema: document.getElementById('icono-tema'),
        vistaLogin: document.getElementById('vista-login'),
        vistaDashboard: document.getElementById('vista-dashboard'),
        formLogin: document.getElementById('formulario-login'),
        btnCerrarSesion: document.getElementById('btn-cerrar-sesion'),
        btnGuardarFavorito: document.getElementById('btn-guardar-favorito'),
        listaFavoritos: document.getElementById('lista-favoritos'),
        formBusqueda: document.getElementById('formulario-busqueda'),
        inputBusqueda: document.getElementById('input-busqueda'),
        spinnerBusqueda: document.getElementById('indicador-busqueda'),
        spinnerClima: document.getElementById('estado-carga-clima'),
        // Elementos Clima Actual
        nombreUbicacion: document.getElementById('nombre-ubicacion'),
        coordenadasUbicacion: document.getElementById('coordenadas-ubicacion'),
        iconoClimaGrande: document.getElementById('icono-clima-grande'),
        temperaturaActual: document.getElementById('temperatura-actual'),
        descripcionClima: document.getElementById('descripcion-clima'),
        humedadActual: document.getElementById('humedad-actual'),
        vientoActual: document.getElementById('viento-actual'),
        contenedorPronostico: document.getElementById('contenedor-pronostico')
    },

    iniciar: () => {
        const tema = Almacenamiento.obtenerTema();
        UI.aplicarTema(tema);
    },

    aplicarTema: (tema) => {
        if (tema === 'dark') {
            UI.elementos.html.classList.add('dark');
            UI.elementos.iconoTema.textContent = '☀️';
        } else {
            UI.elementos.html.classList.remove('dark');
            UI.elementos.iconoTema.textContent = '🌙';
        }
    },

    alternarTema: () => {
        const esOscuro = UI.elementos.html.classList.contains('dark');
        const nuevoTema = esOscuro ? 'light' : 'dark';
        UI.aplicarTema(nuevoTema);
        Almacenamiento.guardarTema(nuevoTema);
    },

    mostrarLogin: () => {
        UI.elementos.vistaLogin.classList.remove('oculto');
        UI.elementos.vistaDashboard.classList.add('oculto');
    },

    mostrarDashboard: () => {
        UI.elementos.vistaLogin.classList.add('oculto');
        UI.elementos.vistaDashboard.classList.remove('oculto');
    },

    mostrarCargaLogin: (cargando) => {
        const btn = document.getElementById('btn-login');
        const spinner = document.getElementById('spinner-login');
        const texto = document.getElementById('texto-btn-login');
        if (cargando) {
            spinner.classList.remove('oculto');
            btn.disabled = true;
            btn.classList.add('opacity-75', 'cursor-not-allowed');
            texto.textContent = 'Validando...';
        } else {
            spinner.classList.add('oculto');
            btn.disabled = false;
            btn.classList.remove('opacity-75', 'cursor-not-allowed');
            texto.textContent = 'Acceder al Sistema';
        }
    },

    mostrarErrorLogin: (mostrar) => {
        const msg = document.getElementById('mensaje-error-login');
        if (mostrar) msg.classList.remove('oculto');
        else msg.classList.add('oculto');
    },

    mostrarCargaClima: (cargando) => {
        if (cargando) UI.elementos.spinnerClima.classList.remove('oculto');
        else UI.elementos.spinnerClima.classList.add('oculto');
    },

    mostrarCargaBusqueda: (cargando) => {
        if (cargando) UI.elementos.spinnerBusqueda.classList.remove('oculto');
        else UI.elementos.spinnerBusqueda.classList.add('oculto');
    },

    mostrarCargaMapa: (cargando) => {
        const overlay = document.getElementById('estado-carga-mapa');
        if (cargando) overlay.classList.remove('oculto');
        else overlay.classList.add('oculto');
    },

    actualizarTarjetaClima: (datosClima, ubicacion) => {
        const { current_weather, current } = datosClima;
        const infoClima = interpretarClima(current_weather.weathercode);

        UI.elementos.nombreUbicacion.textContent = ubicacion.nombre;
        UI.elementos.coordenadasUbicacion.textContent = `${ubicacion.lat.toFixed(4)}, ${ubicacion.lon.toFixed(4)}`;
        UI.elementos.temperaturaActual.textContent = Math.round(current_weather.temperature);
        UI.elementos.iconoClimaGrande.textContent = infoClima.emoji;
        UI.elementos.descripcionClima.textContent = infoClima.texto;
        
        UI.elementos.vientoActual.textContent = `${current_weather.windspeed} km/h`;
        if (current && current.relative_humidity_2m !== undefined) {
            UI.elementos.humedadActual.textContent = `${current.relative_humidity_2m}%`;
        } else {
            UI.elementos.humedadActual.textContent = '--%';
        }

        UI.elementos.btnGuardarFavorito.classList.remove('oculto');
    },

    renderizarPronostico: (datosClima) => {
        const { daily } = datosClima;
        const contenedor = UI.elementos.contenedorPronostico;
        contenedor.innerHTML = '';

        if (!daily || !daily.time) return;

        const dias = daily.time.slice(0, 7);

        dias.forEach((fechaStr, index) => {
            const fecha = new Date(fechaStr + 'T12:00:00');
            const diaNombre = new Intl.DateTimeFormat('es-ES', { weekday: 'short' }).format(fecha);
            const maxTemp = Math.round(daily.temperature_2m_max[index]);
            const minTemp = Math.round(daily.temperature_2m_min[index]);
            const infoClima = interpretarClima(daily.weathercode[index]);

            const tarjeta = document.createElement('div');
            tarjeta.className = 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col items-center justify-between min-w-[100px] shadow-sm transform transition-transform hover:scale-105';
            tarjeta.innerHTML = `
                <p class="text-sm font-bold capitalize text-slate-600 dark:text-slate-400 mb-2">${diaNombre}</p>
                <div class="text-4xl mb-2 drop-shadow-sm">${infoClima.emoji}</div>
                <div class="text-base font-bold text-slate-800 dark:text-white">${maxTemp}°</div>
                <div class="text-xs text-slate-500 font-medium">${minTemp}°</div>
            `;
            contenedor.appendChild(tarjeta);
        });
    },

    renderizarFavoritos: (cbClick, cbEliminar) => {
        const favoritos = Almacenamiento.obtenerFavoritos();
        const lista = UI.elementos.listaFavoritos;
        lista.innerHTML = '';

        if (favoritos.length === 0) {
            lista.innerHTML = '<li class="text-sm text-slate-500 dark:text-slate-400 italic text-center py-6 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">No hay ubicaciones guardadas.</li>';
            return;
        }

        favoritos.forEach(fav => {
            const li = document.createElement('li');
            li.className = 'bg-slate-50 dark:bg-slate-900/50 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl flex justify-between items-center cursor-pointer transition-colors group';
            
            const divText = document.createElement('div');
            divText.className = 'flex-1 overflow-hidden';
            divText.innerHTML = `
                <p class="font-bold text-sm text-slate-800 dark:text-white truncate">${fav.nombre}</p>
                <p class="text-[10px] text-slate-500 font-mono mt-0.5">${fav.lat.toFixed(2)}, ${fav.lon.toFixed(2)}</p>
            `;
            
            const btnDelete = document.createElement('button');
            btnDelete.className = 'text-slate-400 hover:text-rose-500 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700';
            btnDelete.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>';
            btnDelete.title = "Eliminar de favoritos";
            
            divText.onclick = () => cbClick(fav);
            btnDelete.onclick = (e) => {
                e.stopPropagation();
                cbEliminar(fav.id);
            };

            li.appendChild(divText);
            li.appendChild(btnDelete);
            lista.appendChild(li);
        });
    }
};
