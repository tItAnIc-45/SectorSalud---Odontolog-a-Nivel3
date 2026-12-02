import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { issueSession, clearSession } from '../middleware/auth.js';
import { bad, HttpError, str } from '../utils.js';
import { accountView, documentFields, profileFields, registrationFields, validatePassword } from '../../../shared/accounts.js';

const DUMMY = bcrypt.hashSync('no-existe', 12);
const checked = fn => { try { return fn(); } catch(e) { throw bad(e.message); } };
const duplicate = e => { if (e.code === 'ER_DUP_ENTRY') throw bad('Ya existe una cuenta con ese correo o documento. Revisa tus datos o inicia sesión.'); throw e; };

export const AuthController = {
  me: (req, res) => res.json({user: accountView(req.user)}),
  async register(req, res) {
    const fields = checked(() => registrationFields(req.body));
    let user;
    // El registro público siempre crea pacientes. El cliente no puede concederse permisos.
    try { user = await User.create({...fields, password_hash: bcrypt.hashSync(req.body.password, 12), role: 'patient'}); }
    catch(e) { duplicate(e); }
    issueSession(res, user.id);
    res.status(201).json({user: accountView(user)});
  },
  async login(req, res) {
    const specialist = req.body.audience === 'specialist';
    let row = null;
    if (specialist) {
      try { const d = documentFields(req.body); row = await User.findByDocument(d.document_type, d.document_number); }
      catch { /* Mismo mensaje de acceso inválido, sin revelar cuentas. */ }
    } else row = await User.findByEmail(str(req.body.email, 120).toLowerCase());
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const ok = bcrypt.compareSync(password, row ? row.password_hash : DUMMY);
    if (!row || !ok || !row.active || (specialist ? row.role !== 'specialist' || !row.professional_id : row.role === 'specialist')) throw new HttpError(401, 'Datos de acceso incorrectos o cuenta no habilitada.');
    issueSession(res, row.id);
    res.json({user: accountView(row)});
  },
  logout(_req, res) { clearSession(res); res.json({ok:true}); },
  async updateProfile(req, res) {
    const fields = checked(() => profileFields(req.body, {optionalDocument: !req.user.document_number}));
    const identityChanged = fields.email !== req.user.email || fields.document_type !== req.user.document_type || fields.document_number !== req.user.document_number;
    if (identityChanged) {
      const row = await User.getWithHash(req.user.id);
      if (typeof req.body.current_password !== 'string' || !bcrypt.compareSync(req.body.current_password, row.password_hash)) throw bad('Escribe tu contraseña actual para cambiar el correo o el documento.');
    }
    try { await User.updateProfile(req.user.id, fields); } catch(e) { duplicate(e); }
    res.json({user: accountView(await User.findById(req.user.id))});
  },
  async changePassword(req, res) {
    const {current, next} = req.body;
    const row = await User.getWithHash(req.user.id);
    if (typeof current !== 'string' || !bcrypt.compareSync(current, row.password_hash)) throw bad('La contraseña actual no es correcta.');
    checked(() => validatePassword(next));
    await User.setPassword(row.id, bcrypt.hashSync(next, 12));
    res.json({ok:true});
  }
};
