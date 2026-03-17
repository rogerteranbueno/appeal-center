// Datos ficticios para la demo del portal

export const DEMO_CLIENTS = [
  { id: 'c1', full_name: 'María Elena Torres Gutiérrez', phone: '555-100-2233', rfc: 'TOGM850312AB1', bank: 'Banorte', convenio: 'ISSSTE', income: 18500, income_frequency: 'Quincenal', classification: 'VIP', pipeline_stage: 'Activo', lead_score: 87, lead_temperature: 'Caliente', birth_date: '1985-03-12', interaction_count: 8, created_date: '2024-01-15' },
  { id: 'c2', full_name: 'Roberto Jiménez Fuentes', phone: '555-200-4455', rfc: 'JIFR780924CD2', bank: 'BBVA', convenio: 'SEP', income: 24000, income_frequency: 'Mensual', classification: 'Regular', pipeline_stage: 'Oferta', lead_score: 62, lead_temperature: 'Tibio', birth_date: '1978-09-24', interaction_count: 4, created_date: '2024-02-08' },
  { id: 'c3', full_name: 'Laura Castillo Mendoza', phone: '555-300-6677', rfc: 'CAML920615EF3', bank: 'Santander', convenio: 'SNTE', income: 12800, income_frequency: 'Quincenal', classification: 'Nuevo', pipeline_stage: 'Prospecto', lead_score: 34, lead_temperature: 'Frío', birth_date: '1992-06-15', interaction_count: 1, created_date: '2024-03-22' },
  { id: 'c4', full_name: 'Carlos Hernández Vega', phone: '555-400-8899', rfc: 'HEVC880201GH4', bank: 'Citibanamex', convenio: 'PEMEX', income: 32000, income_frequency: 'Mensual', classification: 'VIP', pipeline_stage: 'Contrato', lead_score: 92, lead_temperature: 'Caliente', birth_date: '1988-02-01', interaction_count: 12, created_date: '2023-11-10' },
  { id: 'c5', full_name: 'Ana Patricia Reyes Sánchez', phone: '555-500-1122', rfc: 'RESA950718IJ5', bank: 'HSBC', convenio: 'IMSS', income: 9500, income_frequency: 'Quincenal', classification: 'Regular', pipeline_stage: 'Interesado', lead_score: 51, lead_temperature: 'Tibio', birth_date: '1995-07-18', interaction_count: 3, created_date: '2024-04-05' },
  { id: 'c6', full_name: 'Fernando López Morales', phone: '555-600-3344', rfc: 'LOMF720430KL6', bank: 'Banorte', convenio: 'CFE', income: 27500, income_frequency: 'Mensual', classification: 'VIP', pipeline_stage: 'Activo', lead_score: 78, lead_temperature: 'Caliente', birth_date: '1972-04-30', interaction_count: 6, created_date: '2023-08-20' },
  { id: 'c7', full_name: 'Gabriela Moreno Pérez', phone: '555-700-5566', rfc: 'MOPG890914MN7', bank: 'Scotiabank', convenio: 'ISSSTE', income: 15200, income_frequency: 'Quincenal', classification: 'Regular', pipeline_stage: 'Oferta', lead_score: 45, lead_temperature: 'Tibio', birth_date: '1989-09-14', interaction_count: 2, created_date: '2024-05-11' },
  { id: 'c8', full_name: 'Miguel Ángel Ruiz Torres', phone: '555-800-7788', rfc: 'RUTM810622OP8', bank: 'BBVA', convenio: 'SEP', income: 21000, income_frequency: 'Mensual', classification: 'Regular', pipeline_stage: 'Activo', lead_score: 68, lead_temperature: 'Caliente', birth_date: '1981-06-22', interaction_count: 7, created_date: '2023-12-03' },
];

export const DEMO_ADVISORS = [
  { id: 'a1', name: 'Sofía Ramírez López', phone: '555-001-1111', email: 'sofia.ramirez@buddyapp.io', location: 'CDMX Norte', active: true, is_coordinator: true, classification: 'Oro' },
  { id: 'a2', name: 'Diego Martínez Cruz', phone: '555-002-2222', email: 'diego.martinez@buddyapp.io', location: 'CDMX Sur', active: true, is_coordinator: false, coordinator_id: 'a1', classification: 'Plata' },
  { id: 'a3', name: 'Valeria Gómez Herrera', phone: '555-003-3333', email: 'valeria.gomez@buddyapp.io', location: 'EDOMEX', active: true, is_coordinator: false, coordinator_id: 'a1', classification: 'Oro' },
  { id: 'a4', name: 'Javier Soto Bravo', phone: '555-004-4444', email: 'javier.soto@buddyapp.io', location: 'Querétaro', active: true, is_coordinator: false, classification: 'Bronce' },
];

