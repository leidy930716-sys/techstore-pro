import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { cartContext } from "../context/cartContext";

// Qué se muestra para cada estado de pago
const MENSAJES = {
    PENDING: { titulo : "Confirmando pago", texto: "estamos esperando la respuesta de Wompi. No cierres la pagina." },
    APPROVED: { titulo : "Pago aprobado", texto: "Tu compra quedó registrada y tu carrito esta vacío." },
    REJECTED: { titulo : "Pago rechazado", texto: "El  banco no aprobó el pago. Tu carrito sigue como estaba: puedes intentar con otro medio de pago." },
    ERROR: { titulo : "El pago no se pudo completar", texto: "Hubo un error al proceso. Tu carrito sigue como estaba." },
    VOIDED: { titulo : "El pago anulado", texto: "La transacción se anuló. Tu carrito sigue como estaba." },
    TIMEOUT: { titulo : "Todavia no tenemos respuesta", texto: "No pudimos confirmar el pago en un minuto. Si cerraste la ventana, tu carrito sigue como estaba. " },
};

function PagoResultado() {
    const referencia = useParams();
    const { vaciarCarrito } = useContext(cartContext);
    const [estado, setEstado] = useState("PENDING");

    // pregunta al servidor cada 3 segundos, hasta 20 veces (un minuto)
    useEffect(() => {
        let intentos = 0;
        const intervalo = setInterval(async () => {
            intentos++;
            if (intentos > 20) {
                clearInterval(intervalo);
                setEstado("TIMEOUT");
                return;
            }
            try {
                const respuesta = await fetch("http://localhost:3000/api/pagos/estado" + referencia, {
                    headers: { Authorization: "Bearer " + localStorage.getItem("token") },
                });
                const datos = await respuesta.json();
                if (datos.status && datos.status !== "PENDING") {
                    clearInterval(intervalo);
                }
            } catch (error) {
                console.error("Error al consultar el pago:", error);
            }
        }, 3000);

        // Limpieza: si la persona se va de la pagina el reloj se detiene
        return () => clearInterval(intervalo);
    }, [referencia]);

    // cuando el pago se aprueba el carrito se vacia
    useEffect(() => {
        if (estado === "APPROVED") vaciarCarrito();
        }, [estado]);

        const mensaje = MENSAJES[estado] || MENSAJES.ERROR;

        return (
            section className="max-w-md mx-auto text-center flex flex-col items-center gap-5 py-16">
            <p className="font-mono text-xs uppercase tracking-widest text-gray-400">{estado}</p>
    }