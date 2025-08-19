import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ReporteDetalle.css';

const ReporteDetalle = () => {
  const { tipo } = useParams();
  const navigate = useNavigate();
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleImprimir = () => {
  window.print();
};

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:4000/api/reportes/${tipo}`);
        
        if (!response.ok) {
          throw new Error('Error al obtener los datos');
        }
        
        const data = await response.json();
        setDatos(data.data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [tipo]);

  const getTitulo = () => {
    switch(tipo) {
      case 'diario': return 'Reporte Diario (Últimas 24 horas)';
      case 'semanal': return 'Reporte Semanal (Últimos 7 días)';
      case 'mensual': return 'Reporte Mensual (Últimos 30 días)';
      default: return 'Reporte';
    }
  };

  const formatValue = (value, decimals = 2) => {
    if (value === null || value === undefined) return 'N/A';
    return Number(value).toFixed(decimals);
  };

  const getStats = (key) => {
    const values = datos.map(d => d[key] || d[`${key}_promedio`]).filter(v => v !== null && v !== undefined);
    if (values.length === 0) return { min: 'N/A', avg: 'N/A', max: 'N/A' };
    
    return {
      min: formatValue(Math.min(...values)),
      avg: formatValue(values.reduce((sum, v) => sum + v, 0) / values.length),
      max: formatValue(Math.max(...values))
    };
  };

  const phStats = getStats('ph');
  const tempStats = getStats('temperatura');

  return (
    <div className="reporte-detalle-container">
      <div className="reporte-header">
        <h1>{getTitulo()}</h1>
        <p>Generado el {new Date().toLocaleDateString()}</p>
        <button onClick={() => navigate('/reportes')} className="back-btn">
          Volver a Reportes
        </button>
        <button onClick={handleImprimir} className="print-btn">
        Imprimir Reporte
        </button>
      </div>

      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}

      {loading ? (
        <div className="loading-message">
          Cargando datos...
        </div>
      ) : (
        <div className="reporte-content">
          <div className="resumen-container">
            <div className="resumen-card">
              <h3>Resumen de pH</h3>
              <div className="resumen-values">
                <div>
                  <span>Mínimo</span>
                  <p>{phStats.min}</p>
                </div>
                <div>
                  <span>Promedio</span>
                  <p>{phStats.avg}</p>
                </div>
                <div>
                  <span>Máximo</span>
                  <p>{phStats.max}</p>
                </div>
              </div>
            </div>

            <div className="resumen-card">
              <h3>Resumen de Temperatura</h3>
              <div className="resumen-values">
                <div>
                  <span>Mínimo</span>
                  <p>{tempStats.min}°C</p>
                </div>
                <div>
                  <span>Promedio</span>
                  <p>{tempStats.avg}°C</p>
                </div>
                <div>
                  <span>Máximo</span>
                  <p>{tempStats.max}°C</p>
                </div>
              </div>
            </div>
          </div>

          <div className="datos-detallados">
            <h2>Datos Detallados</h2>
            <div className="tabla-container">
              <table>
                <thead>
                  <tr>
                    <th>{tipo === 'mensual' ? 'Semana' : 'Fecha'}</th>
                    <th>pH</th>
                    <th>Temperatura (°C)</th>
                    <th>Luz</th>
                    {tipo === 'mensual' && <th>Periodo</th>}
                  </tr>
                </thead>
                <tbody>
                  {datos.map((item, index) => (
                    <tr key={index}>
                      <td>{item.semana || item.fecha}</td>
                      <td>{formatValue(item.ph || item.ph_promedio)}</td>
                      <td>{formatValue(item.temperatura || item.temperatura_promedio, 1)}</td>
                      <td>
                        {tipo === 'diario' ? 
                          (item.luz ? 'Encendida' : 'Apagada') : 
                          formatValue(item.luz || item.luz_promedio)
                        }
                      </td>
                      {tipo === 'mensual' && (
                        <td>{item.fecha_inicio} a {item.fecha_fin}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReporteDetalle;