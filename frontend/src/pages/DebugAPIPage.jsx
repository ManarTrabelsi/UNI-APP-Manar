import React, { useState } from 'react';
import api from '../services/api';

const DebugAPIPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const addLog = (message, data = null, type = 'info') => {
    const log = {
      time: new Date().toLocaleTimeString(),
      message,
      data,
      type
    };
    setLogs(prev => [...prev, log]);
    
    // Aussi dans la console
    if (type === 'error') {
      console.error(`[${log.time}] ${message}`, data);
    } else {
      console.log(`[${log.time}] ${message}`, data);
    }
  };

  const testEnseignantModules = async () => {
    setLogs([]);
    setLoading(true);
    
    try {
      addLog('🔍 TEST: /api/enseignant/mes-modules');
      
      // 1. Vérifier le token
      const token = localStorage.getItem('token');
      addLog('1. Token présent?', token ? 'OUI ✅' : 'NON ❌', token ? 'info' : 'error');
      
      if (!token) {
        addLog('❌ ERREUR: Pas de token. Connectez-vous d\'abord!', null, 'error');
        setLoading(false);
        return;
      }
      
      // 2. Vérifier l'utilisateur
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      addLog('2. Utilisateur', user);
      addLog('   - Role:', user.role);
      addLog('   - Email:', user.email);
      
      // 3. Faire la requête
      addLog('3. Envoi requête GET /api/enseignant/mes-modules...');
      
      const response = await api.get('/enseignant/mes-modules');
      
      addLog('4. ✅ RÉPONSE REÇUE');
      addLog('   - Status:', response.status);
      addLog('   - Headers:', response.headers);
      addLog('   - Response complète:', response);
      
      // 4. Analyser la structure de la réponse
      addLog('5. ANALYSE DE LA STRUCTURE:');
      addLog('   - Type de response.data:', typeof response.data);
      addLog('   - Est un Array?', Array.isArray(response.data) ? 'OUI ✅' : 'NON ❌');
      addLog('   - Contenu response.data:', response.data);
      
      if (response.data) {
        // Vérifier les différentes structures possibles
        if (Array.isArray(response.data)) {
          addLog('   📦 FORMAT: Array direct', null, 'info');
          addLog('   - Nombre d\'éléments:', response.data.length);
          if (response.data.length > 0) {
            addLog('   - Premier élément:', response.data[0]);
          }
        } else if (response.data.data && Array.isArray(response.data.data)) {
          addLog('   📦 FORMAT: {data: [...]}', null, 'info');
          addLog('   - Nombre d\'éléments:', response.data.data.length);
          if (response.data.data.length > 0) {
            addLog('   - Premier élément:', response.data.data[0]);
          }
        } else if (response.data.modules && Array.isArray(response.data.modules)) {
          addLog('   📦 FORMAT: {modules: [...]}', null, 'info');
          addLog('   - Nombre d\'éléments:', response.data.modules.length);
          if (response.data.modules.length > 0) {
            addLog('   - Premier élément:', response.data.modules[0]);
          }
        } else {
          addLog('   ⚠️ FORMAT INCONNU', response.data, 'error');
        }
      }
      
      // 5. Simuler ce que fait le composant
      addLog('6. SIMULATION DU COMPOSANT:');
      let modulesData = [];
      
      if (Array.isArray(response.data)) {
        modulesData = response.data;
        addLog('   - setModules(response.data)');
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        modulesData = response.data.data;
        addLog('   - setModules(response.data.data)');
      } else if (response.data && response.data.modules && Array.isArray(response.data.modules)) {
        modulesData = response.data.modules;
        addLog('   - setModules(response.data.modules)');
      }
      
      addLog('   - Modules extraits:', modulesData.length);
      addLog('   - Contenu:', modulesData);
      
      if (modulesData.length === 0) {
        addLog('❌ PROBLÈME: Aucun module extrait!', null, 'error');
      } else {
        addLog('✅ SUCCESS: ' + modulesData.length + ' modules extraits', null, 'info');
      }
      
    } catch (error) {
      addLog('❌ ERREUR REQUÊTE', null, 'error');
      addLog('   - Message:', error.message);
      addLog('   - Response:', error.response);
      addLog('   - Status:', error.response?.status);
      addLog('   - Data:', error.response?.data);
      addLog('   - Erreur complète:', error);
    } finally {
      setLoading(false);
    }
  };

  const testEtudiantCours = async () => {
    setLogs([]);
    setLoading(true);
    
    try {
      addLog('🔍 TEST: /api/cours/mes-cours');
      
      const token = localStorage.getItem('token');
      addLog('1. Token présent?', token ? 'OUI ✅' : 'NON ❌', token ? 'info' : 'error');
      
      if (!token) {
        addLog('❌ ERREUR: Pas de token. Connectez-vous d\'abord!', null, 'error');
        setLoading(false);
        return;
      }
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      addLog('2. Utilisateur', user);
      
      addLog('3. Envoi requête GET /api/cours/mes-cours...');
      
      const response = await api.get('/cours/mes-cours');
      
      addLog('4. ✅ RÉPONSE REÇUE');
      addLog('   - Status:', response.status);
      addLog('   - Response complète:', response);
      addLog('   - Type de response.data:', typeof response.data);
      addLog('   - Contenu response.data:', response.data);
      
      if (response.data) {
        addLog('5. STRUCTURE:');
        addLog('   - success:', response.data.success);
        addLog('   - niveau:', response.data.niveau);
        addLog('   - groupe:', response.data.groupe);
        addLog('   - cours:', response.data.cours);
        addLog('   - Nombre de cours:', response.data.cours?.length || 0);
      }
      
    } catch (error) {
      addLog('❌ ERREUR REQUÊTE', null, 'error');
      addLog('   - Message:', error.message);
      addLog('   - Response:', error.response);
      addLog('   - Status:', error.response?.status);
      addLog('   - Data:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const testEtudiantDevoirs = async () => {
    setLogs([]);
    setLoading(true);
    
    try {
      addLog('🔍 TEST: /api/assignments/mes-devoirs');
      
      const token = localStorage.getItem('token');
      addLog('1. Token présent?', token ? 'OUI ✅' : 'NON ❌', token ? 'info' : 'error');
      
      if (!token) {
        addLog('❌ ERREUR: Pas de token. Connectez-vous d\'abord!', null, 'error');
        setLoading(false);
        return;
      }
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      addLog('2. Utilisateur', user);
      
      addLog('3. Envoi requête GET /api/assignments/mes-devoirs...');
      
      const response = await api.get('/assignments/mes-devoirs');
      
      addLog('4. ✅ RÉPONSE REÇUE');
      addLog('   - Status:', response.status);
      addLog('   - Response complète:', response);
      addLog('   - Type de response.data:', typeof response.data);
      addLog('   - Contenu response.data:', response.data);
      
      if (response.data) {
        addLog('5. STRUCTURE:');
        addLog('   - success:', response.data.success);
        addLog('   - count:', response.data.count);
        addLog('   - assignments:', response.data.assignments);
        addLog('   - Nombre de devoirs:', response.data.assignments?.length || 0);
      }
      
    } catch (error) {
      addLog('❌ ERREUR REQUÊTE', null, 'error');
      addLog('   - Message:', error.message);
      addLog('   - Response:', error.response);
      addLog('   - Status:', error.response?.status);
      addLog('   - Data:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
    console.clear();
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', backgroundColor: '#1e1e1e', color: '#d4d4d4', minHeight: '100vh' }}>
      <h1 style={{ color: '#4fc3f7', marginBottom: '20px' }}>🔍 Debug API - Test Complet</h1>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button 
          onClick={testEnseignantModules}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          Test Enseignant - Mes Modules
        </button>
        
        <button 
          onClick={testEtudiantCours}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          Test Étudiant - Mes Cours
        </button>
        
        <button 
          onClick={testEtudiantDevoirs}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#ff9800',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          Test Étudiant - Mes Devoirs
        </button>
        
        <button 
          onClick={clearLogs}
          style={{
            padding: '10px 20px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Effacer les logs
        </button>
      </div>

      {loading && (
        <div style={{ padding: '10px', backgroundColor: '#333', borderRadius: '5px', marginBottom: '10px' }}>
          ⏳ Chargement en cours...
        </div>
      )}

      <div style={{ backgroundColor: '#252526', padding: '15px', borderRadius: '5px', maxHeight: '70vh', overflow: 'auto' }}>
        {logs.length === 0 ? (
          <div style={{ color: '#888', textAlign: 'center', padding: '20px' }}>
            Cliquez sur un bouton pour commencer le test
          </div>
        ) : (
          logs.map((log, index) => (
            <div 
              key={index} 
              style={{ 
                marginBottom: '10px', 
                padding: '8px',
                backgroundColor: log.type === 'error' ? '#5a1a1a' : '#2a2a2a',
                borderLeft: `3px solid ${log.type === 'error' ? '#f44336' : '#4fc3f7'}`,
                borderRadius: '3px'
              }}
            >
              <div style={{ color: '#888', fontSize: '11px', marginBottom: '3px' }}>
                [{log.time}]
              </div>
              <div style={{ color: log.type === 'error' ? '#ff6b6b' : '#d4d4d4', fontWeight: 'bold' }}>
                {log.message}
              </div>
              {log.data !== null && (
                <pre style={{ 
                  marginTop: '5px', 
                  padding: '10px', 
                  backgroundColor: '#1e1e1e', 
                  borderRadius: '3px',
                  overflow: 'auto',
                  fontSize: '12px',
                  color: '#ce9178'
                }}>
                  {typeof log.data === 'object' ? JSON.stringify(log.data, null, 2) : String(log.data)}
                </pre>
              )}
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#252526', borderRadius: '5px' }}>
        <h3 style={{ color: '#4fc3f7', marginBottom: '10px' }}>📋 Instructions:</h3>
        <ol style={{ lineHeight: '1.8' }}>
          <li>Connectez-vous d'abord (enseignant ou étudiant)</li>
          <li>Revenez sur cette page: <code>/debug-api</code></li>
          <li>Cliquez sur le bouton de test correspondant</li>
          <li>Analysez les logs ci-dessus</li>
          <li>Ouvrez aussi la console (F12) pour voir les logs détaillés</li>
        </ol>
      </div>
    </div>
  );
};

export default DebugAPIPage;
