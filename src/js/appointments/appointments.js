
import { getAppointments, saveAppointments } from '../storage/storage.js';

// Obtener todas las reservaciones
export function getAllAppointments() {
  return getAppointments();
}

// Registrar una reservación
export function createAppointment(data, catalog) {
const service = catalog.services.find(
  item => String(item.id) === String(data.serviceId)
);

const barber = catalog.barbers.find(
  item => String(item.id) === String(data.barberId)
);

  if (!service || !barber || !barber.active) {
    return {
      success: false,
      message: 'El servicio o barbero seleccionado no está disponible.'
    };
  }

  const appointments = getAppointments();

  const occupied = isTimeOccupied(
    appointments,
    data,
    service.duration
  );

  if (occupied) {
    return {
      success: false,
      message: 'Este barbero ya tiene una reservación en ese horario.'
    };
  }

  const end = getMinutes(data.time) + service.duration;

  const appointment = {
    id: Date.now(),
    clientName: data.clientName.trim(),
    clientPhone: data.clientPhone.trim(),
    serviceId: service.id,
    serviceName: service.name,
    barberId: barber.id,
    barberName: barber.name,
    date: data.date,
    time: data.time,
    endTime: getTimeString(end),
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  appointments.push(appointment);

  const saved = saveAppointments(appointments);

  if (!saved) {
    return {
      success: false,
      message: 'No fue posible guardar la reservación.'
    };
  }

  return {
    success: true,
    message: '¡Tu reservación fue confirmada!',
    appointment
  };
}

// Convertir una hora HH:MM a minutos
function getMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
}

// Convertir minutos a formato HH:MM
function getTimeString(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`;
}


function isTimeOccupied(appointments, data, duration, excludeId = null) {
  const start = getMinutes(data.time);
  const end = start + duration;

  return appointments.some(appointment => {
    if (
      appointment.date !== data.date ||
      String(appointment.barberId) !== String(data.barberId) ||
      appointment.status === 'cancelled' ||
      String(appointment.id) === String(excludeId)
    ) {
      return false;
    }

    const existingStart = getMinutes(appointment.time);
    const existingEnd = getMinutes(appointment.endTime);

    return start < existingEnd && end > existingStart;
  });
}



// cancelar una reservación
export function cancelAppointment(id) {
  const appointments = getAppointments();

  const appointmentIndex = appointments.findIndex(
    appointment => String(appointment.id) === String(id)
  );

  if (appointmentIndex === -1) {
    return {
      success: false,
      message: 'No se encontró la reservación.'
    };
  }

  if (appointments[appointmentIndex].status === 'cancelled') {
    return {
      success: false,
      message: 'Esta reservación ya está cancelada.'
    };
  }

  appointments[appointmentIndex] = {
    ...appointments[appointmentIndex],
    status: 'cancelled'
  };

  const saved = saveAppointments(appointments);

  if (!saved) {
    return {
      success: false,
      message: 'No fue posible cancelar la reservación.'
    };
  }

  return {
    success: true,
    message: 'Reservación cancelada correctamente.'
  };
}



export function updateAppointment(id, data, catalog) {
  const appointments = getAppointments();

  const appointmentIndex = appointments.findIndex(
    appointment => String(appointment.id) === String(id)
  );

  if (appointmentIndex === -1) {
    return {
      success: false,
      message: 'No se encontró la reservación.'
    };
  }

  const currentAppointment = appointments[appointmentIndex];

  if (currentAppointment.status === 'cancelled') {
    return {
      success: false,
      message: 'No puedes modificar una reservación cancelada.'
    };
  }

  const service = catalog.services.find(
    item => String(item.id) === String(data.serviceId)
  );

  const barber = catalog.barbers.find(
    item => String(item.id) === String(data.barberId)
  );

  const isSameService =
    String(service?.id) === String(currentAppointment.serviceId);

  const isSameBarber =
    String(barber?.id) === String(currentAppointment.barberId);

  if (
    !service ||
    (!service.active && !isSameService) ||
    !barber ||
    (!barber.active && !isSameBarber)
  ) {
    return {
      success: false,
      message: 'El servicio o barbero seleccionado no está disponible.'
    };
  }

  const occupied = isTimeOccupied(
    appointments,
    data,
    service.duration,
    id
  );

  if (occupied) {
    return {
      success: false,
      message: 'Este barbero ya tiene una reservación en ese horario.'
    };
  }

  const updatedAppointment = {
    ...currentAppointment,
    clientName: data.clientName.trim(),
    clientPhone: data.clientPhone.trim(),
    serviceId: service.id,
    serviceName: service.name,
    barberId: barber.id,
    barberName: barber.name,
    date: data.date,
    time: data.time,
    endTime: getTimeString(
      getMinutes(data.time) + service.duration
    )
  };

  appointments[appointmentIndex] = updatedAppointment;

  const saved = saveAppointments(appointments);

  if (!saved) {
    return {
      success: false,
      message: 'No fue posible actualizar la reservación.'
    };
  }

  return {
    success: true,
    message: 'Reservación actualizada correctamente.',
    appointment: updatedAppointment
  };
}
