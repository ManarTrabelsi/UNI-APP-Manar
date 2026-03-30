import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBook } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/auth/LoginForm';
import { ROLES } from '../../utils/constants';
import { extractError } from '../../utils/helpers';

const REDIRECT = {
  [ROLES.ETUDIANT]:   '/etudiant/mes-demandes',
  [ROLES.AGENT]:      '/agent/demandes',
  [ROLES.ADMIN]:      '/admin/dashboard',
  [ROLES.ENSEIGNANT]: '/etudiant/mes-demandes',
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(data);
      toast.success(`Bienvenue, ${user.prenom} !`);
      navigate(REDIRECT[user.role] || '/');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white/10 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiBook className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">ISSATSO</h1>
          <p className="text-primary-200 text-sm mt-1">Gestion du parcours universitaire</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-modal p-8">
          <h2 className="text-xl font-bold text-secondary-900 mb-1">Connexion</h2>
          <p className="text-sm text-secondary-500 mb-6">Accédez à votre espace</p>
          <LoginForm onSubmit={handleSubmit} loading={loading} error={error} />
        </div>

        <p className="text-center text-primary-300 text-xs mt-6">
          Institut Supérieur des Sciences Appliquées et de Technologie de Sousse
        </p>
      </div>
    </div>
  );
};

export default LoginPage;