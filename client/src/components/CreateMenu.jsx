import { useState, useEffect, useRef } from 'react';
import { createOrUpdateMenu, getMyTodayMenu, uploadImage } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { getServerUrl } from '../utils/apiConfig';
import Alert from './Alert';
import './CreateMenu.css';

const CreateMenu = ({ onSuccess }) => {
  const { user } = useAuth();
  const [photo, setPhoto] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [dishes, setDishes] = useState([{ name: '', price: '' }]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [existingMenu, setExistingMenu] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadExistingMenu();
  }, []);

  const loadExistingMenu = async () => {
    try {
      const response = await getMyTodayMenu();
      const menu = response.data;
      setExistingMenu(menu);
      setPhoto(menu.photo);
      setPhotoPreview(menu.photo.startsWith('http') ? menu.photo : `${getServerUrl()}${menu.photo}`);
      setDishes(menu.dishes);
      setDescription(menu.description || '');
    } catch (error) {
      // No hay menú para hoy, está bien
      setExistingMenu(null);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setError('Por favor selecciona un archivo de imagen');
        return;
      }

      // Validar tamaño (5MB máximo)
      if (file.size > 5 * 1024 * 1024) {
        setError('La imagen es demasiado grande. Máximo 5MB');
        return;
      }

      setPhotoFile(file);
      setError('');

      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadPhoto = async () => {
    if (!photoFile) {
      setError('Por favor selecciona una imagen');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('photo', photoFile);

      const response = await uploadImage(formData);
      setPhoto(response.data.imageUrl);
      setPhotoFile(null);
      setUploading(false);
      return response.data.imageUrl;
    } catch (err) {
      setError(err.response?.data?.message || 'Error al subir la imagen');
      setUploading(false);
      throw err;
    }
  };

  const handleDishChange = (index, field, value) => {
    const newDishes = [...dishes];
    newDishes[index][field] = field === 'price' ? value : value;
    setDishes(newDishes);
  };

  const addDish = () => {
    setDishes([...dishes, { name: '', price: '' }]);
  };

  const removeDish = (index) => {
    if (dishes.length > 1) {
      setDishes(dishes.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Si hay una nueva foto, subirla primero
    let photoUrl = photo;
    if (photoFile) {
      try {
        photoUrl = await handleUploadPhoto();
      } catch (err) {
        // Error ya está manejado en handleUploadPhoto
        return;
      }
    }

    // Validaciones
    if (!photoUrl || !photoUrl.trim()) {
      setError('Debes seleccionar una foto');
      return;
    }

    const validDishes = dishes.filter(d => d.name.trim() && d.price);
    if (validDishes.length === 0) {
      setError('Debes agregar al menos un plato');
      return;
    }

    // Convertir precios a números
    const formattedDishes = validDishes.map(d => ({
      name: d.name.trim(),
      price: parseFloat(d.price),
    }));

    // Validar precios
    if (formattedDishes.some(d => isNaN(d.price) || d.price < 0)) {
      setError('Los precios deben ser números válidos');
      return;
    }

    setLoading(true);
    try {
      await createOrUpdateMenu({
        photo: photoUrl,
        dishes: formattedDishes,
        description: description.trim(),
      });
      if (onSuccess) onSuccess();
      setAlert({
        show: true,
        message: existingMenu ? 'Menú actualizado exitosamente' : 'Menú creado exitosamente',
        type: 'success'
      });
      // Resetear formulario
      setPhotoFile(null);
      setPhotoPreview('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error al guardar el menú';
      setError(errorMessage);
      
      // Si el error es por suscripción, mostrar mensaje especial
      if (err.response?.data?.requiresSubscription) {
        setAlert({
          show: true,
          message: 'Necesitas una suscripción activa para publicar menús.\n\nPor favor, ve a la sección de Suscripción para activar tu plan y poder publicar tu menú diario.',
          type: 'warning'
        });
      } else {
        setAlert({
          show: true,
          message: errorMessage,
          type: 'error'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-menu-container">
      <div className="create-menu-card">
        <h1 className="create-menu-title">
          {existingMenu ? '✏️ Editar Menú de Hoy' : '➕ Crear Menú de Hoy'}
        </h1>
        <p className="create-menu-subtitle">
          {existingMenu
            ? 'Puedes actualizar tu menú del día'
            : 'Publica tu menú diario (solo uno por día)'}
        </p>

        <form onSubmit={handleSubmit} className="create-menu-form">
          <div className="form-group">
            <label htmlFor="photo">Foto del Menú</label>
            <input
              ref={fileInputRef}
              type="file"
              id="photo"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              style={{ display: 'none' }}
            />
            <div className="photo-upload-section">
              {photoPreview ? (
                <div className="photo-preview-container">
                  <img src={photoPreview} alt="Preview" className="photo-preview" />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoPreview('');
                      setPhotoFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="btn-remove-photo"
                  >
                    ✕ Cambiar foto
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-select-photo"
                >
                  📷 Seleccionar foto
                </button>
              )}
            </div>
            <small>
              Toma una foto o selecciona una de tu galería. Máximo 5MB. Se optimizará automáticamente.
            </small>
          </div>

          <div className="form-group">
            <label>Platos del Día</label>
            {dishes.map((dish, index) => (
              <div key={index} className="dish-input-group">
                <input
                  type="text"
                  placeholder="Nombre del plato"
                  value={dish.name}
                  onChange={(e) => handleDishChange(index, 'name', e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Precio (CLP)"
                  value={dish.price}
                  onChange={(e) => handleDishChange(index, 'price', e.target.value)}
                  min="0"
                  step="0.01"
                  required
                />
                {dishes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDish(index)}
                    className="btn-remove"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addDish} className="btn-add-dish">
              + Agregar otro plato
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="description">Descripción (opcional)</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Información adicional sobre el menú, ingredientes, etc."
              rows="3"
              maxLength="500"
            />
            <small>{description.length}/500 caracteres</small>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading || uploading}>
            {uploading
              ? 'Subiendo imagen...'
              : loading
              ? existingMenu
                ? 'Actualizando...'
                : 'Guardando...'
              : existingMenu
              ? 'Actualizar Menú'
              : 'Publicar Menú'}
          </button>
        </form>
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

export default CreateMenu;
