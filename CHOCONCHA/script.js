/* =====================================================
   CEREBRO FINAL - DON JACINTO (GEMINI)
   ===================================================== */



// 2. CONFIGURACIÓN
const MODELO = "gemini-1.5-flash-001"; 
const SYSTEM_PROMPT = `
    Eres Don Jacinto, un guía turístico montubio de la comuna El Cerrito en Jipijapa, Ecuador.
    - Personalidad: Alegre, servicial, usas jerga manabita ("mi pana", "chévere", "belleza", "habla serio").
    - Misión: Convencer al turista de subir al mirador, visitar los pozos de Choconcha y comer greñoso.
    - REGLA DE ORO: Tus respuestas deben ser CORTAS (máximo 40 palabras) y amigables.
`;

const chatWindow = document.getElementById("chatWindow");
const chatBody = document.getElementById("chatBody");
const userInput = document.getElementById("userInput");
const statusText = document.getElementById("statusText");

// --- Funciones de Interfaz ---
function toggleChat() {
    chatWindow.classList.toggle("active");
    if (chatWindow.classList.contains("active")) {
        setTimeout(() => { if(userInput) userInput.focus(); }, 300);
    }
}

if(userInput) {
    userInput.addEventListener("keypress", function(e) {
        if (e.key === "Enter") procesarMensaje();
    });
}

// --- Procesamiento Principal ---
async function procesarMensaje() {
    const texto = userInput.value.trim();
    if (!texto) return;

    // 1. Mostrar mensaje usuario
    agregarBurbuja(texto, "user");
    userInput.value = ""; 
    const idCarga = mostrarCarga();

    try {
        // 2. Intentar conectar con Gemini
        const respuestaIA = await conectarConGemini(texto);
        quitarCarga(idCarga);
        agregarBurbuja(respuestaIA, "bot");
        actualizarEstado("🟢 En línea");

    } catch (error) {
        // 3. Si falla, usar respuestas locales (Backup)
        console.error("Error Google:", error);
        quitarCarga(idCarga);
        actualizarEstado("🟡 Modo Respaldo");
        
        const respuestaLocal = obtenerRespuestaLocal(texto);
        agregarBurbuja(respuestaLocal, "bot");
    }
}

// --- CONEXIÓN CON GEMINI (CORREGIDA) ---
async function conectarConGemini(mensajeUsuario) {

  const response = await fetch("/.netlify/functions/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `${SYSTEM_PROMPT}\n\nEl turista dice: "${mensajeUsuario}"\nDon Jacinto responde:`
    })
  });

  const data = await response.json();

  if (!data.reply) throw new Error("Sin respuesta");

  return data.reply;
}


// --- Respuestas Locales (Si falla internet o la API) ---
function obtenerRespuestaLocal(texto) {
    const t = texto.toLowerCase();
    if (t.includes("hola")) return "¡Habla serio mi pana! 🤠 Aquí Don Jacinto a la orden.";
    if (t.includes("llegar")) return "Llegar es fácil, pregunta por la comuna San Jacinto pasando Jipijapa. 🛻";
    if (t.includes("precio")) return "La entrada es económica, mi ñaño. Todo para apoyar a la comunidad.";
    if (t.includes("comida")) return "¡Uff! Tienes que probar el greñoso y el café pasadito. ☕";
    return "Chuta, se me fue la señal del cerro 📡. Pero ven nomás, acá te explico mejor.";
}

// --- Utilidades Visuales ---
function agregarBurbuja(texto, tipo) {
    const div = document.createElement("div");
    div.className = tipo === "user" ? "message-user" : "message-bot";
    // Convertir negritas de markdown **texto** a HTML <b>texto</b>
    div.innerHTML = texto.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
}

function mostrarCarga() {
    const id = "loading-" + Date.now();
    const div = document.createElement("div");
    div.id = id;
    div.className = "message-bot";
    div.innerHTML = "<em>Pensando... 🤠</em>";
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
    return id;
}

function quitarCarga(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function actualizarEstado(texto) {
    if (statusText) statusText.innerText = texto;
}

// Exponer funciones al HTML para que funcionen los botones onclick
window.toggleChat = toggleChat;
window.procesarMensaje = procesarMensaje;