import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './RegistrarUsuarios.css';

const RegistrarUsuarios = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
    rol: 'Estudiante',
    secretPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await fetch('http://localhost:4000/api/usuarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error al registrar usuario");
      }

      setSuccess('✅ Usuario registrado exitosamente');
      setFormData({
        nombre: '',
        correo: '',
        contrasena: '',
        rol: 'Estudiante',
        secretPassword: ''
      });

    } catch (err) {
      setError(err.message || "Ocurrió un error. Intenta nuevamente.");
    }
  };

  return (
    <div className="registro-container">
      <h1>Registro de Usuarios</h1>

      <form onSubmit={handleSubmit} className="registro-form">
        <div className="form-group">
          <label>Nombre Completo</label>
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Correo Electrónico</label>
          <input
            type="email"
            name="correo"
            value={formData.correo}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input
            type="password"
            name="contrasena"
            value={formData.contrasena}
            onChange={handleChange}
            minLength="6"
            required
          />
        </div>

        <div className="form-group">
          <label>Rol</label>
          <select
            name="rol"
            value={formData.rol}
            onChange={handleChange}
            required
          >
            <option value="Estudiante">Estudiante</option>
            <option value="Admin">Administrador</option>
          </select>
        </div>

        <div className="form-group">
          <label>Contraseña Secreta</label>
          <input
            type="password"
            name="secretPassword"
            value={formData.secretPassword}
            onChange={handleChange}
            required
            placeholder="Ingresa la contraseña secreta para registrar usuarios"
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Registrar Usuario
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegistrarUsuarios;