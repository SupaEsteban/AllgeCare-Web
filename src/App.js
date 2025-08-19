import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reportes from './pages/Reportes';
import Alertas from './pages/Alertas';
import RegistrarUsuarios from './pages/RegistrarUsuarios';
import ReporteDetalle from './pages/ReporteDetalle';

function App() {
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Verificar sesión al cargar
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing user data:', error);
        handleLogout();
      }
    }
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return; // Evitar múltiples llamadas
    
    setIsLoggingOut(true);
    
    try {
      // Limpiar almacenamiento local
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      
      // Notificar al backend (opcional)
      await fetch('http://localhost:4000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      
      // Resetear estado
      setUser(null);
      
      // Forzar recarga completa para limpiar cualquier estado residual
      window.location.href = '/'; // Usa la ruta base
    } catch (error) {
      console.error('Error en logout:', error);
      // Redirección de emergencia si falla lo anterior
      window.location.replace('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Login setUser={setUser} />} 
        />
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Login setUser={setUser} />} 
        />
        <Route 
          path="/reportes" 
          element={user ? <Reportes user={user} onLogout={handleLogout} /> : <Login setUser={setUser} />} 
        />
        <Route 
          path="/alertas" 
          element={user ? <Alertas user={user} onLogout={handleLogout} /> : <Login setUser={setUser} />} 
        />
        <Route 
          path="/registrar-usuario"
          element={user ? <RegistrarUsuarios user={user} onLogout={handleLogout} /> : <Login setUser={setUser} />} 
        />
        <Route 
          path="/reportes/:tipo" 
          element={user ? <ReporteDetalle user={user} onLogout={handleLogout} /> : <Login setUser={setUser} />} 
        />
      </Routes>
    </Router>
  );
}

export default App;