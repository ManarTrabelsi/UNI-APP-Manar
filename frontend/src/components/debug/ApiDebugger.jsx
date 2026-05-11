import React, { useState } from 'react';
import { FiBug, FiCheck, FiX, FiRefreshCw } from 'react-icons/fi';
import api from '../../services/api';

/**
 * Composant de debug pour tester les appels API
 * À utiliser temporairement pour diagnostiquer les problèmes
 */
const ApiDebugger = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test, success, data, error = null) => {
    setResults(prev => [...prev, {
      test,
      success,
      data,
      error,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const clearResults = () => {
    setResults([]);
  };

  const testToken = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    addResult(
      'Token présent',
      !!token,
      { 
        token: token ? token.substring(0, 20) + '...' : null,
        user: user ? JSON.parse(user) : null
      }
    );
  };

  const testModulesAPI = async () => {
    setLoading(true);
    try {
      console.log('🧪 Test API modules...');
      const response = await api.get('/enseignant/mes-modules');
      
      console.log('✅ Réponse reçue:', response);
      
      let modules = [];
      if (Array.isArray(response.data)) {
        modules = response.data;
      } else if (response.data?.data) {
        modules = response.data.data;
      } else if (response.data?.modules) {
        modules = response.data.modules;
      }
      
      addResult(
        'GET /enseignant/mes-modules',
        true,
        {
          status: response.status,
          format: Array.isArray(response.data) ? 'Array' : 'Object',
          count: modules.length,
          modules: modules.map(m => ({
            id: m._id,
            code: m.codeECUE,
            nom: m.nom
          }))
        }
      );
    } catch (error) {
      console.error('❌ Erreur:', error);
      addResult(
        'GET /enseignant/mes-modules',
        false,
        null,
        {
          status: error.response?.status,
          message: error.response?.data?.message || error.message
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const testDevoirsAPI = async () => {
    setLoading(true);
    try {
      const response = await api.get('/assignments/enseignant/mes-devoirs');
      
      const devoirs = response.data.assignments || response.data.data || response.data || [];
      
      addResult(
        'GET /assignments/enseignant/mes-devoirs',
        true,
        {
          status: response.status,
          count: devoirs.length,
          devoirs: devoirs.slice(0, 3).map(d => ({
            id: d._id,
            titre: d.titre
          }))
        }
      );
    } catch (error) {
      addResult(
        'GET /assignments/enseignant/mes-devoirs',
        false,
        null,
        {
          status: error.response?.status,
          message: error.response?.data?.message || error.message
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    clearResults();
    testToken();
    await testModulesAPI();
    await testDevoirsAPI();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Bouton flottant */}
      <button
        onClick={runAllTests}
        disabled={loading}
        className="bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition-all disabled:opacity-50"
        title="Tester l'API"
      >
        {loading ? (
          <FiRefreshCw className="animate-spin" size={20} />
        ) : (
          <FiBug size={20} />
        )}
      </button>

      {/* Panneau de résultats */}
      {results.length > 0 && (
        <div className="absolute bottom-16 right-0 w-96 max-h-96 overflow-y-auto bg-white rounded-lg shadow-2xl border border-gray-200">
          <div className="sticky top-0 bg-purple-600 text-white p-3 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FiBug size={16} />
              <span className="font-semibold">Debug API</span>
            </div>
            <button
              onClick={clearResults}
              className="text-white hover:text-gray-200"
            >
              <FiX size={18} />
            </button>
          </div>

          <div className="p-3 space-y-2">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  result.success
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  {result.success ? (
                    <FiCheck className="text-green-600 mt-0.5" size={16} />
                  ) : (
                    <FiX className="text-red-600 mt-0.5" size={16} />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-gray-800">
                      {result.test}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {result.timestamp}
                    </div>
                    
                    {result.data && (
                      <pre className="mt-2 text-xs bg-white p-2 rounded border border-gray-200 overflow-x-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    )}
                    
                    {result.error && (
                      <div className="mt-2 text-xs text-red-600">
                        <div className="font-semibold">Erreur:</div>
                        <pre className="mt-1 bg-white p-2 rounded border border-red-200 overflow-x-auto">
                          {JSON.stringify(result.error, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="sticky bottom-0 bg-gray-50 p-3 border-t border-gray-200">
            <button
              onClick={runAllTests}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all disabled:opacity-50"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} size={14} />
              Relancer les tests
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiDebugger;
