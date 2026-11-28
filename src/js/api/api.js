
export async function fetchCatalog() {
  try {
    const response = await fetch('/data/catalog.json');

    if (!response.ok) {
      throw new Error(
        `Error HTTP: ${response.status}`
      );
    }

    const data = await response.json();

    // Validar la estructura recibida
    if (
      !Array.isArray(data.services) ||
      !Array.isArray(data.barbers)
    ) {
      throw new Error('Formato del catálogo inválido');
    }

    return data;

  } catch (error) {
    console.error('Error al cargar el catálogo:', error);
    throw error;
  }
}
