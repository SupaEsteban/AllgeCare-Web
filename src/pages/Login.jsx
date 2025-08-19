import React, { useState, useEffect } from 'react';
import './Login.css';

const Login = ({ setUser }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/status');
        const data = await response.json();
        setBackendStatus(response.ok ? 'online' : 'error');
      } catch (err) {
        setBackendStatus('offline');
      }
    };
    checkBackend();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: formData.email.trim(),
          password: formData.password
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(`El servidor respondió con: ${text.substring(0, 100)}...`);
      }

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Credenciales incorrectas');
      }

      // Éxito
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      window.location.href = '/dashboard';

    } catch (err) {
      setError(err.message.includes('Unexpected token') 
        ? 'Error en el formato de respuesta del servidor'
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Logo agregado aquí */}
      <div className="logo-container">
        <img 
          src="/logotipoAllge.png" 
          alt="Logo Allge" 
          className="login-logo"
        />
      </div>

      <h2>Monitoreo de Espirulina</h2>
      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Correo electrónico"
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          required
          disabled={loading || backendStatus !== 'online'}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={formData.password}
          onChange={(e) => setFormData({...formData, password: e.target.value})}
          required
          disabled={loading || backendStatus !== 'online'}
        />
        <button 
          type="submit" 
          disabled={loading || backendStatus !== 'online'}
          className={loading ? 'loading' : ''}
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </button>
      </form>

      {/* Panel de diagnóstico */}
      {backendStatus !== 'online' && (
        <div className="debug-panel">
          <h4>Diagnóstico:</h4>
          <ol>
            <li>
              Prueba acceder manualmente a:{' '}
              <a href="http://localhost:4000/api/status" target="_blank" rel="noopener noreferrer">
                http://localhost:4000/api/status
              </a>
            </li>
            <li>Verifica que el servidor Node.js esté corriendo en otra terminal</li>
            <li>Revisa que no haya errores en la consola del servidor</li>
            <li>Asegúrate que los puertos no estén en conflicto (3000 para frontend, 4000 para backend)</li>
          </ol>
        </div>
      )}
    </div>
  );
};

export default Login;