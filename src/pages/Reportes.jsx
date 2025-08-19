import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Reportes.css';

const Reportes = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState({
    diario: false,
    semanal: false,
    mensual: false
  });

  const generarReporte = (tipo) => {
    navigate(`/reportes/${tipo}`);
  };

  return (
    <div className="reportes-container">
      <div className="reportes-header">
        <h1>Reportes de Espirulina</h1>
        {user?.nombre && <p>Bienvenido, {user.nombre}</p>}
      </div>

      <div className="reportes-grid">
        <ReporteCard 
          tipo="diario"
          titulo="Últimas 24 horas"
          descripcion="Detalle de todas las mediciones del último día"
          loading={loading.diario}
          onGenerar={generarReporte}
        />
        
        <ReporteCard 
          tipo="semanal"
          titulo="Última semana"
          descripcion="Resumen diario de los últimos 7 días"
          loading={loading.semanal}
          onGenerar={generarReporte}
        />
        
        <ReporteCard 
          tipo="mensual"
          titulo="Último mes"
          descripcion="Análisis semanal de los últimos 30 días"
          loading={loading.mensual}
          onGenerar={generarReporte}
        />
      </div>

      <div className="reportes-footer">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Volver al Dashboard
        </button>
      </div>
    </div>
  );
};

const ReporteCard = ({ tipo, titulo, descripcion, loading, onGenerar }) => (
  <div className="reporte-card">
    <h3>{titulo}</h3>
    <p>{descripcion}</p>
    <button 
      className={`generar-btn ${loading ? 'loading' : ''}`}
      onClick={() => onGenerar(tipo)}
      disabled={loading}
    >
      {loading ? 'Generando...' : 'Ver Reporte'}
    </button>
  </div>
);

export default Reportes;