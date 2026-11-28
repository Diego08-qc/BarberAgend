
const STORAGE_KEYS = {
  appointments: 'barberagend_appointments',
  services: 'barberagend_services',
  barbers: 'barberagend_barbers'
};

function readData(key) {
  try {
    const data = localStorage.getItem(key);

    if (data === null) {
      return null;
    }

    const parsedData = JSON.parse(data);

    if (!Array.isArray(parsedData)) {
      throw new Error(`Los datos de ${key} no tienen un formato válido.`);
    }

    return parsedData;

  } catch (error) {
    console.error(`Error al recuperar ${key}:`, error);
    return null;
  }
}

function writeData(key, data) {
  try {
    if (!Array.isArray(data)) {
      throw new Error('La información debe ser un arreglo.');
    }

    localStorage.setItem(key, JSON.stringify(data));

    return true;

  } catch (error) {
    console.error(`Error al guardar ${key}:`, error);
    return false;
  }
}


function initializeData(key, initialData) {
  try {
    const storedData = localStorage.getItem(key);

    if (storedData !== null) {
      const parsedData = JSON.parse(storedData);

      if (!Array.isArray(parsedData)) {
        throw new Error(`Los datos de ${key} no tienen un formato válido.`);
      }

      return parsedData;
    }

    if (!Array.isArray(initialData)) {
      throw new Error(`Los datos iniciales de ${key} no son válidos.`);
    }

    if (!writeData(key, initialData)) {
      throw new Error(`No fue posible inicializar ${key}.`);
    }

    return initialData;

  } catch (error) {
    console.error(`Error al inicializar ${key}:`, error);
    throw error;
  }
}

export function initializeCatalog(catalog) {
  return {
    services: initializeData(STORAGE_KEYS.services, catalog.services),
    barbers: initializeData(STORAGE_KEYS.barbers, catalog.barbers)
  };
}

export function getServices() {
  return readData(STORAGE_KEYS.services) ?? [];
}

export function saveServices(services) {
  return writeData(STORAGE_KEYS.services, services);
}

export function getBarbers() {
  return readData(STORAGE_KEYS.barbers) ?? [];
}

export function saveBarbers(barbers) {
  return writeData(STORAGE_KEYS.barbers, barbers);
}

export function getAppointments() {
  return readData(STORAGE_KEYS.appointments) ?? [];
}

export function saveAppointments(appointments) {
  return writeData(STORAGE_KEYS.appointments, appointments);
}
