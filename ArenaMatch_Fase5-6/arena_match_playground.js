// ======================================================================
// MONGODB DATABASE PLAYGROUND SCRIPT (ARENA-MATCH)
// MATERIA: Base de Datos II - Proyecto Integrador: Fase 5-6
// EQUIPO: Grupo 3 - Morales Adrian
// ======================================================================

// 1. INICIALIZAR Y USAR LA BASE DE DATOS
use('ArenaMatchNoSQL');

// Limpiar colecciones previas para garantizar repetibilidad
db.Usuarios.drop();
db.Equipos.drop();
db.PartidasTelemetria.drop();

// ======================================================================
// 2. CREACIÓN DE COLECCIONES CON VALIDACIÓN DE ESQUEMAS ($jsonSchema)
// ======================================================================

// Colección: Usuarios (con roles y torneos jugados embebidos)
db.createCollection("Usuarios", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "Usuarios Schema Validation",
      required: ["usuarioId", "nombreUsuario", "apellidoUsuario", "emailUsuario", "passwordHash", "tipoUsuario", "fechaRegistro"],
      properties: {
        usuarioId: {
          bsonType: "int",
          description: "ID de negocio del usuario."
        },
        nombreUsuario: {
          bsonType: "string",
          description: "Nombres del usuario."
        },
        apellidoUsuario: {
          bsonType: "string",
          description: "Apellidos del usuario."
        },
        emailUsuario: {
          bsonType: "string",
          pattern: "^.+@.+$",
          description: "Correo único de acceso."
        },
        passwordHash: {
          bsonType: "string",
          description: "Contraseña segura."
        },
        tipoUsuario: {
          enum: ["Administrador", "Jugador", "Arbitro", "Patrocinador"],
          description: "Rol en el sistema."
        },
        fechaRegistro: {
          bsonType: "string",
          description: "Fecha de registro ISO."
        },
        torneos_jugados: {
          bsonType: "array",
          items: { bsonType: "int" },
          description: "Lista de torneos en los que ha participado."
        }
      }
    }
  }
});

// Colección: Equipos (Rosters de jugadores embebidos)
db.createCollection("Equipos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["equipoId", "nombreEquipo", "fechaCreacion", "capitanId"],
      properties: {
        equipoId: { bsonType: "int" },
        nombreEquipo: { bsonType: "string" },
        fechaCreacion: { bsonType: "string" },
        capitanId: { bsonType: "int" },
        patrocinadores: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["nombrePatrocinador", "montoContrato"],
            properties: {
              nombrePatrocinador: { bsonType: "string" },
              montoContrato: { bsonType: "double" }
            }
          }
        },
        jugadores: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["usuarioId", "nombreUsuario", "apellidoUsuario"],
            properties: {
              usuarioId: { bsonType: "int" },
              nombreUsuario: { bsonType: "string" },
              apellidoUsuario: { bsonType: "string" },
              apodoGamer: { bsonType: "string" }
            }
          }
        }
      }
    }
  }
});

// Colección: PartidasTelemetria (Polimórfica según el Videojuego)
db.createCollection("PartidasTelemetria", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["partidaId", "torneoId", "nombreTorneo", "videojuego", "fechaHoraFin", "equipo1", "equipo2"],
      properties: {
        partidaId: { bsonType: "int" },
        torneoId: { bsonType: "int" },
        nombreTorneo: { bsonType: "string" },
        videojuego: { enum: ["League of Legends", "Valorant", "EA Sports FC"] },
        fechaHoraFin: { bsonType: "string" },
        equipo1: { bsonType: "object" },
        equipo2: { bsonType: "object" }
      }
    }
  }
});


// ======================================================================
// 3. ESTRATEGIA DE ÍNDICES (OPTIMIZACIÓN)
// ======================================================================
// 1. Índice único en el correo del usuario
db.Usuarios.createIndex({ "emailUsuario": 1 }, { "unique": true });

// 2. Índice compuesto en telemetrías para búsquedas rápidas por torneo y juego
db.PartidasTelemetria.createIndex({ "torneoId": 1, "videojuego": 1 });


// ======================================================================
// 4. INSERCIÓN DE DATOS INICIALES (MIGRACIÓN SEMILLA)
// ======================================================================
db.Usuarios.insertMany([
  {
    "usuarioId": 1,
    "nombreUsuario": "Adrian",
    "apellidoUsuario": "Morales",
    "emailUsuario": "adrian@arenamatch.com",
    "passwordHash": "pbkdf2_sha256$1200000$LHLdXOHJUu61dYZ4soYgE5$Cv53YJ/akdsrmtG/5G1mU91RhPKobWDV2uHWKlLddv8=",
    "tipoUsuario": "Administrador",
    "fechaRegistro": "2026-01-10",
    "torneos_jugados": []
  },
  {
    "usuarioId": 2,
    "nombreUsuario": "Carlos",
    "apellidoUsuario": "Mendoza",
    "emailUsuario": "carlos@gmail.com",
    "passwordHash": "pbkdf2_sha256$1200000$LHLdXOHJUu61dYZ4soYgE5$Cv53YJ/akdsrmtG/5G1mU91RhPKobWDV2uHWKlLddv8=",
    "tipoUsuario": "Jugador",
    "fechaRegistro": "2026-02-15",
    "torneos_jugados": [10, 11]
  },
  {
    "usuarioId": 3,
    "nombreUsuario": "Roberto",
    "apellidoUsuario": "Gomez",
    "emailUsuario": "roberto_referee@gmail.com",
    "passwordHash": "pbkdf2_sha256$1200000$LHLdXOHJUu61dYZ4soYgE5$Cv53YJ/akdsrmtG/5G1mU91RhPKobWDV2uHWKlLddv8=",
    "tipoUsuario": "Arbitro",
    "fechaRegistro": "2026-03-01",
    "torneos_jugados": []
  },
  {
    "usuarioId": 4,
    "nombreUsuario": "Sofia",
    "apellidoUsuario": "Chavez",
    "emailUsuario": "sofia_gamer@hotmail.com",
    "passwordHash": "pbkdf2_sha256$1200000$LHLdXOHJUu61dYZ4soYgE5$Cv53YJ/akdsrmtG/5G1mU91RhPKobWDV2uHWKlLddv8=",
    "tipoUsuario": "Jugador",
    "fechaRegistro": "2026-03-12",
    "torneos_jugados": [10]
  }
]);