export const DEMO_CREDITS = [
  { id: 'cr1', client_id: 'c1', advisor_id: 'a1', product_type: 'Nuevo', sales_channel: 'Asesores', financiera: 'Credito Real', amount: 85000, term_months: 48, payment_frequency: 'Quincenal', modality: 'Nómina', status: 'Autorizado', commission_status: 'Pendiente', guia: true, pantallazo: true, cfdi: true, cat: 42.5, tasa: 28.0, start_date: '2024-01-20', authorized_date: '2024-01-25', created_date: '2024-01-15' },
  { id: 'cr2', client_id: 'c2', advisor_id: 'a2', product_type: 'Compra', sales_channel: 'Casa', financiera: 'Prestamas', amount: 120000, term_months: 60, payment_frequency: 'Mensual', modality: 'Domiciliado', status: 'En Proceso', commission_status: 'Pendiente', guia: true, pantallazo: false, cfdi: false, cat: 38.2, tasa: 24.5, created_date: '2024-02-10' },
  { id: 'cr3', client_id: 'c4', advisor_id: 'a3', product_type: 'Renovación', sales_channel: 'Asesores', financiera: 'Credito Real', amount: 200000, term_months: 72, payment_frequency: 'Mensual', modality: 'Nómina', status: 'Autorizado', commission_status: 'Pagada', guia: true, pantallazo: true, cfdi: true, cat: 35.8, tasa: 22.0, start_date: '2023-11-15', authorized_date: '2023-11-20', created_date: '2023-11-10' },
  { id: 'cr4', client_id: 'c5', advisor_id: 'a1', product_type: 'Nuevo', sales_channel: 'Fuerza de Venta', financiera: 'Kondinero', amount: 45000, term_months: 36, payment_frequency: 'Quincenal', modality: 'Nómina', status: 'En espera de saldos', commission_status: 'Pendiente', guia: false, pantallazo: false, cfdi: false, cat: 55.0, tasa: 35.0, created_date: '2024-04-06' },
  { id: 'cr5', client_id: 'c6', advisor_id: 'a3', product_type: 'Renovación', sales_channel: 'Asesores', financiera: 'Prestamas', amount: 175000, term_months: 60, payment_frequency: 'Mensual', modality: 'Nómina', status: 'Autorizado', commission_status: 'Pendiente', guia: true, pantallazo: true, cfdi: true, cat: 36.5, tasa: 23.0, start_date: '2023-08-25', authorized_date: '2023-08-30', created_date: '2023-08-20' },
  { id: 'cr6', client_id: 'c8', advisor_id: 'a2', product_type: 'Nuevo', sales_channel: 'Casa', financiera: 'Credito Real', amount: 95000, term_months: 48, payment_frequency: 'Mensual', modality: 'Domiciliado', status: 'Autorizado', commission_status: 'Pendiente', guia: true, pantallazo: true, cfdi: false, cat: 40.1, tasa: 26.0, start_date: '2023-12-08', authorized_date: '2023-12-12', created_date: '2023-12-03' },
  { id: 'cr7', client_id: 'c3', advisor_id: 'a4', product_type: 'Nuevo', sales_channel: 'Fuerza de Venta', financiera: 'Kondinero', amount: 35000, term_months: 24, payment_frequency: 'Quincenal', modality: 'Nómina', status: 'Iniciado', commission_status: 'Pendiente', guia: false, pantallazo: false, cfdi: false, cat: 62.0, tasa: 40.0, created_date: '2024-03-23' },
  { id: 'cr8', client_id: 'c7', advisor_id: 'a2', product_type: 'Compra', sales_channel: 'Asesores', financiera: 'Prestamas', amount: 68000, term_months: 36, payment_frequency: 'Quincenal', modality: 'Nómina', status: 'En Proceso', commission_status: 'Pendiente', guia: true, pantallazo: false, cfdi: false, cat: 44.0, tasa: 29.0, created_date: '2024-05-12' },
];

