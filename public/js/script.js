console.log("El script del navegador cargó correctamente");

function obtenerUbicacionYClima() {
    if (navigator.geolocation) {
        // Esto abre la ventanita de permiso en el navegador
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            console.log(`Ubicación obtenida: Lat ${lat}, Lon ${lon}`);

            try {
                //Llamamos al servidor(index.js)
                const respuesta = await fetch(`/clima?lat=${lat}&lon=${lon}`);
                const datos = await respuesta.json();

                console.log("Datos recibidos del servidor:", datos);
                //Llama a la función de cambiar el fondo mandando como parametro el clima dado por la api
                cambiarFondo(datos.clima);

                //Resultado en el HTML
                const contenedor = document.getElementById('clima-info') || document.body;
                contenedor.innerHTML = `
                    <div class="datos-clima">
                        <h2>Clima en ${datos.ciudad}</h2>
                        <p>Temperatura: ${datos.temp}°C</p>
                        <p>Condición: ${datos.descripcion}</p>
                    </div>
                    <div class="logo">
                        <img src="http://openweathermap.org/img/wn/${datos.icono}@4x.png" alt="icono clima" width="300px" height="300px">
                    </div>
                `;
            } catch (error) {
                console.error("Error al obtener datos del servidor:", error);
            }
        }, (error) => {
            console.error("Error de geolocalización o permiso denegado:", error);
        });
    } else {
        alert("Tu navegador no soporta geolocalización.");
    }
}

function cambiarFondo(clima){
    const cuerpo = document.body;
    let imagen = "";

    switch(clima){
        case 'Clear':
            imagen = "/img/clear.jpg";
            break;

        case 'Clouds':
            imagen = "/img/fondo1.jpg";
            break;

        case 'Rain':
        case 'Drizzle':
            imagen = "/img/lluvia.jpg";
            break;

        case 'Atmosphere':
            imagen = "/img/polvo.avif";
            break;

        default:
            imagen = "/img/fondo.avif";
    }

    cuerpo.style.backgroundImage = `url('${imagen}')`;
    cuerpo.style.backgroundSize = "cover";
    cuerpo.style.backgroundPosition = "center";
}

//Ejecutamos la función al cargar la página
obtenerUbicacionYClima();