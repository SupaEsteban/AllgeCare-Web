import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend } from 'chart.js';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';


// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);




const Dashboard = ({ user, onLogout }) => {
  // ... resto de tu código ...
  const navigate = useNavigate();
  // Reemplaza tu handleLogout por:
  const handleLogoutClick = () => {
    if (window.confirm('¿Estás seguro que deseas cerrar sesión?')) {
      onLogout(); // Usa la función pasada desde App.js
    }
  };
  const [currentData, setCurrentData] = useState({
    ph: 0,
    temperature: 0,
    light: 0
  });

const [unreadAlerts, setUnreadAlerts] = useState(0);

  const [historyData, setHistoryData] = useState({
    ph: [],
    temp: [],
    light: []
  });
  
  const [timeRange, setTimeRange] = useState('hours');
  const [loading, setLoading] = useState({
    current: true,
    history: true
  });

  const [error, setError] = useState(null);

  const getChartOptions = (title, unit) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: title,
        color: '#fff',
        font: {
          size: 16
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        titleColor: '#4caf50',
        bodyColor: '#fff',
        borderColor: '#4caf50',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context) => `${context.parsed.y} ${unit}`
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)'
        }
      }
    }
  });

  const fetchCurrentData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:4000/api/mediciones/current', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Error al obtener datos actuales');
      }
      
      const data = await response.json();
      setCurrentData({
        ph: parseFloat(data.ph) || 0,
        temperature: parseFloat(data.temp) || 0,
        light: parseInt(data.light) || 0
      });
      setError(null);
    } catch (error) {
      console.error('Error al obtener datos actuales:', error);
      setError(error.message);
    } finally {
      setLoading(prev => ({ ...prev, current: false }));
    }
  };
  // Función para obtener alertas no leídas (AGREGAR ESTO)
