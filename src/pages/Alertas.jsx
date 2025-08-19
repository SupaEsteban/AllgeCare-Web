import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Alertas.css';

const Alertas = () => {
  const navigate = useNavigate();
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  const [deletingId, setDeletingId] = useState(null);

  // Función para obtener las alertas
  const fetchAlertas = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const response = await fetch(
        `http://localhost:4000/api/alertas?page=${pagination.page}&limit=${pagination.limit}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Error al obtener alertas');
      }
      
      const data = await response.json();
      setAlertas(data.data);
      setPagination(prev => ({
        ...prev,
        total: data.pagination.total
      }));
      setError(null);
    } catch (error) {
      console.error('Error al obtener alertas:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Función para eliminar alerta
  const deleteAlert = async (id, e) => {
    e.stopPropagation();
    
    if (!window.confirm('¿Estás seguro que deseas eliminar esta alerta?')) {
      return;
    }

    setDeletingId(id);
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(
        `http://localhost:4000/api/alertas/${id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Error al eliminar alerta');
      }
      
      // Actualizar el estado local eliminando la alerta
      setAlertas(prev => prev.filter(alerta => alerta.id !== id));
      
      // Actualizar el total en la paginación
      setPagination(prev => ({
        ...prev,
        total: prev.total - 1
      }));
    } catch (error) {
      console.error('Error:', error);
      setError('No se pudo eliminar la alerta');
    } finally {
      setDeletingId(null);
    }
  };

  // Efecto para cargar alertas al montar el componente y cuando cambia la paginación
  useEffect(() => {
    fetchAlertas();
  }, [pagination.page, pagination.limit]);

  // Función para cambiar página
  const handlePageChange = (newPage) => {
    setPagination(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Determinar clase CSS según el tipo de alerta
  const getAlertTypeClass = (alerta) => {
    if (alerta.comentarios.toLowerCase().includes('ph')) {
      return 'alert-ph';
    } else if (alerta.comentarios.toLowerCase().includes('temperatura')) {
      return 'alert-temp';
    } else if (alerta.comentarios.toLowerCase().includes('luz')) {
      return 'alert-light';
    }
    return '';
  };

  // Formatear fecha y hora
  const formatDateTime = (fecha, hora) => {
    return `${fecha} ${hora}`;
  };

  return (
    <div className="alertas-container">
      {/* Encabezado */}
      <header>
        <h1>Monitoreo de Espirulina</h1>
        <h2>Registro de Alertas</h2>
        <p>Historial de alertas generadas por el sistema</p>
        
        <div className="time-range-selector">
          <button onClick={() => navigate('/Dashboard')} className="dashboard-btn">
            Volver al Dashboard
          </button> 
        </div>
      </header>

      {/* Mostrar error si existe */}
      {error && (
        <div className="error-message">
          Error: {error}. Intentando nuevamente...
        </div>
      )}

      {/* Contenedor principal de alertas */}
      <div className="alerts-main-container">
        {/* Filtros */}
        <div className="alerts-filters">
          <div className="filter-group">
            <label>Mostrar:</label>
            <select
              value={pagination.limit}
              onChange={(e) => setPagination(prev => ({
                ...prev,
                limit: parseInt(e.target.value),
                page: 1
              }))}
              className="filter-select"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>

        {/* Lista de alertas */}
        <div className="alerts-list">
          {loading ? (
            <div className="loading-message">Cargando alertas...</div>
          ) : alertas.length === 0 ? (
            <div className="no-alerts">No hay alertas registradas</div>
          ) : (
            alertas.map(alerta => (
              <div 
                key={alerta.id} 
                className={`alert-item ${getAlertTypeClass(alerta)} ${
                  deletingId === alerta.id ? 'deleting' : ''
                }`}
              >
                <div className="alert-header">
                  <span className="alert-date">{formatDateTime(alerta.fecha_alerta, alerta.hora_alerta)}</span>
                  <button 
                    onClick={(e) => deleteAlert(alerta.id, e)}
                    className="delete-alert-btn"
                    disabled={deletingId === alerta.id}
                  >
                    ×
                  </button>
                </div>
                <div className="alert-content">
                  <p>{alerta.comentarios}</p>
                </div>
                <div className="alert-values">
                  {alerta.ph_valor && (
                    <span className="value-item">
                      <span className="value-label">pH:</span>
                      <span className="value-number">{alerta.ph_valor}</span>
                    </span>
                  )}
                  {alerta.temperatura && (
                    <span className="value-item">
                      <span className="value-label">Temp:</span>
                      <span className="value-number">{alerta.temperatura}°C</span>
                    </span>
                  )}
                  {alerta.luz_detectada !== null && (
                    <span className="value-item">
                      <span className="value-label">Luz:</span>
                      <span className="value-number">{alerta.luz_detectada ? 'Detectada' : 'No detectada'}</span>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Paginación */}
        {pagination.total > pagination.limit && (
          <div className="pagination-controls">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="pagination-btn"
            >
              Anterior
            </button>
            
            <span className="page-info">
              Página {pagination.page} de {Math.ceil(pagination.total / pagination.limit)}
            </span>
            
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
              className="pagination-btn"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>

      {/* Pie de página */}
      <footer>
        <p>© {new Date().getFullYear()} Sistema de Monitoreo de Espirulina | Todos los derechos reservados</p>
        <p>Última actualización: {new Date().toLocaleString()}</p>
      </footer>
    </div>
  );
};

export default Alertas;