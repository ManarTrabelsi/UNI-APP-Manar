import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiChevronDown } from 'react-icons/fi';

const HomePage = () => {
  const navigate = useNavigate();
  const contentRef = useRef(null);

  const scrollToContent = () => {
    contentRef.current?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Navbar Moderne et Minimaliste */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300 group-hover:scale-105">
              <span className="text-white font-bold text-lg">U</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              UniPlatform
            </span>
          </div>
          
          {/* Actions à droite */}
          <div className="flex items-center gap-3">
            {/* Bouton Découvrir - Secondaire */}
            <button
              onClick={scrollToContent}
              className="group hidden md:flex items-center gap-2 px-5 py-2.5 text-slate-700 hover:text-blue-600 font-medium rounded-xl hover:bg-blue-50 transition-all duration-300"
            >
              Découvrir
              <FiChevronDown className="group-hover:translate-y-1 transition-transform duration-300" size={18} />
            </button>

            {/* Bouton Se connecter - Principal */}
            <button
              onClick={() => navigate('/login')}
              className="group px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105 flex items-center gap-2"
            >
              Se connecter
              <FiArrowRight className="group-hover:translate-x-1 transition-transform duration-300" size={18} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100 mb-8 animate-fade-in">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-blue-700">Plateforme de gestion universitaire</span>
          </div>
          
          {/* Titre Principal */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6 animate-fade-in-up">
            <span className="bg-gradient-to-r from-slate-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent">
              Gérez votre université
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              en toute simplicité
            </span>
          </h1>
          
          {/* Description */}
          <p className="text-xl md:text-2xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
            Une solution moderne pour digitaliser vos certificats, suivre vos étudiants et gérer vos opérations académiques
          </p>
          
          {/* Boutons CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up animation-delay-400">
            {/* Bouton Principal */}
            <button
              onClick={() => navigate('/login')}
              className="group inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-semibold text-lg shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
            >
              Commencer maintenant
              <FiArrowRight className="group-hover:translate-x-2 transition-transform duration-300" size={22} />
            </button>

            {/* Bouton Découvrir - Mobile/Desktop */}
            <button
              onClick={scrollToContent}
              className="group inline-flex items-center gap-2 px-8 py-5 bg-white text-slate-700 rounded-2xl font-semibold text-lg border-2 border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Explorer la plateforme
              <FiChevronDown className="group-hover:translate-y-1 transition-transform duration-300" size={20} />
            </button>
          </div>

          {/* Indicateur de scroll */}
          <div className="mt-16 animate-bounce">
            <button
              onClick={scrollToContent}
              className="inline-flex flex-col items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors duration-300"
            >
              <span className="text-sm font-medium">Découvrir plus</span>
              <FiChevronDown size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* Section Contenu - Référence pour le scroll */}
      <section ref={contentRef} className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          {/* Titre de section */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Une plateforme complète
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour gérer efficacement votre établissement
            </p>
          </div>

          {/* Grille de fonctionnalités */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group p-8 rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-500/30">
                <span className="text-3xl">📚</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Gestion des certificats</h3>
              <p className="text-slate-600 leading-relaxed">
                Générez et gérez vos certificats universitaires en quelques clics avec signature numérique et QR code
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-3xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-indigo-500/30">
                <span className="text-3xl">🎓</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Suivi des étudiants</h3>
              <p className="text-slate-600 leading-relaxed">
                Suivez les performances, présences et résultats de vos étudiants en temps réel
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-3xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-purple-500/30">
                <span className="text-3xl">📊</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Analyses et rapports</h3>
              <p className="text-slate-600 leading-relaxed">
                Visualisez vos données avec des tableaux de bord intuitifs et des rapports détaillés
              </p>
            </div>
          </div>

          {/* CTA dans le contenu */}
          <div className="mt-16 text-center">
            <button
              onClick={() => navigate('/login')}
              className="group inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-semibold text-lg shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
            >
              Commencer gratuitement
              <FiArrowRight className="group-hover:translate-x-2 transition-transform duration-300" size={22} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer Minimaliste */}
      <footer className="bg-white border-t border-slate-200 py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Logo et Copyright */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">U</span>
              </div>
              <div>
                <div className="font-semibold text-slate-900">UniPlatform</div>
                <div className="text-xs text-slate-500">© {new Date().getFullYear()} Tous droits réservés</div>
              </div>
            </div>

            {/* Liens */}
            <div className="flex flex-wrap gap-6 text-sm">
              <a 
                href="mailto:contact@uniplatform.tn"
                className="text-slate-600 hover:text-blue-600 transition-colors duration-200"
              >
                Contact
              </a>
              <a 
                href="tel:+21612345678"
                className="text-slate-600 hover:text-blue-600 transition-colors duration-200"
              >
                Support
              </a>
              <button 
                onClick={() => navigate('/login')}
                className="text-slate-600 hover:text-blue-600 transition-colors duration-200"
              >
                Connexion
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Styles pour les animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
          animation-fill-mode: forwards;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
};

export default HomePage;
