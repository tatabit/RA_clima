/*
navigator.geolocation.getCurrentPosition(
    function (position) {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        //Crear mapa centrado en la ubicación
        const map = L.map('mapa').setView([lat, lon], 17); //Zoom más alto

        // Cargar tiles de OpenStreetMap
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19,
        }).addTo(map);

        //Agregar marcador
        L.marker([lat, lon])
        .addTo(map)
        .bindPopup(`Tu ubicación`)
        .openPopup();
    },
    function (error) {
        alert('No se pudo obtener tu ubicación: ' + error.message);
    },
    {
        enableHighAccuracy: true, //Pide mayor precisión
        timeout: 10000,
        maximumAge: 0
    }
);
*/

let mapa;
let servicio;

// 1. Iniciamos obteniendo la ubicación del usuario
navigator.geolocation.getCurrentPosition(
    function (position) {
        initMap(position);
    },
    function (error) {
        alert('No se pudo obtener tu ubicación: ' + error.message);
        // Opcional: Centrar en Juárez si falla la geolocalización
        const coordsJuarez = { coords: { latitude: 31.7333, longitude: -106.4833 } };
        initMap(coordsJuarez);
    },
    { enableHighAccuracy: true, timeout: 10000 }
);

function initMap(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude; // Corregido: era longitude
    
    const centro = { lat: lat, lng: lng };

    // 2. Crear el mapa de Google (Ya no usamos L.map de Leaflet)
    mapa = new google.maps.Map(document.getElementById("mapa"), {
        center: centro,
        zoom: 15, //Un poco más cerca para ver bien la zona
    });

    // Marcador de "Tu ubicación"
    new google.maps.Marker({
        position: centro,
        map: mapa,
        title: "Tu ubicación",
        //icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' Punto azul
    });

    // 3. Configurar la búsqueda de Places
    const solicitud = {
        location: centro,
        radius: '3000', //3km a la redonda
        type: ['restaurant'],
        type:['park'],
    };

    servicio = new google.maps.places.PlacesService(mapa);
    
    servicio.nearbySearch(solicitud, (resultados, estatus) => {
        if (estatus === google.maps.places.Status.OK) { //Corregido el nombre del Status
            for (let i = 0; i < resultados.length; i++) {
                crearMarcador(resultados[i]);
            }
        }
    });
}

function crearMarcador(lugar) {
    new google.maps.Marker({
        map: mapa,
        position: lugar.geometry.location,
        title: lugar.name
    });
}