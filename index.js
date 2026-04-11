const express = require('express');
const axios = require('axios');
const path = require('path'); // Librería nativa de Node
const db = require('./public/js/db');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser'); //Procesador de datos HTTP
const paypal = require('paypal-rest-sdk'); //SDK de PayPal para manejar los pagos
require('dotenv').config();
const app = express();
const PORT = process.env.PORT || 3000;

//Configurar PayPal con las credenciales de la cuenta
paypal.configure({
    mode: process.env.PAYPAL_MODE,
    client_id: process.env.PAYPAL_CLIENT_ID,
    client_secret: process.env.PAYPAL_CLIENT_SECRET
});

app.use(express.json()); //Para que entienda datos enviados como JSON
app.use(express.urlencoded({ extended: true })); //Para que entienda formularios
//Middleware para analizar el cuerpo de la solicitud de paypal
app.use(bodyParser.json());

const API_KEY = process.env.OPEN_WEATHER_KEY; //Api del clima

// Configura la carpeta "public" para servir HTML, CSS y JS del cliente
app.use(express.static(path.join(__dirname, 'public')));

//Ruta para el login (la primera en mostrarse)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'login.html'));
});

app.get('/registro', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'registro.html'));
});

//Ruta para el inicio
app.get('/inicio', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'inicio.html'));
});

//Ruta para la página de busqueda
app.get('/busqueda', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'busqueda.html'));
});

//Ruta para la página de productos
app.get('/productos', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'productos.html'));
});

//Ruta para la página de acerca de
app.get('/acerca', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'acerca.html'));
});

//Ruta de inicio de sesión
app.post('/login', async (req, res) => {
    const { correo, password } = req.body;

    try{
        const [resultado] = await db.query(
            'SELECT * FROM usuarios WHERE correo = ?', [correo]);
            if (resultado.length === 0){
                alert('Correo no registrado');
            }
            const usuario = resultado[0];

            const revision = await bcrypt.compare(password, usuario.pass);

            if(revision){
                res.json({
                    success: true,
                    mensaje: "Haz iniciado sesión correctamente", nombre: usuario.nombre 
                });
            } else {
                res.json({
                    success: false,
                    mensaje: "La contraseña es incorrecta"
                });
            }
    } catch(error){
        console.error(error);
        res.status(500).json({error: "Error al iniciar sesion"});
    }
});

//Ruta de registro
app.post('/registro', async (req, res) => {
    const { nombre, correo, password } = req.body;

    try{
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        const [resultado] = await db.query(
            'INSERT INTO usuarios (nombre, correo, pass) VALUES (?, ?, ?)',
            [nombre, correo, passwordHash]
        );

        res.json({
            success: true,
            mensaje: "Te haz registrado!", id: resultado.insertId 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error: "Error al registrar usuario"});
    }
});

//Ruta para obtener la información del clima
app.get('/clima', async (req, res) => {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
        return res.status(400).json({ mensaje: "Faltan las coordenadas" });
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`;
        const respuesta = await axios.get(url); //Respuesta api

        res.json({
            ciudad: respuesta.data.name,
            temp: Math.round(respuesta.data.main.temp),
            descripcion: respuesta.data.weather[0].description,
            icono: respuesta.data.weather[0].icon, //Imágen del clima
            clima: respuesta.data.weather[0].main //Tipo de clima para cambiar el fondo
        });
    } catch (error) {
        console.error("Error en OpenWeather:", error.message);
        res.status(500).json({ error: "Error al obtener el clima" });
    }
});

//Ruta para crear el pago
app.post('/pay', (req, res) => {
    const { name, sku, price } = req.body;
    const precioFinal = parseFloat(price).toFixed(2).toString();
    console.log(`Enviando a PayPal: Item: ${name}, SKU: ${sku}, Precio: ${price}`);

    const create_payment_json = {
        intent: 'sale',
        payer: {
        payment_method: 'paypal'
    },
    redirect_urls: {
      return_url: `https://ra-clima.onrender.com/success?total=${price}`, //IP del servidor:3000
      cancel_url: 'https://ra-clima.onrender.com/cancel' //IP del servidor:3000
    },
    transactions: [{
        item_list: {
        items: [{
            name: name,
            sku: sku,
            price: precioFinal,
            currency: 'USD',
            quantity: 1
            }]
        },
        amount: {
            currency: 'USD',
            total: precioFinal,
            details: {
                subtotal: price
            }
        },
        description: name
        }]
    };

    paypal.payment.create(create_payment_json, (error, payment) => {
        if (error) {
            // Esto va a "desglosar" el error oculto en la terminal
            console.error("DETALLE REAL:", JSON.stringify(error.response.details, null, 2));
            res.status(500).json({ error: 'Error al crear el pago' });
        } else {
            const approvalUrl = payment.links.find(link => link.rel === 'approval_url').href;
            res.json({ forwardUrl: approvalUrl });
        }
    });
});

//Ruta para manejar el éxito del pago
app.get('/success', (req, res) => {
    const { PayerID, paymentId, total } = req.query;

    const execute_payment_json = {
        payer_id: PayerID,
        transactions: [{
        amount: {
            currency: 'USD',
            total: total
        }
        }]
    };

    paypal.payment.execute(paymentId, execute_payment_json, (error, payment) => {
        if (error) {
            console.error(error);
            res.redirect('/pages/productos.html?pago=error');
        } else {
            res.redirect('/pages/productos.html?pago=exitoso');
        }
    });
});

// Ruta para manejar la cancelación del pago
app.get('/cancel', (req, res) => {
    res.send('Pago cancelado');
});


app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));
