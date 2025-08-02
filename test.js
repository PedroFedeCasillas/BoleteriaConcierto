const http = require("http");

const BASE_URL = "http://localhost:3001";

// Función helper para realizar peticiones HTTP
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (error) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on("error", reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test suite
async function runTests() {
  console.log("🧪 Iniciando tests de la API...\n");

  try {
    // Test 1: Health check
    console.log("1️⃣ Test Health Check");
    const healthResponse = await makeRequest({
      hostname: "localhost",
      port: 3001,
      path: "/health",
      method: "GET",
    });
    console.log("✅ Status:", healthResponse.status);
    console.log("📄 Response:", healthResponse.data.message);
    console.log("");

    // Test 2: Obtener información del concierto
    console.log("2️⃣ Test Obtener Concierto");
    const conciertoResponse = await makeRequest({
      hostname: "localhost",
      port: 3001,
      path: "/concierto",
      method: "GET",
    });
    console.log("✅ Status:", conciertoResponse.status);
    console.log("🎵 Concierto:", conciertoResponse.data.data.concierto.nombre);
    console.log(
      "📊 Stock disponible:",
      conciertoResponse.data.data.concierto.stock
    );
    console.log("");

    // Test 3: Crear reserva válida
    console.log("3️⃣ Test Crear Reserva");
    const reservaData = {
      nombre: "Juan Pérez",
      email: "juan@example.com",
      cantidadBoletos: 2,
    };

    const reservaResponse = await makeRequest(
      {
        hostname: "localhost",
        port: 3001,
        path: "/reservar",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      reservaData
    );

    console.log("✅ Status:", reservaResponse.status);
    console.log("🎫 Reserva ID:", reservaResponse.data.data?.reserva?.id);
    console.log(
      "💰 Precio total:",
      reservaResponse.data.data?.reserva?.precioTotal
    );

    const reservaId = reservaResponse.data.data?.reserva?.id;
    console.log("");

    // Test 4: Obtener estado de reserva
    if (reservaId) {
      console.log("4️⃣ Test Estado de Reserva");
      const estadoResponse = await makeRequest({
        hostname: "localhost",
        port: 3001,
        path: `/reserva/${reservaId}`,
        method: "GET",
      });
      console.log("✅ Status:", estadoResponse.status);
      console.log("🔍 Estado:", estadoResponse.data.data?.reserva?.estado);
      console.log(
        "⏰ Tiempo restante:",
        estadoResponse.data.data?.tiempoRestante
      );
      console.log("");
    }

    // Test 5: Obtener todas las reservas
    console.log("5️⃣ Test Obtener Reservas");
    const reservasResponse = await makeRequest({
      hostname: "localhost",
      port: 3001,
      path: "/reservas",
      method: "GET",
    });
    console.log("✅ Status:", reservasResponse.status);
    console.log(
      "📋 Reservas confirmadas:",
      reservasResponse.data.data?.estadisticas?.totalConfirmadas
    );
    console.log(
      "⏳ Reservas pendientes:",
      reservasResponse.data.data?.estadisticas?.totalPendientes
    );
    console.log(
      "💵 Ingresos totales:",
      reservasResponse.data.data?.estadisticas?.ingresosTotales
    );
    console.log("");

    // Test 6: Confirmar reserva
    if (reservaId) {
      console.log("6️⃣ Test Confirmar Reserva");
      const confirmarResponse = await makeRequest(
        {
          hostname: "localhost",
          port: 3001,
          path: "/confirmar",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        },
        { reservaId }
      );

      console.log("✅ Status:", confirmarResponse.status);
      console.log("🎉 Mensaje:", confirmarResponse.data.message);
      console.log("");
    }

    // Test 7: Crear reserva con stock insuficiente
    console.log("7️⃣ Test Stock Insuficiente");
    const reservaGrandeData = {
      nombre: "María González",
      email: "maria@example.com",
      cantidadBoletos: 150,
    };

    const reservaGrandeResponse = await makeRequest(
      {
        hostname: "localhost",
        port: 3001,
        path: "/reservar",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      reservaGrandeData
    );

    console.log("✅ Status:", reservaGrandeResponse.status);
    console.log("❌ Mensaje:", reservaGrandeResponse.data.message);
    console.log("");

    // Test 8: Datos inválidos
    console.log("8️⃣ Test Datos Inválidos");
    const datosInvalidosResponse = await makeRequest(
      {
        hostname: "localhost",
        port: 3001,
        path: "/reservar",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      { nombre: "Test", email: "invalid-email" }
    );

    console.log("✅ Status:", datosInvalidosResponse.status);
    console.log("❌ Mensaje:", datosInvalidosResponse.data.message);
    console.log("");

    console.log("🎉 Tests completados exitosamente!");
  } catch (error) {
    console.error("💥 Error ejecutando tests:", error.message);
  }
}

// Ejecutar tests si el servidor está ejecutándose
setTimeout(() => {
  runTests().catch(console.error);
}, 2000); // Esperar 2 segundos para que el servidor se inicie
