import mysql from "mysql2/promise";
import { DB } from "./env.js";

// Base de datos MySQL/MariaDB (XAMPP). Se administra desde phpMyAdmin: http://localhost/phpmyadmin
export const pool = mysql.createPool({
  host: DB.host, port: DB.port, user: DB.user, password: DB.password, database: DB.name,
  waitForConnections: true, connectionLimit: 10,
  dateStrings: true,       // fechas como texto "AAAA-MM-DD HH:MM:SS"
  charset: "utf8mb4",
  timezone: "Z"
});

export const all = async (sql, params = []) => (await pool.query(sql, params))[0];
export const get = async (sql, params = []) => (await all(sql, params))[0] || null;
export const run = async (sql, params = []) => (await pool.query(sql, params))[0];

// Crea la base de datos (si no existe) y las tablas. Se ejecuta al arrancar el servidor.
export async function initDb() {
  let boot;
  try {
    boot = await mysql.createConnection({ host: DB.host, port: DB.port, user: DB.user, password: DB.password });
  } catch (e) {
    console.error("\n  ✖ No se pudo conectar a MySQL.");
    console.error("    1) Abre el Panel de XAMPP y pulsa START en MySQL.");
    console.error(`    2) Revisa DB_HOST/DB_PORT/DB_USER/DB_PASSWORD en el archivo .env (${DB.user}@${DB.host}:${DB.port}).`);
    console.error(`    Detalle: ${e.code || ""} ${e.message}\n`);
    process.exit(1);
  }
  await boot.query(`CREATE DATABASE IF NOT EXISTS \`${DB.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await boot.end();

  const T = "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
  const stmts = [
    `CREATE TABLE IF NOT EXISTS users (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      email         VARCHAR(120) NOT NULL UNIQUE,
      password_hash VARCHAR(100) NOT NULL,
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
    ) ${T}`,
    // slot_key = "AAAA-MM-DD HH:MM" mientras la cita está confirmada; NULL si se cancela.
    // El índice único sobre slot_key impide que dos personas tomen la misma hora.
    `CREATE TABLE IF NOT EXISTS appointments (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      user_id    INT NULL,
      day        VARCHAR(10) NOT NULL,
      slot       VARCHAR(5)  NOT NULL,
      service    VARCHAR(100) NOT NULL,
      status     ENUM('confirmed','cancelled','completed','no_show') NOT NULL DEFAULT 'confirmed',
      slot_key   VARCHAR(80) NULL,
      branch_id VARCHAR(30) NOT NULL DEFAULT 'lima',
      professional_id VARCHAR(30) NOT NULL DEFAULT 'any',
      guest_name VARCHAR(100) NULL,
      guest_email VARCHAR(120) NULL,
      guest_phone VARCHAR(20) NULL,
      assigned_by INT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY one_active_per_slot (slot_key),
      KEY idx_appt_user (user_id),
      KEY idx_appt_day (day),
      CONSTRAINT fk_appt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS appointment_events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      appointment_id INT NOT NULL,
      actor_id INT NULL,
      previous_status VARCHAR(20) NOT NULL,
      next_status VARCHAR(20) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_event_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
      CONSTRAINT fk_event_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS treatments (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      user_id    INT NOT NULL,
      service    VARCHAR(100) NOT NULL,
      notes      TEXT NULL,
      done_on    VARCHAR(10) NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_treat_user (user_id),
      CONSTRAINT fk_treat_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS blocked_days (
      day    VARCHAR(10) PRIMARY KEY,
      reason VARCHAR(100) NULL
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS settings (
      \`key\`   VARCHAR(100) PRIMARY KEY,
      \`value\` MEDIUMTEXT NOT NULL
    ) ${T}`,
    // Registro de los correos que la app envía (o simula si no hay SMTP configurado).
    `CREATE TABLE IF NOT EXISTS email_log (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      to_addr    VARCHAR(255) NOT NULL,
      subject    VARCHAR(200) NOT NULL,
      status     VARCHAR(12)  NOT NULL,
      detail     VARCHAR(300) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_email_created (created_at)
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS services (
      id        INT AUTO_INCREMENT PRIMARY KEY,
      icon      VARCHAR(40) NOT NULL DEFAULT 'Sparkles',
      title     VARCHAR(100) NOT NULL,
      text      TEXT NOT NULL,
      \`position\` INT NOT NULL DEFAULT 0,
      visible   TINYINT(1) NOT NULL DEFAULT 1
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS posts (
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
    ) ${T}`
  ];
  for (const s of stmts) await pool.query(s);
  // Las cuentas existentes conservan su acceso; el documento se puede completar en Mis datos.
  const userColumns = await all('SHOW COLUMNS FROM users');
  if (!userColumns.find(c => c.Field === 'role')?.Type.includes("'specialist'")) await pool.query("ALTER TABLE users MODIFY role ENUM('patient','admin','specialist') NOT NULL DEFAULT 'patient'");
  const userAdditions = {document_type:'VARCHAR(8) NULL', document_number:'VARCHAR(20) NULL', gender:"VARCHAR(20) NOT NULL DEFAULT 'unspecified'", professional_id:'VARCHAR(30) NULL', active:'TINYINT(1) NOT NULL DEFAULT 1'};
  for (const [name, type] of Object.entries(userAdditions)) if (!userColumns.some(c => c.Field === name)) await pool.query(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
  const userIndexes = await all('SHOW INDEX FROM users');
  if (!userIndexes.some(i => i.Key_name === 'unique_identity')) await pool.query('ALTER TABLE users ADD UNIQUE KEY unique_identity (document_type, document_number)');
  if (!userIndexes.some(i => i.Key_name === 'unique_professional')) await pool.query('ALTER TABLE users ADD UNIQUE KEY unique_professional (professional_id)');
  // Bases creadas con versiones anteriores: agrega los estados de asistencia.
  await pool.query("ALTER TABLE appointments MODIFY status ENUM('confirmed','cancelled','completed','no_show') NOT NULL DEFAULT 'confirmed'");
  // Migración idempotente y conservadora: mantiene cuentas, citas y cancelaciones existentes.
  const columns=await all('SHOW COLUMNS FROM appointments');
  const additions={branch_id:"VARCHAR(30) NOT NULL DEFAULT 'lima'",professional_id:"VARCHAR(30) NOT NULL DEFAULT 'any'",guest_name:'VARCHAR(100) NULL',guest_email:'VARCHAR(120) NULL',guest_phone:'VARCHAR(20) NULL'};
  for(const [name,type] of Object.entries(additions))if(!columns.some(c=>c.Field===name))await pool.query(`ALTER TABLE appointments ADD COLUMN ${name} ${type}`);
  if(columns.find(c=>c.Field==='user_id')?.Null==='NO')await pool.query('ALTER TABLE appointments MODIFY user_id INT NULL');
  if(columns.find(c=>c.Field==='slot_key')?.Type!=='varchar(80)')await pool.query('ALTER TABLE appointments MODIFY slot_key VARCHAR(80) NULL');
  await pool.query("UPDATE appointments SET slot_key=CONCAT(branch_id,'|',day,' ',slot) WHERE slot_key IS NOT NULL AND slot_key NOT LIKE '%|%'");
}