export const DEMO_TASKS = [
  { id: 't1', title: 'Llamar a María Torres para renovación', description: 'Tiene +24 meses pagando, es candidata perfecta para renovación de crédito. Mencionar nueva tasa especial.', assigned_to: 'sofia.ramirez@buddyapp.io', client_id: 'c1', priority: 'Alta', status: 'Por hacer', due_date: '2024-06-15', tags: ['Renovación', 'VIP'] },
  { id: 't2', title: 'Solicitar documentación faltante - Roberto Jiménez', description: 'Faltan: pantallazo de cuenta y CFDI del último bimestre. El trámite está detenido hasta recibirlos.', assigned_to: 'diego.martinez@buddyapp.io', client_id: 'c2', priority: 'Urgente', status: 'En progreso', due_date: '2024-06-10', tags: ['Documentos'] },
  { id: 't3', title: 'Seguimiento a lead frío - Laura Castillo', description: 'Solo ha tenido 1 interacción. Enviar información de productos disponibles y agendar llamada.', assigned_to: 'javier.soto@buddyapp.io', client_id: 'c3', priority: 'Baja', status: 'Por hacer', due_date: '2024-06-25', tags: ['CRM'] },
  { id: 't4', title: 'Confirmar dispersión - Carlos Hernández', description: 'El crédito fue autorizado. Confirmar con financiera fecha exacta de dispersión para informar al cliente.', assigned_to: 'valeria.gomez@buddyapp.io', client_id: 'c4', priority: 'Alta', status: 'Completada', due_date: '2024-06-05', tags: ['Mesa de Control'] },
  { id: 't5', title: 'Revisar nómina - Ana Patricia Reyes', description: 'Verificar que el descuento por nómina esté aplicando correctamente en el sistema del IMSS.', assigned_to: 'sofia.ramirez@buddyapp.io', client_id: 'c5', priority: 'Media', status: 'En revisión', due_date: '2024-06-20', tags: ['Cobranza'] },
];

export const DEMO_COMMUNICATIONS = [
  { id: 'cm1', client_id: 'c1', type: 'Llamada', subject: 'Interés en renovación de crédito', notes: 'La cliente mostró interés en renovar. Monto actual: $85,000. Tiene buen historial de pagos.', direction: 'Saliente', duration_minutes: 12, outcome: 'Exitoso', next_action: 'Enviar cotización', next_action_date: '2024-06-12', created_date: '2024-06-08' },
  { id: 'cm2', client_id: 'c2', type: 'WhatsApp', subject: 'Envío de lista de documentos pendientes', notes: 'Se le envió la lista por WhatsApp. Confirmó recepción.', direction: 'Saliente', outcome: 'Exitoso', next_action: 'Confirmar recepción de docs', next_action_date: '2024-06-11', created_date: '2024-06-09' },
  { id: 'cm3', client_id: 'c4', type: 'Email', subject: 'Confirmación de aprobación de crédito', notes: 'Se envió correo formal con carta de aprobación y condiciones del crédito.', direction: 'Saliente', outcome: 'Exitoso', created_date: '2024-06-07' },
  { id: 'cm4', client_id: 'c6', type: 'Llamada', subject: 'Seguimiento post-dispersión', notes: 'Cliente confirma haber recibido el dinero. Satisfecho con el servicio.', direction: 'Entrante', duration_minutes: 5, outcome: 'Exitoso', created_date: '2024-06-06' },
];

export const DEMO_OPPORTUNITIES = [
  { id: 'op1', client_id: 'c1', name: 'Renovación crédito VIP - Torres', value: 120000, probability: 85, stage: 'Propuesta', product_type: 'Renovación', source: 'Referido', assigned_to: 'sofia.ramirez@buddyapp.io', expected_close_date: '2024-06-30' },
  { id: 'op2', client_id: 'c4', name: 'Segundo crédito - Hernández', value: 180000, probability: 70, stage: 'Negociación', product_type: 'Nuevo', source: 'Referido', assigned_to: 'valeria.gomez@buddyapp.io', expected_close_date: '2024-07-15' },
  { id: 'op3', client_id: 'c6', name: 'Compra de cartera - López', value: 95000, probability: 60, stage: 'Calificado', product_type: 'Compra', source: 'Llamada', assigned_to: 'valeria.gomez@buddyapp.io', expected_close_date: '2024-07-20' },
  { id: 'op4', client_id: 'c8', name: 'Renovación - Ruiz Torres', value: 150000, probability: 45, stage: 'Prospecto', product_type: 'Renovación', source: 'Web', assigned_to: 'diego.martinez@buddyapp.io', expected_close_date: '2024-08-01' },
];

export const formatCurrency = (amount) => {
  if (!amount) return '$0';
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(amount);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return dateStr; }
};