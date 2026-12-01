import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { loadThresholds, saveThresholds } from '../utils/thresholds'
import './ThresholdConfig.css'

const stationConfig = {
  extrusion: {
    name: 'EXTRUSIÓN',
    icon: '⚙️',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C' }
    ]
  },
  printing: {
    name: 'IMPRESIÓN',
    icon: '🖨️',
    metrics: [
      { key: 'nivelTinta', label: 'Nivel de Tinta', unit: '%' }
    ]
  },
  lacquering: {
    name: 'LACADO',
    icon: '🎨',
    metrics: [
      { key: 'flujoLaca', label: 'Flujo de Laca', unit: 'L/min' }
    ]
  },
  oven: {
    name: 'HORNO',
    icon: '🔥',
    metrics: [
      { key: 'temperatura', label: 'Temperatura', unit: '°C' }
    ]
  },
  washing1: {
    name: 'LAVADO 1',
    icon: '💧',
    metrics: [
      { key: 'flujoAgua', label: 'Flujo de Agua', unit: 'L/min' }
    ]
  },
  necking: {
    name: 'NECKING',
    icon: '🔧',
    metrics: [
      { key: 'contadorPiezas', label: 'Contador de Piezas', unit: '' }
    ]
  },
  trimming: {
    name: 'RECORTE',
    icon: '✂️',
    metrics: [
      { key: 'contadorPiezas', label: 'Contador de Piezas', unit: '' }
    ]
  },
  washing2: {
    name: 'LAVADO 2',
    icon: '💧',
    metrics: [
      { key: 'flujoAgua', label: 'Flujo de Agua', unit: 'L/min' }
    ]
  }
}

const ThresholdConfig = ({ isOpen, onClose, stationId, onSave }) => {
  const [thresholds, setThresholds] = useState({})
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (isOpen && stationId) {
      const saved = loadThresholds()
      const stationThresholds = saved[stationId] || {}
      setThresholds(stationThresholds)
      setHasChanges(false)
    }
  }, [isOpen, stationId])

  const config = stationConfig[stationId]
  if (!config) return null

  const handleChange = (metricKey, field, value) => {
    const numValue = field === 'max' && value === '' ? Infinity : parseFloat(value) || 0
    setThresholds(prev => ({
      ...prev,
      [metricKey]: {
        ...prev[metricKey],
        [field]: numValue
      }
    }))
    setHasChanges(true)
  }

  const handleSave = () => {
    const allThresholds = loadThresholds()
    allThresholds[stationId] = thresholds
    saveThresholds(allThresholds)
    setHasChanges(false)
    if (onSave) onSave()
    onClose()
  }

  const handleCancel = () => {
    const saved = loadThresholds()
    setThresholds(saved[stationId] || {})
    setHasChanges(false)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="threshold-overlay"
          onClick={handleCancel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="threshold-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
          >
            <div className="threshold-header">
              <div className="threshold-title-section">
                <span className="threshold-icon">{config.icon}</span>
                <h2 className="threshold-title">Configurar {config.name}</h2>
              </div>
              <button className="threshold-close" onClick={handleCancel}>
                ✕
              </button>
            </div>

            <div className="threshold-body">
              <p className="threshold-description">
                Define los rangos seguros para cada métrica. La tarjeta se pondrá <span className="safe-text">verde</span> cuando el valor esté dentro del rango, y <span className="warning-text">roja</span> cuando esté fuera.
              </p>

              {config.metrics.map((metric) => {
                const current = thresholds[metric.key] || { min: 0, max: Infinity }
                return (
                  <div key={metric.key} className="threshold-metric">
                    <div className="metric-header">
                      <span className="metric-name">{metric.label}</span>
                      <span className="metric-unit">({metric.unit})</span>
                    </div>
                    
                    <div className="threshold-inputs">
                      <div className="input-group">
                        <label>Mínimo</label>
                        <input
                          type="number"
                          value={current.min === Infinity ? '' : current.min}
                          onChange={(e) => handleChange(metric.key, 'min', e.target.value)}
                          placeholder="0"
                          step="0.1"
                        />
                      </div>
                      
                      <div className="range-separator">—</div>
                      
                      <div className="input-group">
                        <label>Máximo</label>
                        <input
                          type="number"
                          value={current.max === Infinity ? '' : current.max}
                          onChange={(e) => handleChange(metric.key, 'max', e.target.value)}
                          placeholder="∞"
                          step="0.1"
                        />
                      </div>
                    </div>

                    <div className="threshold-preview">
                      <div className="preview-label">Rango seguro:</div>
                      <div className="preview-value">
                        {current.min || 0} {metric.unit} — {current.max === Infinity ? '∞' : current.max} {metric.unit}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="threshold-footer">
              <button className="threshold-btn cancel-btn" onClick={handleCancel}>
                Cancelar
              </button>
              <button 
                className="threshold-btn save-btn" 
                onClick={handleSave}
                disabled={!hasChanges}
              >
                Guardar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ThresholdConfig