const fetchUnreadAlerts = async () => {
  try {
    const token = localStorage.getItem('authToken');
    const response = await fetch('http://localhost:4000/api/alertas/ultimas?limit=100', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) throw new Error('Error al obtener alertas');
    
    const data = await response.json();
    const unread = data.data.filter(alert => !alert.leida).length;
    setUnreadAlerts(unread);
  } catch (error) {
    console.error('Error al obtener alertas no leídas:', error);
  }
};

  const fetchHistoryData = async (type) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(
        `http://localhost:4000/api/mediciones/${type}?rango=${timeRange}&limite=24`, 
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Error al obtener datos históricos de ${type}`);
      }
      
      const data = await response.json();
      setHistoryData(prev => ({
        ...prev,
        [type]: data.data || []
      }));
      setError(null);
    } catch (error) {
      console.error(`Error al obtener datos históricos de ${type}:`, error);
      setError(error.message);
    } finally {
      setLoading(prev => ({ ...prev, history: false }));
    }
  };

  useEffect(() => {
    fetchCurrentData();
    fetchUnreadAlerts();
    // Configurar intervalo para datos actuales (cada 5 segundos)
    const interval = setInterval(() => {
      fetchCurrentData();
      fetchUnreadAlerts();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLoading(prev => ({ ...prev, history: true }));
    fetchHistoryData('ph');
    fetchHistoryData('temp');
    fetchHistoryData('light');
  }, [timeRange]);


useEffect(() => {
  const token = localStorage.getItem('authToken');
  if (token) {
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
    } catch (error) {
      console.error('Error al decodificar el token:', error);
    }
  }
}, []);

  const prepareChartData = (data, label, borderColor, backgroundColor) => {
    if (!data || data.length === 0) {
      return {
        labels: ['No hay datos'],
        datasets: [{
          label,
          data: [0],
          borderColor,
          backgroundColor,
          tension: 0.4,
          fill: true
        }]
      };
    }

    let labels = [];
    let values = [];
    
    if (timeRange === 'hours') {
      labels = data.map((_, index) => `${index+1}h`);
      values = data.map(item => item.valor);
    } else if (timeRange === 'day') {
      labels = data.map(item => item.hora);
      values = data.map(item => item.valor);
    } else if (timeRange === 'week') {
      labels = data.map(item => item.dia);
      values = data.map(item => item.valor);
    } else if (timeRange === 'month') {
      labels = data.map(item => ` ${item.semana}`);
      values = data.map(item => item.valor);
    }
    
    return {
      labels,
      datasets: [
        {
          label,
          data: values,
          borderColor,
          backgroundColor,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: borderColor,
          pointBorderColor: '#fff',
          pointHoverRadius: 6,
          pointRadius: 4
        }
      ]
    };
  };

  const phChartData = prepareChartData(
    historyData.ph, 
    'Nivel de pH', 
    '#4caf50', 
    'rgba(76, 175, 80, 0.1)'
  );
  
  const tempChartData = prepareChartData(
    historyData.temp, 
    'Temperatura (°C)', 
    '#ff9800', 
    'rgba(255, 152, 0, 0.1)'
  );
  
  const lightChartData = prepareChartData(
    historyData.light, 
    'Intensidad de Luz (lux)', 
    '#2196f3', 
    'rgba(33, 150, 243, 0.1)'
  );

  const getStatus = (value, min, max) => {
    if (value < min) return 'low';
    if (value > max) return 'high';
    return 'optimal';
  };
  
  const getStatusClass = (status) => {
    switch(status) {
      case 'low': return 'status-low';
      case 'high': return 'status-high';
      default: return 'status-optimal';
    }
  };

  const phStatus = getStatus(currentData.ph, 8.0, 9.5);
  const tempStatus = getStatus(currentData.temperature, 25, 35);
  const lightStatus = getStatus(currentData.light, 2000, 4000);

  const phPosition = ((currentData.ph - 6) / 5 * 100).toFixed(1);
  const tempPosition = ((currentData.temperature - 20) / 20 * 100).toFixed(1);
  const lightPosition = (currentData.light / 5000 * 100).toFixed(1);

  return (
    <div className="dashboard">
      {/* Encabezado */}
      <header>
        <h1>Monitoreo de Espirulina</h1>
        <h2>Panel de Control</h2>
        <p>Monitoreo en tiempo real de los parámetros del cultivo de espirulina</p>
        
        {/* Selector de rango de tiempo */}
        <div className="time-range-selector">
          <button onClick={() => navigate('/Reportes')} className="reportes-btn">
            Ver Reportes
          </button> 
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="time-range-dropdown"
            disabled={loading.history}
          >
            <option value="day">Vista diaria</option>
            <option value="week">Vista semanal</option>
            <option value="month">Vista mensual</option>
          </select>
            <button onClick={() => navigate('/Alertas')} className="alertas-btn">
              Ver Alertas
              {unreadAlerts > 0 && (
                <span className="alertas-badge">{unreadAlerts}</span>
              )}
            </button>
        
              <button onClick={() => navigate('/registrar-usuario')} className="reportes-btn">
                Registrar Usuario
              </button>
              <button onClick={handleLogoutClick}  className="logout-btn">
                Cerrar Sesión
              </button>
        </div>
      </header>

      {/* Mostrar error si existe */}
      {error && (
        <div className="error-message">
          Error: {error}. Intentando reconectar...
        </div>
      )}

      {/* Indicadores principales que manejan los rangos diarios */}
      <div className="indicators-container">
        <div className="indicator-card">
          <div className="indicator-header">
            <h3>Nivel de pH</h3>
            <div className={`indicator-status ${getStatusClass(phStatus)}`}>
              {phStatus === 'optimal' ? 'Óptimo' : phStatus === 'low' ? 'Bajo' : 'Alto'}
            </div>
          </div>
          <div className="indicator-value">
            {loading.current ? 'Cargando...' : currentData.ph.toFixed(1)}
          </div>
          <div className="indicator-range">
            <span>6.0</span>
            <div className="range-bar">
              <div className="range-optimal" style={{ left: '33.3%', width: '16.7%' }}></div>
              <div 
                className="range-current" 
                style={{ left: `${phPosition}%` }}
              ></div>
            </div>
            <span>11.0</span>
          </div>
          <div className="optimal-range-info">Óptimo: 8.0-9.5</div>
        </div>
        
        <div className="indicator-card">
          <div className="indicator-header">
            <h3>Temperatura</h3>
            <div className={`indicator-status ${getStatusClass(tempStatus)}`}>
              {tempStatus === 'optimal' ? 'Óptimo' : tempStatus === 'low' ? 'Baja' : 'Alta'}
            </div>
          </div>
          <div className="indicator-value">
            {loading.current ? 'Cargando...' : currentData.temperature.toFixed(1)}°C
          </div>
          <div className="indicator-range">
            <span>20°C</span>
            <div className="range-bar">
              <div className="range-optimal" style={{ left: '25%', width: '50%' }}></div>
              <div 
                className="range-current" 
                style={{ left: `${tempPosition}%` }}
              ></div>
            </div>
            <span>40°C</span>
          </div>
          <div className="optimal-range-info">Óptimo: 25-35°C</div>
        </div>
        
        <div className="indicator-card">
          <div className="indicator-header">
            <h3>Estado de la Luz</h3>
            <div className={`indicator-status ${getStatusClass(lightStatus)}`}>
              {lightStatus === 'optimal' ? 'Óptima' : lightStatus === 'low' ? 'Baja' : 'Alta'}
            </div>
          </div>
          <div className="indicator-value">
            {loading.current ? 'Cargando...' : currentData.light} Encendido
          </div>
          <div className="indicator-range">
            <span>Apagado</span>
            <div className="range-bar">
              <div className="range-optimal" style={{ left: '50%', width: '50%' }}></div>
              <div 
                className="range-current" 
                style={{ left: `${lightPosition}%` }}
              ></div>
            </div>
            <span> Encendido</span>
          </div>
          <div className="optimal-range-info">Óptimo: Luz encendida = 1</div>
        </div>
      </div>
      
      <div className="divider"></div>
      
      {/* Gráficas de tendencia */}
      <div className="charts-container">
        <h2>Tendencias de los Parámetros</h2>
        
        <div className="chart-row">
          <div className="chart-card">
            {loading.history ? (
              <div className="chart-loading">Cargando datos de pH...</div>
            ) : (
              <Line 
                options={getChartOptions('Evolución del pH', 'pH')} 
                data={phChartData} 
              />
            )}
          </div>
          
          <div className="chart-card">
            {loading.history ? (
              <div className="chart-loading">Cargando datos de temperatura...</div>
            ) : (
              <Line 
                options={getChartOptions('Evolución de la Temperatura', '°C')} 
                data={tempChartData} 
              />
            )}
          </div>
        </div>
        
        <div className="chart-row">
          <div className="chart-card">
            {loading.history ? (
              <div className="chart-loading">Cargando datos de luz...</div>
            ) : (
              <Line 
                options={getChartOptions('Evolución de la Intensidad Lumínica', 'lux')} 
                data={lightChartData} 
              />
            )}
          </div>
          
          <div className="info-card">
            <h3>Información sobre el Cultivo de Espirulina</h3>
            <p>La espirulina es una microalga azul-verdosa que se cultiva por su alto valor nutricional. Es rica en proteínas, vitaminas, minerales y antioxidantes.</p>
            <p>Para un cultivo óptimo, se deben mantener los siguientes parámetros:</p>
            <ul>
              <li>pH entre 8.0 y 9.5</li>
              <li>Temperatura entre 25°C y 35°C</li>
              <li>El cultivo debe tener luz constante, por eso se maneja en Encendido y apagado</li>
            </ul>
          </div>
        </div>
      </div>
      
      {/* Pie de página */}
      <footer>
        <p>© {new Date().getFullYear()} Sistema de Monitoreo de Espirulina | Todos los derechos reservados</p>
        <p>Datos actualizados en tiempo real</p>
      </footer>
    </div>
  );
};

export default Dashboard;