import { Router } from "express";
import rateLimit from "express-rate-limit";
import { AuthController as RawAuth } from "../controllers/authController.js";
import { SiteController as RawSite } from "../controllers/siteController.js";
import { AppointmentController as RawAppt } from "../controllers/appointmentController.js";
import { AdminController as RawAdmin } from "../controllers/adminController.js";
import { AdminContentController as RawC } from "../controllers/adminContentController.js";
import { requireAdmin, requireAuth, requireSpecialist } from "../middleware/auth.js";
import { SpecialistController as RawSpecialist } from '../controllers/specialistController.js';
import { uploadImage } from "../middleware/upload.js";
import { notFound } from "../middleware/errors.js";

// Express 4 no captura errores de funciones async: este envoltorio los manda al manejador de errores.
const wrapAll = (obj) => Object.fromEntries(Object.entries(obj).map(([k, f]) =>
  [k, typeof f === "function" ? (req, res, next) => Promise.resolve(f(req, res, next)).catch(next) : f]));
const AuthController = wrapAll(RawAuth), SiteController = wrapAll(RawSite), AppointmentController = wrapAll(RawAppt),
  AdminController = wrapAll(RawAdmin), C = wrapAll(RawC), Specialist = wrapAll(RawSpecialist);

const limiter = (windowMin, max, msg) => rateLimit({ windowMs: windowMin * 60 * 1000, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: msg } });
const loginLimit = limiter(15, 20, "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.");
const registerLimit = limiter(60, 10, "Demasiados registros desde esta conexión. Inténtalo más tarde.");
const bookingLimit = limiter(60,10,'Demasiadas solicitudes de reserva desde esta conexión. Inténtalo más tarde.');

const api = Router();

// Público
api.get("/site", SiteController.show);
api.get("/blog", SiteController.blog);
api.get("/blog/:slug", SiteController.post);
api.get("/next-slots", AppointmentController.nextSlots);
api.get('/availability',AppointmentController.availability);
api.post('/appointments/guest',bookingLimit,AppointmentController.bookGuest);

// Cuenta
api.get("/auth/me", AuthController.me);
api.post("/auth/register", registerLimit, AuthController.register);
api.post("/auth/login", loginLimit, AuthController.login);
api.post("/auth/logout", AuthController.logout);
api.post("/auth/password", requireAuth, loginLimit, AuthController.changePassword);
api.put('/auth/profile', requireAuth, loginLimit, AuthController.updateProfile);
api.get('/specialist/appointments', requireSpecialist, Specialist.agenda);
api.get('/specialist/appointments/:id/events', requireSpecialist, Specialist.events);
api.post('/specialist/appointments/:id/status', requireSpecialist, Specialist.status);

// Paciente (requiere sesión)
api.get("/appointments/mine", requireAuth, AppointmentController.mine);
api.post("/appointments", requireAuth, AppointmentController.book);
api.post("/appointments/:id/cancel", requireAuth, AppointmentController.cancel);
api.post("/appointments/:id/reschedule", requireAuth, AppointmentController.reschedule);
api.get("/appointments/:id/ics", requireAuth, AppointmentController.ics);
api.get("/treatments/mine", requireAuth, AppointmentController.history);

// Administrador
const admin = Router();
admin.use(requireAdmin);
admin.get("/stats", AdminController.stats);
admin.get('/specialists', Specialist.list);
admin.post('/specialists', Specialist.create);
admin.put('/specialists/:id/active', Specialist.active);
admin.get("/content", C.show);
admin.put("/content/:key", C.saveSection);
admin.delete("/content/:key", C.resetSection);
admin.get("/services", C.services);
admin.post("/services", C.createService);
admin.put("/services/order", C.reorderServices);
admin.put("/services/:id", C.updateService);
admin.delete("/services/:id", C.deleteService);
admin.get("/posts", C.posts);
admin.post("/posts", C.createPost);
admin.put("/posts/:id", C.updatePost);
admin.delete("/posts/:id", C.deletePost);
admin.post("/upload", uploadImage, C.upload);
admin.get("/media", C.media);
admin.delete("/media/:name", C.deleteMedia);
admin.get("/appointments", AdminController.appointments);
admin.post("/appointments", AdminController.assignAppointment);
admin.post("/appointments/:id/status", AdminController.setAppointmentStatus);
admin.put('/appointments/:id/professional',Specialist.assign);
admin.get("/calendar", AdminController.calendar);
admin.get("/notify", AdminController.notifySettings);
admin.put("/notify", AdminController.saveNotify);
admin.post("/appointments/:id/cancel", AdminController.cancelAppointment);
admin.get("/patients", AdminController.patients);
admin.get("/patients/:id", AdminController.patient);
admin.post("/patients/:id/treatments", AdminController.addTreatment);
admin.put("/patients/:id/role", AdminController.setRole);
admin.delete("/treatments/:id", AdminController.deleteTreatment);
admin.get("/blocked", AdminController.blocked);
admin.post("/blocked", AdminController.block);
admin.delete("/blocked/:day", AdminController.unblock);
admin.get("/schedule", AdminController.schedule);
admin.put("/schedule", AdminController.saveSchedule);
api.use("/admin", admin);

api.use(notFound);
export default api;
