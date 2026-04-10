//Busca el formulario
const formulario = document.getElementById('registroForm');

//Evento submit activa este proceso
formulario.addEventListener('submit', async (e) => { 
    e.preventDefault(); 
    
    try {
        const respuesta = await fetch('/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre: document.getElementById('nombre').value,
                correo: document.getElementById('correo').value,
                password: document.getElementById('password').value
            })
        });

        const datos = await respuesta.json();
        alert(datos.mensaje || datos.error);
        
        if(datos.success) {
            window.location.href = "/"; //Regresa al login si funcionó
        }

    } catch (error) {
        console.error("Error:", error);
    }
});