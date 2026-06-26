-- ======================================================================
-- SCRIPT DE MIGRACIÓN: SQL SERVER A MONGO DB (ARENA-MATCH)
-- MATERIA: Base de Datos II - Proyecto Integrador: Fase 5-6
-- EQUIPO: Grupo 3 - Morales Adrian
-- ======================================================================

USE ArenaMatchDB;
GO

-- 1. Extracción de Colección: Usuarios (Administradores, Jugadores, Árbitros)
-- Desnormaliza el perfil agregando un array de IDs de torneos jugados y roles embebidos
SELECT 
    u.usuarioId,
    u.nombreUsuario,
    u.apellidoUsuario,
    u.emailUsuario,
    u.passwordHash,
    u.tipoUsuario, -- Administrador, Jugador, Arbitro, Patrocinador
    u.fechaRegistro,
    JSON_QUERY((
        SELECT 
            t.torneoId AS [value]
            FROM Adm.TorneosParticipaciones t
            WHERE t.usuarioId = u.usuarioId
            FOR JSON PATH
    )) AS torneos_jugados
FROM Adm.Usuarios u
FOR JSON PATH;


-- 2. Extracción de Colección: Equipos
-- Embebe los miembros actuales del equipo (Roster) y patrocinadores activos
SELECT 
    e.equipoId,
    e.nombreEquipo,
    e.fechaCreacion,
    e.capitanId,
    JSON_QUERY((
        SELECT 
            p.nombrePatrocinador,
            p.montoContrato
        FROM Fin.Patrocinios p
        WHERE p.equipoId = e.equipoId
        FOR JSON PATH
    )) AS patrocinadores,
    JSON_QUERY((
        SELECT 
            u.usuarioId,
            u.nombreUsuario,
            u.apellidoUsuario,
            j.apodoGamer
        FROM Adm.Usuarios u
        INNER JOIN Adm.Jugadores j ON u.usuarioId = j.usuarioId
        WHERE j.equipoId = e.equipoId
        FOR JSON PATH
    )) AS jugadores
FROM Adm.Equipos e
FOR JSON PATH;


-- 3. Extracción de Colección: PartidasTelemetria
-- Nota: La telemetría varía por videojuego, por lo que se extrae un documento dinámico
-- que se unifica y desnormaliza para evitar LOOKUPs masivos en lecturas analíticas.
SELECT 
    p.partidaId,
    p.torneoId,
    t.nombreTorneo,
    p.videojuego, -- League of Legends, Valorant, EA Sports FC
    p.fechaHoraFin,
    -- Datos del Equipo 1 y su telemetría asociada
    p.equipo1Id,
    e1.nombreEquipo AS nombreEquipo1,
    p.resultadoEquipo1,
    JSON_QUERY(p.telemetriaEquipo1JSON) AS estadisticas_equipo1,
    -- Datos del Equipo 2 y su telemetría asociada
    p.equipo2Id,
    e2.nombreEquipo AS nombreEquipo2,
    p.resultadoEquipo2,
    JSON_QUERY(p.telemetriaEquipo2JSON) AS estadisticas_equipo2
FROM Telemetria.Partidas p
INNER JOIN Adm.Torneos t ON p.torneoId = t.torneoId
INNER JOIN Adm.Equipos e1 ON p.equipo1Id = e1.equipoId
INNER JOIN Adm.Equipos e2 ON p.equipo2Id = e2.equipoId
FOR JSON PATH;
