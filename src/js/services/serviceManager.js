
import { getServices, saveServices } from '../storage/storage.js';

// Registrar un nuevo servicio
export function createService(data) {

  // 1. Validar los datos recibidos
  const name = data.name.trim();
  const description = data.description.trim();
  const price = Number(data.price);
  const duration = Number(data.duration);

  if (!name || !description || !Number.isFinite(price) ||
      !Number.isInteger(duration) || price <= 0 || duration <= 0) {
    return {
      success: false,
      message: 'Verifica que todos los campos sean válidos.'
    };
  }

  // 2. Recuperar los servicios existentes
  const services = getServices();

  // 3. Evitar nombres duplicados
  const duplicate = services.some(
    service => service.name.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    return {
      success: false,
      message: 'Ya existe un servicio con ese nombre.'
    };
  }

  // 4. Crear el nuevo servicio
  const newService = {
    id: Date.now(),
    name,
    description,
    price,
    duration,
    active: true
  };

  // 5. Agregarlo al catálogo
  services.push(newService);

  // 6. Guardar los cambios
  const saved = saveServices(services);

  if (!saved) {
    return {
      success: false,
      message: 'No fue posible guardar el servicio.'
    };
  }

  return {
    success: true,
    message: 'Servicio registrado correctamente.',
    service: newService
  };
}


// Actualizar un servicio existente
export function updateService(id, data) {
  const name = data.name.trim();
  const description = data.description.trim();
  const price = Number(data.price);
  const duration = Number(data.duration);

  if (
    !name ||
    !description ||
    !Number.isFinite(price) ||
    !Number.isInteger(duration) ||
    price <= 0 ||
    duration <= 0
  ) {
    return {
      success: false,
      message: 'Verifica que todos los campos sean válidos.'
    };
  }

  const services = getServices();

  const serviceIndex = services.findIndex(
    service => String(service.id) === String(id)
  );

  if (serviceIndex === -1) {
    return {
      success: false,
      message: 'No se encontró el servicio seleccionado.'
    };
  }

  const duplicate = services.some(
    service =>
      String(service.id) !== String(id) &&
      service.name.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    return {
      success: false,
      message: 'Ya existe otro servicio con ese nombre.'
    };
  }

  const updatedService = {
    ...services[serviceIndex],
    name,
    description,
    price,
    duration
  };

  services[serviceIndex] = updatedService;

  const saved = saveServices(services);

  if (!saved) {
    return {
      success: false,
      message: 'No fue posible actualizar el servicio.'
    };
  }

  return {
    success: true,
    message: 'Servicio actualizado correctamente.',
    service: updatedService
  };
}


export function deleteService(id) {
  const services = getServices();

  const serviceIndex = services.findIndex(
    service => String(service.id) === String(id)
  );

  if (serviceIndex === -1) {
    return {
      success: false,
      message: 'No se encontró el servicio.'
    };
  }

  if (services[serviceIndex].active === false) {
    return {
      success: false,
      message: 'Este servicio ya está desactivado.'
    };
  }

  services[serviceIndex] = {
    ...services[serviceIndex],
    active: false
  };

  const saved = saveServices(services);

  if (!saved) {
    return {
      success: false,
      message: 'No fue posible desactivar el servicio.'
    };
  }

  return {
    success: true,
    message: 'Servicio desactivado correctamente.'
  };
}