db.Equipos.insertMany([
  {
    "equipoId": 1,
    "nombreEquipo": "Alfa Squad",
    "fechaCreacion": "2026-02-20",
    "capitanId": 2,
    "patrocinadores": [
      { "nombrePatrocinador": "RedBull", "montoContrato": 5000.00 },
      { "nombrePatrocinador": "Logitech", "montoContrato": 2500.00 }
    ],
    "jugadores": [
      { "usuarioId": 2, "nombreUsuario": "Carlos", "apellidoUsuario": "Mendoza", "apodoGamer": "CharliM" },
      { "usuarioId": 4, "nombreUsuario": "Sofia", "apellidoUsuario": "Chavez", "apodoGamer": "SofyCh" }
    ]
  }
]);

db.PartidasTelemetria.insertMany([
  {
    "partidaId": 1,
    "torneoId": 10,
    "nombreTorneo": "Copa Latinoamericana LoL 2026",
    "videojuego": "League of Legends",
    "fechaHoraFin": "2026-06-24T15:30:00",
    "equipo1": {
      "equipoId": 1,
      "nombreEquipo": "Alfa Squad",
      "resultado": "Victoria",
      "estadisticas_equipo": { "torresDestruidas": 8, "dragonesEliminados": 3, "baronesEliminados": 1 },
      "jugadores": [
        { "usuarioId": 2, "nombreUsuario": "Carlos", "kills": 12, "deaths": 2, "assists": 8, "oroAcumulado": 15400, "subditosAsesinados": 210 },
        { "usuarioId": 4, "nombreUsuario": "Sofia", "kills": 3, "deaths": 4, "assists": 15, "oroAcumulado": 11200, "subditosAsesinados": 45 }
      ]
    },
    "equipo2": {
      "equipoId": 2,
      "nombreEquipo": "Omega Gaming",
      "resultado": "Derrota",
      "estadisticas_equipo": { "torresDestruidas": 2, "dragonesEliminados": 1, "baronesEliminados": 0 },
      "jugadores": [
        { "usuarioId": 6, "nombreUsuario": "Luis", "kills": 2, "deaths": 8, "assists": 3, "oroAcumulado": 9800, "subditosAsesinados": 185 }
      ]
    }
  }
]);


// ======================================================================
// 5. OPERACIONES CRUD (PRUEBAS DE MANIPULACIÓN)
// ======================================================================

// CREATE: Insertar un nuevo usuario jugador
db.Usuarios.insertOne({
  "usuarioId": 15,
  "nombreUsuario": "Esteban",
  "apellidoUsuario": "Quito",
  "emailUsuario": "estebanquito@gmail.com",
  "passwordHash": "pbkdf2_sha256$1200000$LHLdX...",
  "tipoUsuario": "Jugador",
  "fechaRegistro": "2026-06-24",
  "torneos_jugados": []
});

// READ: Buscar jugadores registrados
db.Usuarios.find({ "tipoUsuario": "Jugador" });

// UPDATE: Agregar un patrocinador al Alfa Squad
db.Equipos.updateOne(
  { "equipoId": 1 },
  { $push: { "patrocinadores": { "nombrePatrocinador": "Intel", "montoContrato": 6000.00 } } }
);

// DELETE: Dar de baja a un usuario administrador
db.Usuarios.deleteOne({ "usuarioId": 15 });


// ======================================================================
// 6. PIPELINES DE AGREGACIÓN ANALÍTICA (REPORTES COMPLEJOS)
// ======================================================================

// Reporte 1: Total de Kills acumulados por jugador en partidas de League of Legends
db.PartidasTelemetria.aggregate([
  { $match: { "videojuego": "League of Legends" } },
  {
    $project: {
      jugadores_partida: { $concatArrays: [ "$equipo1.jugadores", "$equipo2.jugadores" ] }
    }
  },
  { $unwind: "$jugadores_partida" },
  {
    $group: {
      _id: "$jugadores_partida.nombreUsuario",
      totalKills: { $sum: "$jugadores_partida.kills" },
      totalAsistencias: { $sum: "$jugadores_partida.assists" }
    }
  },
  { $sort: { "totalKills": -1 } }
]);

// Reporte 2: Ingresos de patrocinio totales acumulados por cada equipo
db.Equipos.aggregate([
  { $unwind: "$patrocinadores" },
  {
    $group: {
      _id: "$nombreEquipo",
      totalRecaudadoPatrocinio: { $sum: "$patrocinadores.montoContrato" },
      cantidadMarcas: { $sum: 1 }
    }
  },
  { $sort: { "totalRecaudadoPatrocinio": -1 } }
]);
