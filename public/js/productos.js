window.onload = function() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get('pago') === 'exitoso') {
        alert("¡Gracias por tu compra! El pago se procesó correctamente.");
    }
    
    if (urlParams.get('pago') === 'error') {
        alert("Hubo un problema con tu pago. Por favor, intenta de nuevo.");
    }
};

async function Comprar(name, sku, price){
    const res = await fetch ('/pay' , {
        method: 'POST',
        headers: {'Content-type':'application/json'},
        body: JSON.stringify({
            name: name,
            sku: sku,
            price: price
        })
    });

    const data = await res.json();
    if (data.forwardUrl) {
        window.location.href = data.forwardUrl;
    }
}