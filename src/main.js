

import './css/variables.css';
import './css/global.css';
import './css/components.css';
import './css/responsive.css';

import { fetchCatalog } from './js/api/api.js';
import { initializeCatalog } from './js/storage/storage.js';


import {
  createService,
  updateService,
  deleteService
} from './js/services/serviceManager.js';

import {
  renderServices,
  renderBarbers,
  renderAppointments,
  renderBookingOptions
} from './js/ui/render.js';

import {
  getAllAppointments,
  createAppointment,
  cancelAppointment,
  updateAppointment
} from './js/appointments/appointments.js';


let catalog = null;


// ELEMENTOS DEL DOM

const appointmentForm = document.querySelector('#appointment-form');
const formMessage = document.querySelector('#form-message');

const serviceForm = document.querySelector('#service-form');
const serviceMessage = document.querySelector('#service-message');

const editServiceForm = document.querySelector('#edit-service-form');
const editServiceMessage = document.querySelector('#edit-service-message');
const servicesContainer = document.querySelector('#services-container');

const appointmentsContainer = document.querySelector('#appointments-container');
const appointmentSearch = document.querySelector('#appointment-search');

const appointmentStatusFilter = document.querySelector('#appointment-status-filter');
const appointmentBarberFilter = document.querySelector('#appointment-barber-filter');
const appointmentDateFilter = document.querySelector('#appointment-date-filter');
const clearAppointmentFilters = document.querySelector('#clear-appointment-filters');

const editAppointmentSection = document.querySelector('#edit-appointment-section');
const editAppointmentForm = document.querySelector('#edit-appointment-form');
const editAppointmentMessage = document.querySelector('#edit-appointment-message');

const dateInput = document.querySelector('#appointmentDate');



// FUNCIONES GENERALES

function getLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


// Establecer fecha mínima
dateInput.min = getLocalDate();


// INICIALIZAR APLICACIÓN

async function initializeApp() {

  const barbersContainer = document.querySelector('#barbers-container');

  servicesContainer.textContent = 'Cargando servicios...';
  barbersContainer.textContent = 'Cargando barberos...';

  try {
    const initialCatalog = await fetchCatalog();

    catalog = initializeCatalog(initialCatalog);

    renderServices(catalog.services);
    renderBarbers(catalog.barbers);
    renderBookingOptions(catalog.services, catalog.barbers);

    appointmentBarberFilter.innerHTML = `
  <option value="all">Todos los barberos</option>
  ${catalog.barbers
    .map(barber => `
      <option value="${barber.id}">
        ${barber.name}
      </option>
    `)
    .join('')}
`;
    renderAppointments(getAllAppointments());

  } catch (error) {
    console.error('Error al inicializar BarberAgend:', error);

    servicesContainer.textContent =
      'No fue posible cargar los servicios. Intenta recargar la página.';

    barbersContainer.textContent =
      'No fue posible cargar los barberos.';
  }
}

initializeApp();


appointmentForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!catalog) {
    formMessage.textContent = 'El catálogo todavía no está disponible.';
    formMessage.className = 'error';
    return;
  }

  const data = {
    clientName: document.querySelector('#clientName').value,
    clientPhone: document.querySelector('#clientPhone').value,
    serviceId: document.querySelector('#serviceId').value,
    barberId: document.querySelector('#barberId').value,
    date: document.querySelector('#appointmentDate').value,
    time: document.querySelector('#appointmentTime').value
  };

  // Validar teléfono
  if (!/^\d{10}$/.test(data.clientPhone.trim())) {
    formMessage.textContent =
      'El teléfono debe contener exactamente 10 dígitos.';
    formMessage.className = 'error';
    return;
  }

  // Validar fecha y hora futura
  const appointmentDate = new Date(`${data.date}T${data.time}:00`);

  if (appointmentDate <= new Date()) {
    formMessage.textContent =
      'Selecciona una fecha y hora futura.';
    formMessage.className = 'error';
    return;
  }

  // Crear reservación
  const result = createAppointment(data, catalog);

  formMessage.textContent = result.message;
  formMessage.className = result.success ? 'success' : 'error';

  if (!result.success) return;

  // Actualizar reservaciones
  renderAppointments(getAllAppointments());

  // Limpiar formulario
  appointmentForm.reset();
});


// EVENTO: BUSCAR RESERVACIONES

