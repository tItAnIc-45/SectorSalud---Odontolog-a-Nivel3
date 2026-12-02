import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Appointment } from '../models/Appointment.js';
import { accountView, profileFields, validatePassword } from '../../../shared/accounts.js';
import { STAFF_IDS } from '../../../shared/experience.js';
import { bad, HttpError, isISODate, addDaysISO, todayISO, nowHM } from '../utils.js';

export const SpecialistController = {
  async agenda(req, res) {
    const from = req.query.from || todayISO();
    if(!isISODate(from))throw bad('Fecha inicial inválida.');
    const to = req.query.to || addDaysISO(from, 7);
    if (!isISODate(from) || !isISODate(to) || to < from || to > addDaysISO(from, 62)) throw bad('Elige un rango de hasta 62 días.');
    // La identidad procede de la sesión, nunca de un parámetro enviado por el cliente.
    res.json(await Appointment.forProfessional(req.user.professional_id, from, to));
  },
  async list(_req, res) { res.json(await User.specialists()); },
  async assign(req,res){
    const professional=req.body.professional_id;
    if(professional!=='any'&&!(await User.specialists()).some(u=>u.professional_id===professional&&u.active))throw bad('Selecciona un especialista con acceso habilitado.');
    const result=await Appointment.assignProfessional(Number(req.params.id),professional);
    if(!result.affectedRows)throw new HttpError(409,'La cita ya no está pendiente. Actualiza la lista.');
    res.json(await Appointment.findFull(Number(req.params.id)));
  },
  async events(req,res){
    const a=await Appointment.findById(Number(req.params.id));
    if(!a||a.professional_id!==req.user.professional_id)throw new HttpError(404,'No encontramos esa cita en tu agenda.');
    res.json(await Appointment.events(a.id));
  },
  async status(req,res){
    if(!['arrived','in_consultation','completed','no_show'].includes(req.body.status))throw bad('Estado inválido.');
    res.json(await Appointment.professionalStatus({id:Number(req.params.id),professional_id:req.user.professional_id,actor:req.user.id,expected:req.body.expected,status:req.body.status,today:todayISO(),now:nowHM()}));
  },
  async create(req, res) {
    let fields;
    try { fields = profileFields(req.body); validatePassword(req.body.password); } catch(e) { throw bad(e.message); }
    if (!STAFF_IDS.includes(req.body.professional_id)) throw bad('Selecciona el perfil del equipo vinculado a esta cuenta.');
    let user;
    try { user = await User.create({...fields, role:'specialist', professional_id:req.body.professional_id, password_hash:bcrypt.hashSync(req.body.password, 12)}); }
    catch(e) { if(e.code === 'ER_DUP_ENTRY') throw bad('Ese correo, documento o perfil del equipo ya tiene una cuenta.'); throw e; }
    res.status(201).json(accountView(user));
  },
  async active(req, res) {
    const user = await User.findById(Number(req.params.id));
    if (!user || user.role !== 'specialist') throw new HttpError(404, 'Especialista no encontrado.');
    if (typeof req.body.active !== 'boolean') throw bad('Estado inválido.');
    await User.setActive(user.id, req.body.active);
    res.json(accountView(await User.findById(user.id)));
  }
};
