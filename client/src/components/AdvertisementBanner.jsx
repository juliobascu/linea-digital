import { useState, useEffect, useRef } from 'react';
import { getActiveAdvertisement } from '../utils/api';
import { getServerUrl } from '../utils/apiConfig';
import './AdvertisementBanner.css';

const AdvertisementBanner = () => {
  const [advertisements, setAdvertisements] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({
    autoSlideInterval: 5000,
    showIndicators: true,
    animationType: 'fade',
    mobileMaxHeight: 150,
    tabletMaxHeight: 200,
    desktopMaxHeight: 300
  });
  const intervalRef = useRef(null);

  useEffect(() => {
    loadAdvertisements();
  }, []);

  useEffect(() => {
    // Configurar el carrusel automático solo si hay más de una publicidad
    if (advertisements.length > 1) {
      // Limpiar intervalo anterior si existe
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // Crear nuevo intervalo usando la configuración
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % advertisements.length);
      }, config.autoSlideInterval || 5000);

      // Limpiar intervalo al desmontar o cuando cambien las publicidades
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [advertisements.length]);

  const loadAdvertisements = async () => {
    try {
      const response = await getActiveAdvertisement();
      console.log('🔍 Publicidades recibidas del API:', response.data);
      
      if (response.data) {
        // Priorizar el array 'advertisements' si existe, sino usar 'advertisement' como array
        const ads = response.data.advertisements || 
                   (response.data.advertisement ? [response.data.advertisement] : []);
        
        // Obtener configuración del carrusel
        if (response.data.config) {
          setConfig(response.data.config);
        }
        
        if (ads.length > 0) {
          console.log(`✅ ${ads.length} publicidad(es) encontrada(s)`);
          setAdvertisements(ads);
        } else {
          console.log('⚠️ No hay publicidades activas');
          setAdvertisements([]);
        }
      } else {
        setAdvertisements([]);
      }
    } catch (error) {
      console.error('❌ Error cargando publicidades:', error);
      setAdvertisements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = (ad) => {
    if (ad.link) {
      window.open(ad.link, '_blank', 'noopener,noreferrer');
    }
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
    // Reiniciar el intervalo cuando el usuario cambia manualmente
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % advertisements.length);
    }, config.autoSlideInterval || 5000);
  };

  // No mostrar si está cargando o no hay publicidades
  if (loading) {
    return null;
  }

  if (advertisements.length === 0) {
    return null;
  }

  const currentAd = advertisements[currentIndex];

  // Aplicar estilos dinámicos basados en la configuración
  const containerStyle = {
    '--mobile-max-height': `${config.mobileMaxHeight}px`,
    '--tablet-max-height': `${config.tabletMaxHeight}px`,
    '--desktop-max-height': `${config.desktopMaxHeight}px`
  };

  return (
    <div className="ad-banner-container" style={containerStyle}>
      <div className="ad-carousel">
        <div 
          className={`ad-banner ${currentAd.link ? 'clickable' : ''} animation-${config.animationType}`}
          onClick={() => handleClick(currentAd)}
        >
          <img 
            src={currentAd.image?.startsWith('http') ? currentAd.image : `${getServerUrl()}${currentAd.image}`}
            alt={currentAd.title}
            className="ad-image"
            key={currentIndex} // Forzar re-render para animación
          />
        </div>

        {/* Indicadores de puntos (solo si hay más de una publicidad y están habilitados) */}
        {advertisements.length > 1 && config.showIndicators && (
          <div className="ad-indicators">
            {advertisements.map((_, index) => (
              <button
                key={index}
                className={`ad-indicator ${index === currentIndex ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Ir a publicidad ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvertisementBanner;
