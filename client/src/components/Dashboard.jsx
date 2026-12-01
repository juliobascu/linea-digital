import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { loadThresholds, getMetricStatus } from '../utils/thresholds'
import ThresholdConfig from './ThresholdConfig'
import './Dashboard.css'

// Configuración de estaciones con métricas principales a mostrar
const stations = [
  { 
    id: 'extrusion', 
    name: 'EXTRUSIÓN', 
    x: 12, 
    y: 15, 
    icon: '⚙️',
    primaryMetric: { key: 'temperatura', label: 'Temp', unit: '°C', color: '#ff9500' }
  },
  { 
    id: 'printing', 
    name: 'IMPRESIÓN', 
    x: 35, 
    y: 15, 
    icon: '🖨️',
    primaryMetric: { key: 'nivelTinta', label: 'Tinta', unit: '%', color: '#7c3aed' }
  },
  { 
    id: 'lacquering', 
    name: 'LACADO', 
    x: 55, 
    y: 15, 
    icon: '🎨',
    primaryMetric: { key: 'flujoLaca', label: 'Flujo', unit: 'L/min', color: '#00d4ff' }
  },
  { 
    id: 'oven', 
    name: 'HORNO', 
    x: 75, 
    y: 15, 
    icon: '🔥',
    primaryMetric: { key: 'temperatura', label: 'Temp', unit: '°C', color: '#ef4444' }
  },
  { 
    id: 'washing1', 
    name: 'LAVADO 1', 
    x: 85, 
    y: 50, 
    icon: '💧',
    primaryMetric: { key: 'flujoAgua', label: 'Flujo', unit: 'L/min', color: '#00d4ff' }
  },
  { 
    id: 'necking', 
    name: 'NECKING', 
    x: 75, 
    y: 75, 
    icon: '🔧',
    primaryMetric: { key: 'contadorPiezas', label: 'Piezas', unit: '', color: '#10b981' }
  },
  { 
    id: 'trimming', 
    name: 'RECORTE', 
    x: 55, 
    y: 75, 
    icon: '✂️',
    primaryMetric: { key: 'contadorPiezas', label: 'Piezas', unit: '', color: '#10b981' }
  },
  { 
    id: 'washing2', 
    name: 'LAVADO 2', 
    x: 35, 
    y: 75, 
    icon: '💧',
    primaryMetric: { key: 'flujoAgua', label: 'Flujo', unit: 'L/min', color: '#00d4ff' }
  },
]

const Dashboard = ({ sensorData, onStationClick }) => {
  const [thresholds, setThresholds] = useState(loadThresholds())
  const [configStation, setConfigStation] = useState(null)

  useEffect(() => {
    setThresholds(loadThresholds())
  }, [])

  const getStationStatus = (stationId) => {
    if (!sensorData || !sensorData[stationId]) return 'unknown'
    
    // Verificar umbrales para determinar el estado visual
    const stationThresholds = thresholds[stationId]
    if (stationThresholds) {
      const station = stations.find(s => s.id === stationId)
      const metricKey = station?.primaryMetric?.key
      if (metricKey && stationThresholds[metricKey]) {
        const value = sensorData[stationId][metricKey]
        const { min, max } = stationThresholds[metricKey]
        const status = getMetricStatus(value, min, max)
        return status // 'safe' o 'warning'
      }
    }
    
    // Fallback al estado operativo
    return sensorData[stationId].estado === 'operando' ? 'operating' : 'stopped'
  }

  const getMetricValue = (stationId, metricKey) => {
    if (!sensorData || !sensorData[stationId]) return '--'
    const value = sensorData[stationId][metricKey]
    if (typeof value === 'number') {
      return metricKey === 'ph' ? value.toFixed(1) : value.toFixed(1)
    }
    return value
  }

  const handleConfigClick = (e, stationId) => {
    e.stopPropagation()
    setConfigStation(stationId)
  }

  const handleConfigSave = () => {
    setThresholds(loadThresholds())
  }

  return (
    <div className="dashboard-container">
      <div className="production-line">
        {/* Imagen de fondo de la línea de producción */}
        <img 
          src="/linea1.png" 
          alt="Línea de Producción" 
          className="production-line-image"
        />
        
        {/* Overlay con efecto futurista */}
        <div className="production-overlay"></div>

        {/* Tarjetas glassmorphism con información de sensores */}
        {stations.map((station, index) => {
          const status = getStationStatus(station.id)
          const metricValue = getMetricValue(station.id, station.primaryMetric.key)
          
          return (
            <motion.div
              key={station.id}
              className={`glass-card ${status}`}
              style={{
                left: `${station.x}%`,
                top: `${station.y}%`,
              }}
              onClick={(e) => {
                e.stopPropagation()
                onStationClick(station.id)
              }}
              initial={{ scale: 0, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ 
                delay: index * 0.1, 
                type: "spring", 
                stiffness: 200,
                damping: 20
              }}
              whileHover={{ 
                scale: 1.05, 
                y: -5,
                zIndex: 10
              }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Efecto de brillo glassmorphism */}
              <div className="glass-shine"></div>
              
              {/* Botón de configuración */}
              <button
                className="config-btn"
                onClick={(e) => handleConfigClick(e, station.id)}
                title="Configurar umbrales"
              >
                ⚙️
              </button>
              
              {/* Contenido de la tarjeta */}
              <div className="glass-content">
                {/* Header con icono y nombre */}
                <div className="glass-header">
                  <div className="glass-icon">{station.icon}</div>
                  <div className="glass-title">{station.name}</div>
                </div>
                
                {/* Métrica principal */}
                <div className="glass-metric">
                  <div className="metric-label">{station.primaryMetric.label}</div>
                  <div 
                    className="metric-value"
                    style={{ color: station.primaryMetric.color }}
                  >
                    {metricValue}
                    <span className="metric-unit">{station.primaryMetric.unit}</span>
                  </div>
                </div>
                
                {/* Estado */}
                <div className="glass-status">
                  <div className={`status-indicator ${status}`}></div>
                  <span className="status-text">
                    {status === 'safe' || status === 'operating' ? 'OK' : status === 'warning' ? 'Alerta' : 'Sin datos'}
                  </span>
                </div>
              </div>
              
              {/* Borde brillante animado */}
              <div className="glass-border"></div>
            </motion.div>
          )
        })}
      </div>

      {/* Modal de configuración */}
      <ThresholdConfig
        isOpen={configStation !== null}
        onClose={() => setConfigStation(null)}
        stationId={configStation}
        onSave={handleConfigSave}
      />
    </div>
  )
}

export default Dashboard
