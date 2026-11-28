


export function renderServices(services) {
  const container = document.querySelector('#services-container');

  // Mostrar únicamente servicios activos
  const activeServices = services.filter(
    service => service.active !== false
  );

  if (activeServices.length === 0) {
    container.innerHTML = `
      <p class="empty-state">No hay servicios disponibles.</p>
    `;
    return;
  }

  const html = activeServices.map(service => `
    <article class="service-card">
      <div class="service-icon">✂</div>

      <h3>${service.name}</h3>

      <p>${service.description}</p>

      <div class="service-details">
        <span>$${service.price} MXN</span>
        <span>${service.duration} min</span>
      </div>

      <button
        type="button"
        class="btn btn-primary edit-service-button"
        data-id="${service.id}"
      >
        Editar
      </button>

      <button
        type="button"
        class="btn btn-danger delete-service-button"
        data-id="${service.id}"
      >
        Desactivar
      </button>
    </article>
  `).join('');

  container.innerHTML = html;
}




export function renderBarbers(barbers) {
  const container = document.querySelector('#barbers-container');

  const html = barbers.map(barber => `
    <article class="barber-card">
      <div class="barber-avatar">
        ${barber.name.charAt(0)}
      </div>

      <h3>${barber.name}</h3>

      <p>${barber.specialty}</p>

      <span class="barber-status">
        ${barber.active ? 'Disponible' : 'No disponible'}
      </span>
    </article>
  `).join('');

  container.innerHTML = html;
}


function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}




export function renderAppointments(appointments, hasActiveFilters = false) {
  const container = document.querySelector('#appointments-container');
  const counter = document.querySelector('#appointments-count');

  const activeAppointments = appointments.filter(
    appointment => appointment.status !== 'cancelled'
  );

  counter.textContent = activeAppointments.length;

  if (appointments.length === 0) {
    container.innerHTML = `
      <p class="empty-state">
        ${
          hasActiveFilters
            ? 'No se encontraron reservaciones con los filtros seleccionados.'
            : 'Todavía no hay reservaciones registradas.'
        }
      </p>
    `;
    return;
  }

  const html = appointments.map(appointment => `
    <article class="appointment-card">
      <h3>${escapeHTML(appointment.clientName)}</h3>

      <p>Teléfono: ${escapeHTML(appointment.clientPhone)}</p>
      <p>Servicio: ${escapeHTML(appointment.serviceName)}</p>
      <p>Barbero: ${escapeHTML(appointment.barberName)}</p>
      <p>Fecha: ${escapeHTML(appointment.date)}</p>
      <p>Horario: ${escapeHTML(appointment.time)} - ${escapeHTML(appointment.endTime)}</p>

        <span class="appointment-status ${
          appointment.status === 'cancelled' ? 'cancelled' : 'confirmed'
      }">
          ${appointment.status === 'cancelled' ? 'Cancelada' : 'Confirmada'}
        </span>

      ${appointment.status !== 'cancelled' ? `
        <button
          type="button"
          class="btn btn-primary edit-appointment-button"
          data-id="${appointment.id}"
        >
          Editar reservación
        </button>

        <button
          type="button"
          class="btn btn-danger cancel-appointment-button"
          data-id="${appointment.id}"
        >
          Cancelar reservación
        </button>
      ` : ''}
    </article>
  `).join('');

  container.innerHTML = html;
}




export function renderBookingOptions(services, barbers) {
  const serviceSelect = document.querySelector('#serviceId');
  const barberSelect = document.querySelector('#barberId');

  // Limpiar y cargar servicios
  serviceSelect.innerHTML = `
    <option value="">Selecciona un servicio</option>
  `;

  serviceSelect.innerHTML += services
    .filter(service => service.active !== false)
    .map(service => `
      <option value="${service.id}">
        ${service.name} - $${service.price} MXN
      </option>
    `)
    .join('');

  // Limpiar y cargar barberos
  barberSelect.innerHTML = `
    <option value="">Selecciona un barbero</option>
  `;

  barberSelect.innerHTML += barbers
    .filter(barber => barber.active !== false)
    .map(barber => `
      <option value="${barber.id}">
        ${barber.name}
      </option>
    `)
    .join('');
}


