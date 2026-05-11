import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowRight, FiEye, FiEyeOff, FiMail, FiLock, FiBookOpen } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const REDIRECT_ROUTES = {
  admin: '/admin/dashboard',
  scolarite: '/scolarite/dashboard',
  enseignant: '/enseignant/mes-enseignements',
  etudiant: '/etudiant/dashboard',
  chef_departement: '/chef/dashboard',
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', motDePasse: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(formData.email, formData.motDePasse);
      toast.success(`Bienvenue ${user.prenom} ${user.nom} !`);
      navigate(REDIRECT_ROUTES[user.role] || '/');
    } catch (err) {
      const message = err?.response?.data?.message || 'Email ou mot de passe incorrect';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 flex items-center justify-center p-4">
      
      {/* Card Container */}
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-0 bg-white rounded-2xl shadow-lg overflow-hidden">
        
        {/* Left Side - Branding */}
        <div className="hidden lg:flex flex-col justify-center p-12 bg-gradient-to-br from-blue-100 to-blue-50 text-slate-800">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-200 to-blue-100 rounded-2xl flex items-center justify-center">
                <FiBookOpen className="text-blue-600 text-2xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">ISSATSO</h1>
                <p className="text-slate-600 text-sm">Plateforme Académique</p>
              </div>
            </div>

            {/* Hero Text */}
            <div>
              <h2 className="text-2xl font-bold leading-tight mb-4 text-slate-900">
                Votre espace<br />
                académique
              </h2>
              <p className="text-slate-600">
                Accédez à vos services universitaires.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="p-8 lg:p-12">
          <div className="max-w-md mx-auto">
            
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-200 to-blue-100 rounded-2xl flex items-center justify-center">
                <FiBookOpen className="text-blue-600 text-2xl" />
              </div>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-slate-900">ISSATSO</h1>
                <p className="text-slate-600 text-sm">Plateforme Académique</p>
              </div>
            </div>

            {/* Form Header */}
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Connexion</h1>
              <p className="text-slate-600 text-sm">
                Accédez à votre espace personnel
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-lg">
                <p className="text-sm text-red-700 text-center">{error}</p>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Adresse email institutionnelle
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <FiMail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="prenom.nom@issatso.rnu.tn"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Utilisez votre email ISSATSO
                </p>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-700">
                    Mot de passe
                  </label>
                  <button
                    type="button"
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <FiLock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="motDePasse"
                    value={formData.motDePasse}
                    onChange={handleChange}
                    placeholder="Entrez votre mot de passe"
                    required
                    className="w-full pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Minimum 6 caractères
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    Se connecter à mon compte
                    <FiArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <button
                onClick={() => navigate('/home')}
                className="text-sm text-slate-600 hover:text-slate-900 flex items-center justify-center gap-2 mx-auto"
              >
                ← Retour à la page d'accueil
              </button>
              <p className="text-xs text-slate-500 mt-4">
                © {new Date().getFullYear()} ISSATSO - Plateforme Académique
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default LoginPage;