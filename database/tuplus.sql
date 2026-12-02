-- ============================================================
--  Tu Plus Odontología - Base de datos MySQL / MariaDB (XAMPP)
--  Cómo usarlo: phpMyAdmin -> pestaña "SQL" -> pegar todo -> Continuar
--  (o pestaña "Importar" y elegir este archivo)
--  Equivale exactamente a lo que crea server/config/db.js
-- ============================================================

CREATE DATABASE IF NOT EXISTS `tuplus` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `tuplus`;

-- ------------------------------------------------------------
-- users: pacientes y administradores (login)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,                 -- contraseña cifrada con bcrypt
  full_name     VARCHAR(100) NOT NULL DEFAULT '',
  phone         VARCHAR(20)  NOT NULL DEFAULT '',
  role          ENUM('patient','admin','specialist') NOT NULL DEFAULT 'patient',
  document_type VARCHAR(8) NULL,
  document_number VARCHAR(20) NULL,
  gender VARCHAR(20) NOT NULL DEFAULT 'unspecified',
  professional_id VARCHAR(30) NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY unique_identity (document_type, document_number),
  UNIQUE KEY unique_professional (professional_id),
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- appointments: citas reservadas
-- slot_key = "AAAA-MM-DD HH:MM" mientras la cita está confirmada; NULL si se cancela.
-- El índice único impide que dos personas tomen la misma hora.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  day        VARCHAR(10)  NOT NULL,                    -- AAAA-MM-DD
  slot       VARCHAR(5)   NOT NULL,                    -- HH:MM
  service    VARCHAR(100) NOT NULL,
  status     ENUM('confirmed','cancelled','completed','no_show') NOT NULL DEFAULT 'confirmed',
  slot_key   VARCHAR(20) NULL,
  assigned_by INT NULL,                                -- administrador que designó el turno (NULL si reservó el paciente)
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY one_active_per_slot (slot_key),
  KEY idx_appt_user (user_id),
  KEY idx_appt_day (day),
  CONSTRAINT fk_appt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- treatments: historial de tratamientos de cada paciente
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS treatments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  service    VARCHAR(100) NOT NULL,
  notes      TEXT NULL,
  done_on    VARCHAR(10) NOT NULL,                     -- AAAA-MM-DD
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_treat_user (user_id),
  CONSTRAINT fk_treat_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- blocked_days: días libres / feriados sin atención
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blocked_days (
  day    VARCHAR(10) PRIMARY KEY,                      -- AAAA-MM-DD
  reason VARCHAR(100) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- settings: textos/imágenes editados del sitio, horarios, semanas de reserva
-- (clave -> valor en JSON; p. ej. "content:hero", "schedule", "weeksAhead")
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  `key`   VARCHAR(100) PRIMARY KEY,
  `value` MEDIUMTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- email_log: correos de confirmación y avisos (enviados o simulados)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_log (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  to_addr    VARCHAR(255) NOT NULL,
  subject    VARCHAR(200) NOT NULL,
  status     VARCHAR(12)  NOT NULL,                    -- enviado | simulado | error
  detail     VARCHAR(300) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_email_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- services: tratamientos que se muestran en la web y al reservar
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  icon       VARCHAR(40)  NOT NULL DEFAULT 'Sparkles',
  title      VARCHAR(100) NOT NULL,
  text       TEXT NOT NULL,
  `position` INT NOT NULL DEFAULT 0,
  visible    TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  DATOS INICIALES (los mismos que inserta la app la primera vez)
-- ============================================================

-- Tratamientos iniciales (solo si la tabla está vacía)
CREATE TABLE IF NOT EXISTS posts (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  slug         VARCHAR(100) NOT NULL UNIQUE,
  title        VARCHAR(150) NOT NULL,
  category     VARCHAR(40)  NOT NULL DEFAULT '',
  excerpt      VARCHAR(300) NOT NULL DEFAULT '',
  body         MEDIUMTEXT NOT NULL,
  image        VARCHAR(500) NOT NULL DEFAULT '',
  published    TINYINT(1) NOT NULL DEFAULT 1,
  published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO services (icon, title, text, `position`, visible)
SELECT * FROM (
  SELECT 'Sparkles'    AS icon, 'Estética dental'      AS title, 'Tratamientos pensados para realzar tu sonrisa con naturalidad.'        AS text, 1 AS position, 1 AS visible UNION ALL
  SELECT 'ShieldCheck', 'Odontología general', 'Prevención, diagnóstico y cuidado para mantener tu salud bucal.',  2, 1 UNION ALL
  SELECT 'Smile',       'Ortodoncia',          'Opciones para mejorar la alineación y función de tu sonrisa.',    3, 1 UNION ALL
  SELECT 'Gem',         'Rehabilitación oral', 'Recupera comodidad, función y confianza al sonreír.',            4, 1 UNION ALL
  SELECT 'HeartPulse',  'Endodoncia',          'Atención especializada para conservar tus piezas dentales.',      5, 1 UNION ALL
  SELECT 'Stethoscope', 'Odontopediatría',     'Cuidado amable y cercano para las sonrisas más pequeñas.',        6, 1
) AS t
WHERE NOT EXISTS (SELECT 1 FROM services);

-- NOTA: la cuenta de administrador NO se inserta aquí porque su contraseña
-- debe guardarse cifrada con bcrypt. La app la crea sola al arrancar
-- (admin@tuplus.pe / CambiaEstaClave2026, configurable en .env).

-- Trazabilidad de cambios de asistencia realizados por especialistas.
CREATE TABLE IF NOT EXISTS appointment_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT NOT NULL,
  actor_id INT NULL,
  previous_status VARCHAR(20) NOT NULL,
  next_status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_event_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
  CONSTRAINT fk_event_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
