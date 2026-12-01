import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import './StationModal.css'

const stationConfig = {
  extrusion: {
    title: 'EXTRUSIÓN',
    icon: '⚙️',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C', color: '#f59e0b', min: 180, max: 190 },
      { key: 'presion', label: 'Presión', unit: 'bar', color: '#00d4ff', min: 40, max: 50 },
      { key: 'velocidad', label: 'Velocidad', unit: 'rpm', color: '#10b981', min: 115, max: 125 }
    ]
  },
  printing: {
    title: 'IMPRESIÓN',
    icon: '🖨️',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C', color: '#f59e0b', min: 70, max: 80 },
      { key: 'velocidadImpresion', label: 'Velocidad', unit: '%', color: '#00d4ff', min: 90, max: 100 },
      { key: 'nivelTinta', label: 'Nivel de Tinta', unit: '%', color: '#7c3aed', min: 0, max: 100 }
    ]
  },
  lacquering: {
    title: 'LACADO',
    icon: '🎨',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C', color: '#f59e0b', min: 55, max: 65 },
      { key: 'flujoLaca', label: 'Flujo de Laca', unit: 'L/min', color: '#00d4ff', min: 10, max: 15 },
      { key: 'presion', label: 'Presión', unit: 'bar', color: '#10b981', min: 7, max: 9 }
    ]
  },
  oven: {
    title: 'HORNO',
    icon: '🔥',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C', color: '#ef4444', min: 210, max: 230 },
      { key: 'humedad', label: 'Humedad', unit: '%', color: '#00d4ff', min: 10, max: 20 },
      { key: 'tiempoCoccion', label: 'Tiempo de Cocción', unit: 'min', color: '#f59e0b', min: 40, max: 50 }
    ]
  },
  washing1: {
    title: 'LAVADO 1',
    icon: '💧',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C', color: '#00d4ff', min: 50, max: 60 },
      { key: 'flujoAgua', label: 'Flujo de Agua', unit: 'L/min', color: '#10b981', min: 15, max: 20 },
      { key: 'nivelDetergente', label: 'Nivel Detergente', unit: '%', color: '#7c3aed', min: 0, max: 100 },
      { key: 'ph', label: 'pH', unit: '', color: '#f59e0b', min: 6.5, max: 7.5 }
    ]
  },
  trimming: {
    title: 'RECORTE',
    icon: '✂️',
    metrics: [
      { key: 'velocidad', label: 'Velocidad', unit: 'rpm', color: '#00d4ff', min: 105, max: 115 },
      { key: 'precision', label: 'Precisión', unit: '%', color: '#10b981', min: 99, max: 100 },
      { key: 'contadorPiezas', label: 'Piezas Procesadas', unit: '', color: '#7c3aed', min: 0, max: Infinity }
    ]
  },
  necking: {
    title: 'NECKING/FLANGING',
    icon: '🔧',
    metrics: [
      { key: 'presion', label: 'Presión', unit: 'bar', color: '#00d4ff', min: 20, max: 30 },
      { key: 'velocidad', label: 'Velocidad', unit: 'rpm', color: '#10b981', min: 90, max: 100 },
      { key: 'contadorPiezas', label: 'Piezas Procesadas', unit: '', color: '#7c3aed', min: 0, max: Infinity }
    ]
  },
  washing2: {
    title: 'LAVADO 2',
    icon: '💧',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C', color: '#00d4ff', min: 45, max: 55 },
      { key: 'flujoAgua', label: 'Flujo de Agua', unit: 'L/min', color: '#10b981', min: 13, max: 18 },
      { key: 'nivelDetergente', label: 'Nivel Detergente', unit: '%', color: '#7c3aed', min: 0, max: 100 },
      { key: 'ph', label: 'pH', unit: '', color: '#f59e0b', min: 6.5, max: 7.5 }
    ]
  }
}

const StationModal = ({ stationId, data, onClose }) => {
  const [currentData, setCurrentData] = useState(data)
  const config = stationConfig[stationId]

  useEffect(() => {
    setCurrentData(data)
  }, [data])

  if (!config || !currentData) return null

  const getStatusColor = (value, min, max) => {
    if (value >= min && value <= max) return 'var(--success)'
    return 'var(--warning)'
  }

  const getPercentage = (value, min, max) => {
    if (max === Infinity) return 50
    return ((value - min) / (max - min)) * 100
  }

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="modal-header">
            <div className="modal-title-section">
              <span className="modal-icon">{config.icon}</span>
              <h2 className="modal-title">{config.title}</h2>
            </div>
            <button className="modal-close" onClick={onClose}>
              ✕
            </button>
          </div>

          <div className="modal-body">
            <div className="status-badge">
              <span className={`status-indicator ${currentData.estado === 'operando' ? 'operating' : 'stopped'}`}></span>
              <span>{currentData.estado === 'operando' ? 'Operando' : 'Detenido'}</span>
            </div>

            <div className="metrics-grid">
              {config.metrics.map((metric) => {
                const value = currentData[metric.key]
                const percentage = getPercentage(value, metric.min, metric.max)
                const statusColor = getStatusColor(value, metric.min, metric.max)

                return (
                  <motion.div
                    key={metric.key}
                    className="metric-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.05, zIndex: 10 }}
                  >
                    <div className="metric-header">
                      <span className="metric-label">{metric.label}</span>
                      <span className="metric-value" style={{ color: metric.color }}>
                        {typeof value === 'number' ? value.toFixed(metric.key === 'ph' ? 1 : metric.key.includes('contador') ? 0 : 1) : value}
                        <span className="metric-unit">{metric.unit}</span>
                      </span>
                    </div>
                    
                    {metric.max !== Infinity && (
                      <div className="metric-bar-container">
                        <motion.div
                          className="metric-bar"
                          style={{ 
                            backgroundColor: metric.color,
                            boxShadow: `0 0 20px ${metric.color}40`
                          }}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                      </div>
                    )}

                    <div className="metric-range">
                      <span>Min: {metric.min}{metric.unit}</span>
                      <span>Max: {metric.max === Infinity ? '∞' : `${metric.max}${metric.unit}`}</span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          <div className="modal-footer">
            <div className="real-time-indicator">
              <span className="pulse-dot"></span>
              <span>Tiempo Real</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default StationModal
