export const GENDERS = [['female', 'Femenino'], ['male', 'Masculino'], ['other', 'Otro'], ['unspecified', 'Prefiero no indicarlo']];
export const DOCUMENT_TYPES = [['dni', 'DNI'], ['ce', 'Carné de extranjería']];
export const accountHome = user => user?.role === 'admin' ? '/admin' : user?.role === 'specialist' ? '/especialista' : '/portal';
export const accountView = u => u ? Object.fromEntries(['id', 'email', 'full_name', 'phone', 'role', 'document_type', 'document_number', 'gender', 'professional_id', 'active'].map(k => [k, u[k] ?? null])) : null;

export function documentFields(input, optional = false) {
  const document_type = String(input.document_type || 'dni');
  const document_number = String(input.document_number || '').trim().toUpperCase();
  if (optional && !document_number) return {document_type: null, document_number: null};
  if (!DOCUMENT_TYPES.some(([v]) => v === document_type)) throw new Error('Elige DNI o carné de extranjería.');
  if (document_type === 'dni' && !/^\d{8}$/.test(document_number)) throw new Error('El DNI debe tener 8 dígitos.');
  if (document_type === 'ce' && !/^[A-Z0-9]{6,20}$/.test(document_number)) throw new Error('Revisa tu carné de extranjería: usa entre 6 y 20 letras o números, sin espacios.');
  return {document_type, document_number};
}

export function profileFields(input, {optionalDocument = false} = {}) {
  const full_name = String(input.full_name || '').trim().replace(/\s+/g, ' ');
  const email = String(input.email || '').trim().toLowerCase();
  const phone = String(input.phone || '').replace(/[\s()-]/g, '').replace(/^\+?51/, '');
  const gender = String(input.gender || 'unspecified');
  if (full_name.length < 3 || full_name.length > 100) throw new Error('Escribe tus nombres completos (entre 3 y 100 caracteres).');
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Escribe un correo válido.');
  if (!/^9\d{8}$/.test(phone)) throw new Error('Ingresa un celular peruano de 9 dígitos que empiece con 9.');
  if (!GENDERS.some(([v]) => v === gender)) throw new Error('Elige una opción de género.');
  return {full_name, email, phone, gender, ...documentFields(input, optionalDocument)};
}

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8 || new TextEncoder().encode(password).length > 72) throw new Error('Usa al menos 8 caracteres y un máximo de 72 bytes en tu contraseña.');
  return password;
}

export function registrationFields(input) {
  const fields = profileFields(input);
  validatePassword(input.password);
  if (input.consent !== true) throw new Error('Acepta el uso de tus datos para crear tu cuenta.');
  return fields;
}
