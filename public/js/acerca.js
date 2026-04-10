//Poner coordenadas de qué va a mostrar el mapa con 13 de zoom (va del 1 al 20)
let map = L.map('mapa').setView([31.5991028, -106.4062635], 15);

//Agregamos los tiles (dibujos de calles, etc) con OpenStreetMap
//Se pone el link y variables z, x, y, que las cambia automáticamente según te mueves y haces zoom
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap',
}).addTo(map);

//Objetos sobre el mapa. Se usa Marker
//Crear el marcador
let marker = L.marker([31.5991028, -106.4062635]).addTo(map);