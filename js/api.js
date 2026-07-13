// api.js
const Api = {
    // Open-Meteo API (Clima)
    obtenerClima: async (lat, lon) => {
        try {
            // current_weather, daily y hourly (para humedad relativa si es posible, aunque con current no viene, agregamos current=relative_humidity_2m)
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&current=relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
            const respuesta = await fetch(url);
            if (!respuesta.ok) throw new Error('Error al obtener clima');
            return await respuesta.json();
        } catch (error) {
            console.error('API Clima Error:', error);
            return null;
        }
    },

    // OpenStreetMap Nominatim (Geocodificación inversa - Click mapa)
    obtenerNombreUbicacion: async (lat, lon) => {
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`;
            const respuesta = await fetch(url, {
                headers: { 'Accept-Language': 'es' }
            });
            if (!respuesta.ok) throw new Error('Error geocodificación inversa');
            const datos = await respuesta.json();
            return datos.name || datos.address?.city || datos.address?.town || datos.address?.village || 'Ubicación Desconocida';
        } catch (error) {
            console.error('API Reverse Geo Error:', error);
            return 'Ubicación Desconocida';
        }
    },

    // OpenStreetMap Nominatim (Búsqueda por texto)
    buscarUbicacionPorTexto: async (texto) => {
        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(texto)}&limit=1`;
            const respuesta = await fetch(url, {
                headers: { 'Accept-Language': 'es' }
            });
            if (!respuesta.ok) throw new Error('Error al buscar ubicación');
            const datos = await respuesta.json();
            if (datos.length > 0) {
                return {
                    lat: parseFloat(datos[0].lat),
                    lon: parseFloat(datos[0].lon),
                    nombre: datos[0].name || datos[0].display_name.split(',')[0]
                };
            }
            return null;
        } catch (error) {
            console.error('API Buscar Geo Error:', error);
            return null;
        }
    }
};

// Utilidad para convertir códigos de clima a Emojis y Textos (WMO)
const interpretarClima = (codigo) => {
    const mapa = {
        0: { emoji: '☀️', texto: 'Despejado' },
        1: { emoji: '🌤️', texto: 'Mayormente Despejado' },
        2: { emoji: '⛅', texto: 'Parcialmente Nublado' },
        3: { emoji: '☁️', texto: 'Nublado' },
        45: { emoji: '🌫️', texto: 'Niebla' },
        48: { emoji: '🌫️', texto: 'Niebla Escarcha' },
        51: { emoji: '🌧️', texto: 'Llovizna Ligera' },
        53: { emoji: '🌧️', texto: 'Llovizna Moderada' },
        55: { emoji: '🌧️', texto: 'Llovizna Densa' },
        61: { emoji: '🌧️', texto: 'Lluvia Ligera' },
        63: { emoji: '🌧️', texto: 'Lluvia Moderada' },
        65: { emoji: '🌧️', texto: 'Lluvia Fuerte' },
        71: { emoji: '🌨️', texto: 'Nieve Ligera' },
        73: { emoji: '🌨️', texto: 'Nieve Moderada' },
        75: { emoji: '🌨️', texto: 'Nieve Fuerte' },
        80: { emoji: '🌦️', texto: 'Chubascos Ligeros' },
        81: { emoji: '🌦️', texto: 'Chubascos Moderados' },
        82: { emoji: '⛈️', texto: 'Chubascos Fuertes' },
        95: { emoji: '⛈️', texto: 'Tormenta Eléctrica' },
        96: { emoji: '⛈️', texto: 'Tormenta Fuerte' },
        99: { emoji: '⛈️', texto: 'Tormenta Severa' },
    };
    return mapa[codigo] || { emoji: '❓', texto: 'Desconocido' };
};
