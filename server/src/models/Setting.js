import { get, run } from "../config/db.js";

export const Setting = {
  async get(key) {
    const row = await get("SELECT `value` FROM settings WHERE `key` = ?", [key]);
    if (!row) return null;
    try { return JSON.parse(row.value); } catch { return null; }
  },
  set(key, value) {
    return run("INSERT INTO settings (`key`, `value`) VALUES (?,?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)", [key, JSON.stringify(value)]);
  }
};
