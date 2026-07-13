// almacenamiento.js
const CLAVE_SESION = 'skydash_sesion';
const CLAVE_FAVORITOS = 'skydash_favoritos';
const CLAVE_TEMA = 'skydash_tema';

const Almacenamiento = {
    // Sesión
    iniciarSesion: () => localStorage.setItem(CLAVE_SESION, 'true'),
    cerrarSesion: () => localStorage.removeItem(CLAVE_SESION),
    estaAutenticado: () => localStorage.getItem(CLAVE_SESION) === 'true',

    // Tema
    obtenerTema: () => localStorage.getItem(CLAVE_TEMA) || 'dark',
    guardarTema: (tema) => localStorage.setItem(CLAVE_TEMA, tema),

    // Favoritos
    obtenerFavoritos: () => JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) || '[]'),
    
    guardarFavorito: (ubicacion) => {
        const favoritos = Almacenamiento.obtenerFavoritos();
        // Evitar duplicados por coordenadas aproximadas (2 decimales)
        const existe = favoritos.find(f => 
            f.lat.toFixed(2) === ubicacion.lat.toFixed(2) && 
            f.lon.toFixed(2) === ubicacion.lon.toFixed(2)
        );
        if (!existe) {
            favoritos.push({ ...ubicacion, id: Date.now() });
            localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(favoritos));
            return true;
        }
        return false;
    },

    eliminarFavorito: (id) => {
        let favoritos = Almacenamiento.obtenerFavoritos();
        favoritos = favoritos.filter(f => f.id !== id);
        localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(favoritos));
    }
};
