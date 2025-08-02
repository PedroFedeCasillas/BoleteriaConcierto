# 🎵 API de Reserva de Boletos para Concierto

Una API completa desarrollada con Express.js y PostgreSQL para gestionar reservas de boletos de concierto con sistema de reservas pendientes y límite de tiempo.

## 🚀 Características Principales

- **Gestión de Stock en Tiempo Real**: Verificación y actualización automática del inventario
- **Reservas Pendientes**: Sistema de reservas con límite de 15 minutos para confirmación
- **Limpieza Automática**: Eliminación automática de reservas expiradas cada minuto
- **Validación Robusta**: Validación completa de datos de entrada
- **Logging Detallado**: Sistema completo de logging para debugging
- **API RESTful**: Endpoints bien estructurados y documentados
- **Base de Datos PostgreSQL**: Almacenamiento robusto con Sequelize ORM
- **Transacciones**: Operaciones atómicas para garantizar consistencia de datos
- **Migraciones**: Sistema de versionado de base de datos

## 📋 Endpoints Disponibles

### Información del Concierto
- `GET /concierto` - Obtiene información completa del concierto y estadísticas

### Gestión de Reservas
- `POST /reservar` - Crea una nueva reserva pendiente
- `POST /cancelar` - Cancela una reserva pendiente
- `POST /confirmar` - Confirma una reserva pendiente
- `GET /reservas` - Obtiene todas las reservas con estadísticas
- `GET /reserva/:id` - Obtiene el estado de una reserva específica

### Utilidades
- `GET /health` - Health check de la API
- `GET /` - Documentación de endpoints

## 🛠️ Instalación y Uso

### Prerrequisitos
- Node.js (v16 o superior)
- PostgreSQL (v12 o superior)

### Configuración de Base de Datos
1. **Crear base de datos PostgreSQL**:
   ```sql
   CREATE DATABASE concert_booking;
   ```

2. **Configurar variables de entorno**:
   Copia el archivo `.env` y ajusta las credenciales de tu base de datos:
   ```bash
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=concert_booking
   DB_USER=tu_usuario
   DB_PASSWORD=tu_password
   ```

### Instalación
1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Ejecutar migraciones** (opcional, se ejecutan automáticamente):
   ```bash
   npm run db:migrate
   ```

3. **Iniciar el servidor**:
   ```bash
   npm start
   ```

4. **Modo desarrollo** (con auto-reload):
   ```bash
   npm run dev
   ```

5. **Ejecutar tests**:
   ```bash
   npm test
   ```

El servidor se ejecutará en `http://localhost:3000`

## 📊 Estructura de Datos

### Reserva
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "cantidadBoletos": 2,
  "precioPorBoleto": 75,
  "precioTotal": 150,
  "fechaReserva": "2024-01-15T10:30:00.000Z",
  "fechaConfirmacion": null,
  "estado": "pendiente|confirmada",
  "conciertoId": 1,
  "concierto": {
    "id": 1,
    "nombre": "Concierto de Rock Sinfónico",
    "fecha": "2024-03-15",
    "lugar": "Movistar Arena"
  }
}
```

### Concierto
```json
{
  "id": 1,
  "nombre": "Concierto de Rock Sinfónico",
  "fecha": "2024-03-15",
  "lugar": "Movistar Arena",
  "stock": 100,
  "stockOriginal": 100,
  "precioPorBoleto": 75.00,
  "activo": true
}
```

## 🔄 Flujo de Reserva

1. **Crear Reserva**: Cliente envía datos para crear reserva pendiente
2. **Verificación**: Sistema verifica stock disponible
3. **Reserva Temporal**: Se crea reserva pendiente por 15 minutos
4. **Confirmación**: Cliente debe confirmar antes del límite de tiempo
5. **Limpieza**: Sistema limpia automáticamente reservas expiradas

## 🧪 Ejemplos de Uso

### Crear una Reserva
```bash
curl -X POST http://localhost:3000/reservar \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "cantidadBoletos": 2
  }'
```

### Confirmar Reserva
```bash
curl -X POST http://localhost:3000/confirmar \
  -H "Content-Type: application/json" \
  -d '{
    "reservaId": "uuid-de-la-reserva"
  }'
```

### Obtener Estado de Reserva
```bash
curl http://localhost:3000/reserva/uuid-de-la-reserva
```

## ⚙️ Configuración

### Variables de Entorno
- `PORT`: Puerto del servidor (default: 3000)
- `DB_HOST`: Host de PostgreSQL (default: localhost)
- `DB_PORT`: Puerto de PostgreSQL (default: 5432)
- `DB_NAME`: Nombre de la base de datos
- `DB_USER`: Usuario de PostgreSQL
- `DB_PASSWORD`: Contraseña de PostgreSQL
- `RESERVATION_TIMEOUT_MINUTES`: Tiempo límite para reservas (default: 15)
- `CLEANUP_INTERVAL_MINUTES`: Intervalo de limpieza automática (default: 1)

### Estructura de Base de Datos
- **Tabla `conciertos`**: Información de conciertos disponibles
- **Tabla `reservas`**: Todas las reservas (pendientes, confirmadas, canceladas)
- **Índices optimizados**: Para consultas eficientes por estado, fecha, etc.

## 🔒 Validaciones

- **Email**: Formato válido requerido
- **Cantidad de Boletos**: Entre 1 y 10 boletos por reserva
- **Stock**: Verificación automática de disponibilidad
- **Tiempo**: Límite de 15 minutos para confirmación

## 📈 Monitoreo

La API incluye:
- Logging detallado de todas las operaciones
- Logging de consultas SQL (en desarrollo)
- Health check endpoint
- Estadísticas en tiempo real
- Métricas de rendimiento
- Transacciones para operaciones críticas

## 🛡️ Seguridad

- Helmet.js para headers de seguridad
- CORS habilitado
- Validación de entrada robusta
- Límite de tamaño de payload
- Manejo seguro de errores
- Transacciones de base de datos para consistencia
- Validaciones a nivel de modelo con Sequelize

## 🎯 Testing

El proyecto incluye un suite de tests automatizado que verifica:
- Health check del servidor
- Obtención de información del concierto
- Creación de reservas válidas
- Manejo de stock insuficiente
- Validación de datos inválidos
- Confirmación de reservas
- Estado de reservas

Ejecutar con: `npm test`

## 📝 Notas Técnicas

- **Concurrencia**: Transacciones de base de datos para operaciones atómicas
- **Persistencia**: PostgreSQL con Sequelize ORM
- **Escalabilidad**: Diseño modular para fácil extensión
- **Mantenimiento**: Código bien documentado y estructurado
- **Migraciones**: Sistema de versionado de esquema de base de datos
- **Pool de Conexiones**: Gestión eficiente de conexiones a PostgreSQL

## 🤝 Contribución

El código está estructurado de forma modular para facilitar el mantenimiento y extensión:

- `models/`: Modelos de Sequelize y definiciones de base de datos
- `controllers/`: Lógica de negocio y manejo de requests
- `routes/`: Definición de endpoints y routing
- `middleware/`: Validación y middleware personalizado
- `utils/`: Funciones helper y utilidades
- `migrations/`: Scripts de migración de base de datos
- `seeders/`: Datos de ejemplo para desarrollo
- `config/`: Configuración de base de datos y aplicación

---

**Desarrollado con ❤️ usando Express.js, PostgreSQL y Sequelize**