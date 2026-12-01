// Utilidades para manejar umbrales de sensores

const DEFAULT_THRESHOLDS = {
  extrusion: {
    temperatura: { min: 180, max: 190 }
  },
  printing: {
    nivelTinta: { min: 20, max: 100 }
  },
  lacquering: {
    flujoLaca: { min: 10, max: 15 }
  },
  oven: {
    temperatura: { min: 80, max: 100 }
  },
  washing1: {
    flujoAgua: { min: 15, max: 20 }
  },
  necking: {
    contadorPiezas: { min: 0, max: Infinity }
  },
  trimming: {
    contadorPiezas: { min: 0, max: Infinity }
  },
  washing2: {
    flujoAgua: { min: 13, max: 18 }
  }
}

// Cargar umbrales desde localStorage
export const loadThresholds = () => {
  try {
    const saved = localStorage.getItem('sensorThresholds')
    if (saved) {
      const parsed = JSON.parse(saved)
      // Combinar con defaults para asegurar que todas las estaciones tengan umbrales
      return { ...DEFAULT_THRESHOLDS, ...parsed }
    }
  } catch (error) {
    console.error('Error loading thresholds:', error)
  }
  return DEFAULT_THRESHOLDS
}

// Guardar umbrales en localStorage
export const saveThresholds = (thresholds) => {
  try {
    localStorage.setItem('sensorThresholds', JSON.stringify(thresholds))
  } catch (error) {
    console.error('Error saving thresholds:', error)
  }
}

// Verificar si un valor está dentro del rango seguro
export const isValueInRange = (value, min, max) => {
  if (max === Infinity) return value >= min
  return value >= min && value <= max
}

// Obtener el estado de una métrica basado en umbrales
export const getMetricStatus = (value, min, max) => {
  if (value === null || value === undefined || value === '--') return 'unknown'
  if (isValueInRange(value, min, max)) return 'safe'
  return 'warning'
}
