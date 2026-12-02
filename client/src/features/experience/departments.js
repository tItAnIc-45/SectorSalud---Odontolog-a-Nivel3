export const DEPARTMENTS = [
  { code: '01', name: 'Amazonas', type: 'Departamento' },
  { code: '02', name: 'Áncash', type: 'Departamento' },
  { code: '03', name: 'Apurímac', type: 'Departamento' },
  { code: '04', name: 'Arequipa', type: 'Departamento' },
  { code: '05', name: 'Ayacucho', type: 'Departamento' },
  { code: '06', name: 'Cajamarca', type: 'Departamento' },
  { code: '07', name: 'Callao', type: 'Provincia constitucional' },
  { code: '08', name: 'Cusco', type: 'Departamento' },
  { code: '09', name: 'Huancavelica', type: 'Departamento' },
  { code: '10', name: 'Huánuco', type: 'Departamento' },
  { code: '11', name: 'Ica', type: 'Departamento' },
  { code: '12', name: 'Junín', type: 'Departamento' },
  { code: '13', name: 'La Libertad', type: 'Departamento' },
  { code: '14', name: 'Lambayeque', type: 'Departamento' },
  { code: '15', name: 'Lima', type: 'Departamento' },
  { code: '16', name: 'Loreto', type: 'Departamento' },
  { code: '17', name: 'Madre de Dios', type: 'Departamento' },
  { code: '18', name: 'Moquegua', type: 'Departamento' },
  { code: '19', name: 'Pasco', type: 'Departamento' },
  { code: '20', name: 'Piura', type: 'Departamento' },
  { code: '21', name: 'Puno', type: 'Departamento' },
  { code: '22', name: 'San Martín', type: 'Departamento' },
  { code: '23', name: 'Tacna', type: 'Departamento' },
  { code: '24', name: 'Tumbes', type: 'Departamento' },
  { code: '25', name: 'Ucayali', type: 'Departamento' }
];

export const DEPARTMENT_BY_CODE = new Map(DEPARTMENTS.map(area => [area.code, area]));