function filterAppointments() {
  const searchTerm = appointmentSearch.value
    .trim()
    .toLowerCase();

  const selectedStatus = appointmentStatusFilter.value;
  const selectedBarber = appointmentBarberFilter.value;
  const selectedDate = appointmentDateFilter.value;

  const appointments = getAllAppointments();

  const filteredAppointments = appointments.filter(appointment => {

    // Buscar por nombre o teléfono
    const matchesSearch =
      appointment.clientName.toLowerCase().includes(searchTerm) ||
      appointment.clientPhone.includes(searchTerm);

    // Filtrar por estado
    const matchesStatus =
      selectedStatus === 'all' ||
      appointment.status === selectedStatus;

    // Filtrar por barbero
    const matchesBarber =
      selectedBarber === 'all' ||
      String(appointment.barberId) === selectedBarber;

    // Filtrar por fecha
    const matchesDate =
      selectedDate === '' ||
      appointment.date === selectedDate;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesBarber &&
      matchesDate
    );
  });

  renderAppointments(filteredAppointments, true);
}

appointmentSearch.addEventListener('input', filterAppointments);

appointmentStatusFilter.addEventListener('change', filterAppointments);

appointmentBarberFilter.addEventListener('change', filterAppointments);

appointmentDateFilter.addEventListener('change', filterAppointments);

clearAppointmentFilters.addEventListener('click', () => {
  appointmentSearch.value = '';
  appointmentStatusFilter.value = 'all';
  appointmentBarberFilter.value = 'all';
  appointmentDateFilter.value = '';

  filterAppointments();
});

// EVENTO: REGISTRAR RESERVACIÓN

appointmentsContainer.addEventListener('click', (event) => {
  const button = event.target.closest('.edit-appointment-button');

  if (!button || !catalog) return;

  const appointmentId = button.dataset.id;

  const appointment = getAllAppointments().find(
    item => String(item.id) === String(appointmentId)
  );

  if (!appointment || appointment.status === 'cancelled') return;

  const editServiceSelect = document.querySelector('#editAppointmentServiceId');
  const editBarberSelect = document.querySelector('#editBarberId');

  // Incluir servicios activos y el servicio actual
  const availableServices = catalog.services.filter(
    service =>
      service.active !== false ||
      String(service.id) === String(appointment.serviceId)
  );

  editServiceSelect.innerHTML = `
    <option value="">Selecciona un servicio</option>
    ${availableServices.map(service => `
      <option value="${service.id}">
        ${service.name} - $${service.price} MXN
        ${service.active === false ? '(No disponible)' : ''}
      </option>
    `).join('')}
  `;

  // Incluir barberos activos y el barbero actual
  const availableBarbers = catalog.barbers.filter(
    barber =>
      barber.active !== false ||
      String(barber.id) === String(appointment.barberId)
  );

  editBarberSelect.innerHTML = `
    <option value="">Selecciona un barbero</option>
    ${availableBarbers.map(barber => `
      <option value="${barber.id}">
        ${barber.name}
        ${barber.active === false ? '(No disponible)' : ''}
      </option>
    `).join('')}
  `;

  // Cargar información de la reservación
  document.querySelector('#editAppointmentId').value = appointment.id;
  document.querySelector('#editClientName').value = appointment.clientName;
  document.querySelector('#editClientPhone').value = appointment.clientPhone;
  document.querySelector('#editAppointmentDate').value = appointment.date;
  document.querySelector('#editAppointmentTime').value = appointment.time;

  // Seleccionar valores actuales
  editServiceSelect.value = String(appointment.serviceId);
  editBarberSelect.value = String(appointment.barberId);

  editAppointmentMessage.textContent = '';

  editAppointmentSection.hidden = false;

  editAppointmentSection.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });
});

// EVENTO: REGISTRAR SERVICIO


serviceForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!catalog) {
    serviceMessage.textContent =
      'El catálogo todavía no está disponible.';
    serviceMessage.className = 'error';
    return;
  }

  const data = {
    name: document.querySelector('#serviceName').value,
    description: document.querySelector('#serviceDescription').value,
    price: document.querySelector('#servicePrice').value,
    duration: document.querySelector('#serviceDuration').value
  };

  const result = createService(data);

  serviceMessage.textContent = result.message;
  serviceMessage.className = result.success ? 'success' : 'error';

  if (!result.success) {
    return;
  }

  serviceForm.reset();

  catalog.services = [...catalog.services, result.service];

  renderServices(catalog.services);
  renderBookingOptions(catalog.services, catalog.barbers);
});


 // Detectar clics en los botones Editar
