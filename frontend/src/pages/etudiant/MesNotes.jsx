import React, { useState, useEffect } from 'react';
import { FiStar, FiTrendingUp, FiAward, FiRefreshCw, FiBookOpen } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const MesNotes = () => {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [moyenneGenerale, setMoyenneGenerale] = useState(0);
  const [creditsValides, setCreditsValides] = useState(0);
  const [creditsTotal, setCreditsTotal] = useState(0);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notes/mes-notes');
      const notesData = res.data.notes || [];
      setNotes(notesData);
      
      // Calculer la moyenne générale
      let somme = 0;
      let count = 0;
      notesData.forEach(note => {
        if (note.valeur) {
          somme += note.valeur;
          count++;
        }
      });
      setMoyenneGenerale(count > 0 ? (somme / count).toFixed(2) : 0);
      
      // Simuler les crédits (à adapter selon ta logique)
      setCreditsValides(78);
      setCreditsTotal(180);
      
    } catch (error) {
      console.error('Erreur chargement notes:', error);
      toast.error('Impossible de charger vos notes');
    } finally {
      setLoading(false);
    }
  };

  const getNoteColor = (note) => {
    if (note >= 16) return 'text-green-600 bg-green-50';
    if (note >= 14) return 'text-emerald-600 bg-emerald-50';
    if (note >= 12) return 'text-blue-600 bg-blue-50';
    if (note >= 10) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const getMention = (moyenne) => {
    if (moyenne >= 18) return 'Excellent 🏆';
    if (moyenne >= 16) return 'Très Bien ⭐';
    if (moyenne >= 14) return 'Bien 📚';
    if (moyenne >= 12) return 'Assez Bien 👍';
    if (moyenne >= 10) return 'Passable ✅';
    return 'Non validé ❌';
  };

  // Grouper les notes par ECUE
  const notesParECUE = notes.reduce((acc, note) => {
    const ecueId = note.evaluation?.ecue?._id;
    if (!ecueId) return acc;
    
    if (!acc[ecueId]) {
      acc[ecueId] = {
        ecue: note.evaluation?.ecue,
        notes: [],
        moyenne: 0
      };
    }
    acc[ecueId].notes.push(note);
    return acc;
  }, {});

  // Calculer la moyenne par ECUE
  Object.values(notesParECUE).forEach(item => {
    const somme = item.notes.reduce((sum, n) => sum + (n.valeur || 0), 0);
    item.moyenne = item.notes.length > 0 ? (somme / item.notes.length).toFixed(2) : 0;
  });

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 rounded-xl"></div>)}
          </div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      {/* En-tête */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">⭐ Mes notes</h1>
        <p className="text-slate-500 text-sm mt-1">Consultez vos résultats académiques</p>
      </div>

      {/* Cartes récapitulatives */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Moyenne générale</p>
              <p className="text-2xl font-bold text-slate-800">{moyenneGenerale}/20</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Mention</p>
              <p className="text-sm font-bold text-blue-600">{getMention(moyenneGenerale)}</p>
            </div>
            <div className="text-3xl">🏆</div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Crédits validés</p>
              <p className="text-2xl font-bold text-green-600">{creditsValides}/{creditsTotal}</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Progression</p>
              <p className="text-2xl font-bold text-blue-600">{Math.round((creditsValides / creditsTotal) * 100)}%</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </div>
      </div>

      {/* Liste des notes par module */}
      {Object.keys(notesParECUE).length === 0 ? (
        <div className="bg-white rounded-xl border shadow-sm p-12 text-center">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-lg font-semibold text-slate-700">Aucune note disponible</h3>
          <p className="text-slate-400 text-sm mt-1">Vos notes apparaîtront ici une fois publiées par les enseignants</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.values(notesParECUE).map((item, idx) => (
            <div key={idx} className="bg-white rounded-xl border shadow-sm overflow-hidden">
              {/* En-tête du module */}
              <div className="p-4 bg-gradient-to-r from-slate-800 to-slate-700 text-white">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-semibold opacity-80">{item.ecue?.codeECUE}</p>
                    <h3 className="font-bold text-lg">{item.ecue?.nom}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-80">Moyenne du module</p>
                    <p className={`text-2xl font-bold ${item.moyenne >= 10 ? 'text-green-400' : 'text-red-400'}`}>
                      {item.moyenne}/20
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Liste des notes */}
              <div className="divide-y">
                {item.notes.map((note, noteIdx) => (
                  <div key={noteIdx} className="p-4 hover:bg-slate-50 transition">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-slate-800">{note.evaluation?.titre}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {note.evaluation?.type} - Coefficient: {note.evaluation?.coefficient}
                        </p>
                        {note.commentaire && (
                          <p className="text-xs text-slate-400 mt-1 italic">💬 {note.commentaire}</p>
                        )}
                      </div>
                      <div className={`px-3 py-2 rounded-lg font-bold text-lg ${getNoteColor(note.valeur)}`}>
                        {note.valeur}/20
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bouton refresh */}
      <button
        onClick={fetchNotes}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition"
      >
        🔄
      </button>
    </div>
  );
};

export default MesNotes;