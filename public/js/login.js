const formulario = document.getElementById('formulario');

formulario.addEventListener('submit', async (e) => { 
    e.preventDefault(); 
    
    try {
        const respuesta = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                correo: document.getElementById('correo').value,
                password: document.getElementById('password').value
            })
        });

        const datos = await respuesta.json();
        alert(datos.mensaje || datos.error);
        
        if(datos.success) {
            window.location.href = "/inicio"; //Lleva al inicio si funcionó
        }

    } catch (error) {
        console.error("Error:", error);
    }
});