servicesContainer.addEventListener('click', (event) => {

  const deleteButton = event.target.closest('.delete-service-button');

if (deleteButton) {
  const serviceId = deleteButton.dataset.id;

  const confirmation = confirm(
    '¿Estás seguro de que deseas desactivar este servicio?'
  );

  if (!confirmation) return;

  const result = deleteService(serviceId);

  if (!result.success) {
    alert(result.message);
    return;
  }

  catalog.services = catalog.services.map(service =>
    String(service.id) === String(serviceId)
      ? { ...service, active: false }
      : service
  );

  renderServices(catalog.services);
  renderBookingOptions(catalog.services, catalog.barbers);

  alert(result.message);
  return;
}

  const button = event.target.closest('.edit-service-button');

  if (!button) return;

  

  const serviceId = button.dataset.id;

  const service = catalog.services.find(
    item => String(item.id) === String(serviceId)
  );

  if (!service) return;

  // Mostrar formulario de edición
  editServiceForm.hidden = false;

  // Cargar información del servicio
  document.querySelector('#editServiceId').value = service.id;
  document.querySelector('#editServiceName').value = service.name;
  document.querySelector('#editServiceDescription').value = service.description;
  document.querySelector('#editServicePrice').value = service.price;
  document.querySelector('#editServiceDuration').value = service.duration;

  editServiceMessage.textContent = '';

  editServiceForm.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });
});


editServiceForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!catalog) return;

  const serviceId = document.querySelector('#editServiceId').value;

  const data = {
    name: document.querySelector('#editServiceName').value,
    description: document.querySelector('#editServiceDescription').value,
    price: document.querySelector('#editServicePrice').value,
    duration: document.querySelector('#editServiceDuration').value
  };

  const result = updateService(serviceId, data);

  editServiceMessage.textContent = result.message;
  editServiceMessage.className = result.success ? 'success' : 'error';

  if (!result.success) return;

  // Actualizar el catálogo en memoria
  catalog.services = catalog.services.map(service =>
    String(service.id) === String(serviceId)
      ? result.service
      : service
  );

  // Actualizar la interfaz
  renderServices(catalog.services);
  renderBookingOptions(catalog.services, catalog.barbers);

  // Ocultar y limpiar el formulario
  editServiceForm.reset();
  editServiceForm.hidden = true;
});
document.querySelector('#cancel-edit-service')
  .addEventListener('click', () => {
    editServiceForm.reset();
    editServiceForm.hidden = true;
    editServiceMessage.textContent = '';
  });




editAppointmentForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!catalog) return;

  const appointmentId = document.querySelector('#editAppointmentId').value;

  const data = {
    clientName: document.querySelector('#editClientName').value,
    clientPhone: document.querySelector('#editClientPhone').value,
    serviceId: document.querySelector('#editAppointmentServiceId').value,
    barberId: document.querySelector('#editBarberId').value,
    date: document.querySelector('#editAppointmentDate').value,
    time: document.querySelector('#editAppointmentTime').value
  };

  // Validar teléfono
  if (!/^\d{10}$/.test(data.clientPhone.trim())) {
    editAppointmentMessage.textContent =
      'El teléfono debe contener exactamente 10 dígitos.';
    editAppointmentMessage.className = 'error';
    return;
  }

  // Validar fecha y hora futura
  const appointmentDate = new Date(`${data.date}T${data.time}:00`);

  if (appointmentDate <= new Date()) {
    editAppointmentMessage.textContent =
      'Selecciona una fecha y hora futura.';
    editAppointmentMessage.className = 'error';
    return;
  }

  const result = updateAppointment(appointmentId, data, catalog);

  editAppointmentMessage.textContent = result.message;
  editAppointmentMessage.className = result.success ? 'success' : 'error';

  if (!result.success) return;

  renderAppointments(getAllAppointments());

  editAppointmentForm.reset();
  editAppointmentSection.hidden = true;
});

document.querySelector('#cancel-edit-appointment')
  .addEventListener('click', () => {
    editAppointmentForm.reset();
    editAppointmentSection.hidden = true;
    editAppointmentMessage.textContent = '';
  });


appointmentsContainer.addEventListener('click', (event) => {
  const button = event.target.closest('.cancel-appointment-button');

  if (!button) return;

  const appointmentId = button.dataset.id;

  const confirmation = confirm(
    '¿Estás seguro de que deseas cancelar esta reservación?'
  );

  if (!confirmation) return;

  const result = cancelAppointment(appointmentId);

  if (!result.success) {
    alert(result.message);
    return;
  }

  renderAppointments(getAllAppointments());

  alert(result.message);
});

