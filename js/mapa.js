// mapa.js
const Mapa = {
    instancia: null,
    marcador: null,
    cbClick: null,

    inicializar: (idContenedor, lat = 40.4167, lon = -3.7032) => {
        // Inicializar el mapa
        Mapa.instancia = L.map(idContenedor, {
            zoomControl: false // Opcional: ocultar controles por defecto para un look más limpio
        }).setView([lat, lon], 5);

        // Añadir control de zoom en otra posición
        L.control.zoom({ position: 'bottomright' }).addTo(Mapa.instancia);

        // Capa de OpenStreetMap (estándar, clara)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '© OpenStreetMap contributors © CARTO'
        }).addTo(Mapa.instancia);

        // Evento de clic
        Mapa.instancia.on('click', (e) => {
            if (Mapa.cbClick) {
                Mapa.cbClick(e.latlng.lat, e.latlng.lng);
            }
        });
        
        // Invalidar tamaño al cargar (fix para cuando el contenedor estaba oculto)
        setTimeout(() => {
            Mapa.instancia.invalidateSize();
        }, 300);
    },

    actualizarMarcador: (lat, lon, emoji) => {
        if (!Mapa.instancia) return;

        // Centrar mapa
        Mapa.instancia.flyTo([lat, lon], 10, {
            animate: true,
            duration: 1.5
        });

        // Remover marcador anterior
        if (Mapa.marcador) {
            Mapa.instancia.removeLayer(Mapa.marcador);
        }

        // Crear nuevo marcador dinámico
        const iconoHTML = `<div class="icono-clima-marcador">${emoji}</div>`;
        const iconoPersonalizado = L.divIcon({
            html: iconoHTML,
            className: 'marcador-personalizado',
            iconSize: [36, 36],
            iconAnchor: [18, 18]
        });

        Mapa.marcador = L.marker([lat, lon], { icon: iconoPersonalizado }).addTo(Mapa.instancia);
    },
    
    redimensionar: () => {
        if (Mapa.instancia) {
            setTimeout(() => {
                Mapa.instancia.invalidateSize();
            }, 300);
        }
    }
};
