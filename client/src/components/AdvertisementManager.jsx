import { useState, useRef } from 'react';
import { createAdvertisement, updateAdvertisement, deleteAdvertisement, uploadImage } from '../utils/api';
import { getServerUrl } from '../utils/apiConfig';
import Alert from './Alert';
import './AdvertisementManager.css';

const AdvertisementManager = ({ advertisements, onUpdate }) => {
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    link: '',
    startDate: '',
    endDate: '',
    isActive: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'info' });
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setAlert({
          show: true,
          message: 'Por favor selecciona un archivo de imagen',
          type: 'error'
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setAlert({
          show: true,
          message: 'La imagen es demasiado grande. Máximo 5MB',
          type: 'error'
        });
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.startDate || !formData.endDate) {
      setAlert({
        show: true,
        message: 'Por favor completa todos los campos requeridos',
        type: 'warning'
      });
      return;
    }

    if (!imageFile && !imagePreview && !editing) {
      setAlert({
        show: true,
        message: 'Por favor selecciona una imagen',
        type: 'warning'
      });
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('link', formData.link || '');
      submitData.append('startDate', formData.startDate);
      submitData.append('endDate', formData.endDate);
      submitData.append('isActive', formData.isActive);

      if (imageFile) {
        submitData.append('image', imageFile);
      } else if (editing && !imageFile) {
        submitData.append('image', editing.image);
      }

      if (editing) {
        await updateAdvertisement(editing._id, submitData);
        setAlert({
          show: true,
          message: 'Publicidad actualizada exitosamente',
          type: 'success'
        });
      } else {
        await createAdvertisement(submitData);
        setAlert({
          show: true,
          message: 'Publicidad creada exitosamente',
          type: 'success'
        });
      }

      resetForm();
      if (onUpdate) onUpdate();
    } catch (error) {
      setAlert({
        show: true,
        message: error.response?.data?.message || 'Error al guardar publicidad',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (ad) => {
    setEditing(ad);
    setFormData({
      title: ad.title,
      link: ad.link || '',
      startDate: new Date(ad.startDate).toISOString().split('T')[0],
      endDate: new Date(ad.endDate).toISOString().split('T')[0],
      isActive: ad.isActive
    });
    setImagePreview(ad.image?.startsWith('http') ? ad.image : `${getServerUrl()}${ad.image}`);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta publicidad?')) return;

    try {
      await deleteAdvertisement(id);
      setAlert({
        show: true,
        message: 'Publicidad eliminada exitosamente',
        type: 'success'
      });
      if (onUpdate) onUpdate();
    } catch (error) {
      setAlert({
        show: true,
        message: 'Error al eliminar publicidad',
        type: 'error'
      });
    }
  };

  const resetForm = () => {
    setEditing(null);
    setShowForm(false);
    setFormData({
      title: '',
      link: '',
      startDate: '',
      endDate: '',
      isActive: true
    });
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'America/Santiago'
    }).format(new Date(date));
  };

  return (
    <div className="ad-manager">
      <div className="ad-manager-header">
        <h2>Gestión de Publicidad</h2>
        <button className="btn-add-ad" onClick={() => { resetForm(); setShowForm(true); }}>
          ➕ Nueva Publicidad
        </button>
      </div>

      {showForm && (
        <div className="ad-form-card">
          <h3>{editing ? 'Editar Publicidad' : 'Nueva Publicidad'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Título</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="Título de la publicidad"
              />
            </div>

            <div className="form-group">
              <label>Imagen del Banner</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              {imagePreview ? (
                <div className="image-preview-container">
                  <img src={imagePreview} alt="Preview" className="image-preview" />
                  <button type="button" onClick={() => {
                    setImagePreview('');
                    setImageFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }} className="btn-remove-image">
                    ✕ Cambiar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-select-image"
                >
                  📷 Seleccionar Imagen
                </button>
              )}
            </div>

            <div className="form-group">
              <label>Link (opcional)</label>
              <input
                type="url"
                name="link"
                value={formData.link}
                onChange={handleInputChange}
                placeholder="https://ejemplo.com"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Fecha de Inicio</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Fecha de Fin</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
                Activa
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Guardando...' : editing ? 'Actualizar' : 'Crear'}
              </button>
              <button type="button" onClick={resetForm} className="btn-cancel">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="ad-list">
        <h3>Publicidades Existentes</h3>
        {advertisements.length === 0 ? (
          <p>No hay publicidades creadas</p>
        ) : (
          <div className="ad-grid">
            {advertisements.map((ad) => (
              <div key={ad._id} className="ad-item">
                <div className="ad-item-image">
                  <img
                    src={ad.image?.startsWith('http') ? ad.image : `${getServerUrl()}${ad.image}`}
                    alt={ad.title}
                  />
                  <div className="ad-item-overlay">
                    <span className={`ad-status ${ad.isActive ? 'active' : 'inactive'}`}>
                      {ad.isActive ? '✅ Activa' : '❌ Inactiva'}
                    </span>
                  </div>
                </div>
                <div className="ad-item-info">
                  <h4>{ad.title}</h4>
                  <p className="ad-dates">
                    {formatDate(ad.startDate)} - {formatDate(ad.endDate)}
                  </p>
                  {ad.link && (
                    <p className="ad-link">
                      🔗 <a href={ad.link} target="_blank" rel="noopener noreferrer">{ad.link}</a>
                    </p>
                  )}
                  <div className="ad-actions">
                    <button onClick={() => handleEdit(ad)} className="btn-edit">
                      ✏️ Editar
                    </button>
                    <button onClick={() => handleDelete(ad._id)} className="btn-delete">
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Alert
        show={alert.show}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert({ show: false, message: '', type: 'info' })}
      />
    </div>
  );
};

export default AdvertisementManager;
