import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const PublierNotes = () => {
  const [filieres, setFilieres] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [ues, setUes] = useState([]);
  const [ecues, setEcues] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [notesExistantes, setNotesExistantes] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedNiveau, setSelectedNiveau] = useState('');
  const [selectedUE, setSelectedUE] = useState('');
  const [selectedECUE, setSelectedECUE] = useState('');
  const [selectedEvaluation, setSelectedEvaluation] = useState('');
  const [notes, setNotes] = useState({});

  useEffect(() => {
    fetchFilieres();
  }, []);

  const fetchFilieres = async () => {
    try {
      const res = await api.get('/filieres');
      setFilieres(res.data.filieres || []);
    } catch (error) {
      console.error('Erreur chargement filières:', error);
      toast.error('Impossible de charger les filières');
    }
  };

  const fetchNiveaux = async (filiereId) => {
    try {
      const res = await api.get(`/niveaux?filiere=${filiereId}`);
      setNiveaux(res.data.niveaux || []);
    } catch (error) {
      console.error('Erreur chargement niveaux:', error);
      toast.error('Impossible de charger les niveaux');
    }
  };

  const fetchUEs = async (niveauId) => {
    try {
      const res = await api.get(`/ues?niveau=${niveauId}`);
      setUes(res.data.ues || []);
    } catch (error) {
      console.error('Erreur chargement UE:', error);
      toast.error('Impossible de charger les UE');
    }
  };

  const fetchECUEs = async (ueId) => {
    try {
      const res = await api.get(`/ecues?ue=${ueId}`);
      setEcues(res.data.ecues || []);
    } catch (error) {
      console.error('Erreur chargement ECUE:', error);
      toast.error('Impossible de charger les ECUE');
    }
  };

  const fetchEvaluations = async (ecueId) => {
    try {
      const res = await api.get(`/evaluations?ecue=${ecueId}`);
      const evals = res.data.evaluations || [];
      setEvaluations(evals);
      if (evals.length > 0) {
        setSelectedEvaluation(evals[0]._id);
      } else {
        setSelectedEvaluation('');
        toast.warning('Aucune évaluation trouvée pour ce module');
      }
    } catch (error) {
      console.error('Erreur chargement évaluations:', error);
      setEvaluations([]);
      setSelectedEvaluation('');
    }
  };

  const fetchNotesExistantes = async (evaluationId, etudiantsList) => {
    try {
      const res = await api.get(`/notes?evaluation=${evaluationId}`);
      const notesData = res.data.notes || [];
      
      const notesMap = {};
      notesData.forEach(note => {
        const etudiantId = note.etudiant?._id;
        if (etudiantId) {
          notesMap[etudiantId] = {
            valeur: note.valeur,
            commentaire: note.commentaire || '',
            noteId: note._id
          };
        }
      });
      setNotesExistantes(notesMap);
      
      // Initialiser les notes avec les valeurs existantes
      const initialNotes = {};
      etudiantsList.forEach(etd => {
        const existing = notesMap[etd._id];
        initialNotes[etd._id] = {
          valeur: existing?.valeur || '',
          commentaire: existing?.commentaire || '',
          publie: !!existing,
          noteId: existing?.noteId
        };
      });
      setNotes(initialNotes);
      
    } catch (error) {
      console.error('Erreur chargement notes existantes:', error);
    }
  };

  const fetchEtudiants = async (ecueId, evaluationId) => {
    setLoading(true);
    try {
      const ecueRes = await api.get(`/ecues/${ecueId}`);
      const ecue = ecueRes.data.ecue;
      
      let niveauId = selectedNiveau;
      if (ecue.ue?.niveau) {
        niveauId = ecue.ue.niveau;
      }
      
      const inscriptionsRes = await api.get(`/inscriptions?niveau=${niveauId}&statut=active&limit=500`);
      const inscriptions = inscriptionsRes.data.inscriptions || [];
      
      const etudiantsList = inscriptions.map(ins => ({
        _id: ins.etudiant?._id,
        nom: ins.etudiant?.nom,
        prenom: ins.etudiant?.prenom,
        email: ins.etudiant?.email,
        inscriptionId: ins._id
      }));
      
      setEtudiants(etudiantsList);
      
      if (evaluationId) {
        await fetchNotesExistantes(evaluationId, etudiantsList);
      } else {
        const initialNotes = {};
        etudiantsList.forEach(etd => {
          initialNotes[etd._id] = { valeur: '', commentaire: '', publie: false };
        });
        setNotes(initialNotes);
      }
      
    } catch (error) {
      console.error('Erreur chargement étudiants:', error);
      toast.error('Impossible de charger les étudiants');
    } finally {
      setLoading(false);
    }
  };

  const handleFiliereChange = (e) => {
    const filiereId = e.target.value;
    setSelectedFiliere(filiereId);
    setSelectedNiveau('');
    setSelectedUE('');
    setSelectedECUE('');
    setSelectedEvaluation('');
    setNiveaux([]);
    setUes([]);
    setEcues([]);
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (filiereId) fetchNiveaux(filiereId);
  };

  const handleNiveauChange = (e) => {
    const niveauId = e.target.value;
    setSelectedNiveau(niveauId);
    setSelectedUE('');
    setSelectedECUE('');
    setSelectedEvaluation('');
    setUes([]);
    setEcues([]);
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (niveauId) fetchUEs(niveauId);
  };

  const handleUEChange = (e) => {
    const ueId = e.target.value;
    setSelectedUE(ueId);
    setSelectedECUE('');
    setSelectedEvaluation('');
    setEcues([]);
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (ueId) fetchECUEs(ueId);
  };

  const handleECUEChange = async (e) => {
    const ecueId = e.target.value;
    setSelectedECUE(ecueId);
    setSelectedEvaluation('');
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (ecueId) {
      await fetchEvaluations(ecueId);
    }
  };

  const handleEvaluationChange = async (e) => {
    const evaluationId = e.target.value;
    setSelectedEvaluation(evaluationId);
    if (selectedECUE && evaluationId) {
      await fetchEtudiants(selectedECUE, evaluationId);
    }
  };

  const handleNoteChange = (etudiantId, field, value) => {
    setNotes(prev => ({
      ...prev,
      [etudiantId]: { ...prev[etudiantId], [field]: value }
    }));
  };

  const handlePublishNote = async (etudiantId) => {
    const note = notes[etudiantId];
    if (!note.valeur || note.valeur === '') {
      toast.error('Veuillez saisir une note');
      return;
    }
    
    const noteValue = parseFloat(note.valeur);
    if (noteValue < 0 || noteValue > 20) {
      toast.error('La note doit être comprise entre 0 et 20');
      return;
    }
    
    if (!selectedEvaluation) {
      toast.error('Aucune évaluation sélectionnée');
      return;
    }
    
    try {
      const etudiant = etudiants.find(e => e._id === etudiantId);
      
      if (note.noteId) {
        // Modifier la note existante
        await api.put(`/notes/${note.noteId}`, {
          valeur: noteValue,
          commentaire: note.commentaire || ''
        });
        toast.success(`Note modifiée pour ${etudiant?.prenom} ${etudiant?.nom}`);
      } else {
        // Créer une nouvelle note
        await api.post('/notes', {
          etudiant: etudiantId,
          evaluation: selectedEvaluation,
          valeur: noteValue,
          commentaire: note.commentaire || ''
        });
        toast.success(`Note publiée pour ${etudiant?.prenom} ${etudiant?.nom}`);
      }
      
      setNotes(prev => ({
        ...prev,
        [etudiantId]: { ...prev[etudiantId], publie: true, noteId: note.noteId || 'new' }
      }));
      
      // Recharger les notes existantes
      await fetchNotesExistantes(selectedEvaluation, etudiants);
      
    } catch (error) {
      console.error('Erreur publication:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la publication');
    }
  };

  const handlePublishAll = async () => {
    if (!selectedEvaluation) {
      toast.error('Aucune évaluation sélectionnée');
      return;
    }
    
    let createdCount = 0;
    let modifiedCount = 0;
    let errorCount = 0;
    
    for (const etudiant of etudiants) {
      const note = notes[etudiant._id];
      if (note.valeur && note.valeur !== '') {
        try {
          const noteValue = parseFloat(note.valeur);
          
          if (note.noteId) {
            await api.put(`/notes/${note.noteId}`, {
              valeur: noteValue,
              commentaire: note.commentaire || ''
            });
            modifiedCount++;
          } else {
            await api.post('/notes', {
              etudiant: etudiant._id,
              evaluation: selectedEvaluation,
              valeur: noteValue,
              commentaire: note.commentaire || ''
            });
            createdCount++;
          }
          
          setNotes(prev => ({
            ...prev,
            [etudiant._id]: { ...prev[etudiant._id], publie: true }
          }));
        } catch (error) {
          errorCount++;
          console.error(`Erreur pour ${etudiant.prenom} ${etudiant.nom}:`, error);
        }
      }
    }
    
    toast.success(`${createdCount} créée(s), ${modifiedCount} modifiée(s), ${errorCount} erreur(s)`);
    await fetchNotesExistantes(selectedEvaluation, etudiants);
  };

  const selectedECUEData = ecues.find(e => e._id === selectedECUE);
  const selectedEvalData = evaluations.find(e => e._id === selectedEvaluation);

  if (loading && etudiants.length === 0) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-slate-200 rounded w-1/4"></div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">⭐ Publier les notes</h1>
        <p className="text-slate-500 text-sm mt-1">Saisissez, publiez et modifiez les notes des étudiants</p>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl border shadow-sm p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Filière</label>
            <select
              value={selectedFiliere}
              onChange={handleFiliereChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Sélectionner une filière</option>
              {filieres.map(f => (
                <option key={f._id} value={f._id}>{f.code} - {f.nom}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Niveau</label>
            <select
              value={selectedNiveau}
              onChange={handleNiveauChange}
              disabled={!selectedFiliere}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
            >
              <option value="">Sélectionner un niveau</option>
              {niveaux.map(n => (
                <option key={n._id} value={n._id}>{n.nom}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">UE</label>
            <select
              value={selectedUE}
              onChange={handleUEChange}
              disabled={!selectedNiveau}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
            >
              <option value="">Sélectionner une UE</option>
              {ues.map(u => (
                <option key={u._id} value={u._id}>{u.codeUE} - {u.nom}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Module (ECUE)</label>
            <select
              value={selectedECUE}
              onChange={handleECUEChange}
              disabled={!selectedUE}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
            >
              <option value="">Sélectionner un module</option>
              {ecues.map(e => (
                <option key={e._id} value={e._id}>{e.codeECUE} - {e.nom}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Évaluation</label>
            <select
              value={selectedEvaluation}
              onChange={handleEvaluationChange}
              disabled={!selectedECUE || evaluations.length === 0}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
            >
              <option value="">Sélectionner une évaluation</option>
              {evaluations.map(e => (
                <option key={e._id} value={e._id}>
                  {e.titre} ({e.type}) - Coeff: {e.coefficient}
                </option>
              ))}
            </select>
            {selectedECUE && evaluations.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                ⚠️ Aucune évaluation. Créez d'abord une évaluation.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Liste des étudiants */}
      {selectedECUE && selectedEvaluation && etudiants.length > 0 && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center">
            <div>
              <h2 className="font-bold text-lg">{selectedECUEData?.codeECUE} - {selectedECUEData?.nom}</h2>
              <p className="text-sm text-blue-100 mt-0.5">
                {selectedEvalData?.titre} ({selectedEvalData?.type}) - Coefficient: {selectedEvalData?.coefficient}
              </p>
              <p className="text-xs text-blue-100">{etudiants.length} étudiant(s)</p>
            </div>
            <button
              onClick={handlePublishAll}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              📤 Publier/Modifier toutes
            </button>
          </div>
          
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-white">
                <tr className="bg-slate-50 border-b">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Étudiant</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Email</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Note /20</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Commentaire</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Action</th>
                 </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12">
                      <div className="animate-pulse">Chargement des étudiants...</div>
                    </td>
                  </tr>
                ) : etudiants.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-slate-400">
                      Aucun étudiant trouvé pour ce module
                    </td>
                  </tr>
                ) : (
                  etudiants.map(etudiant => {
                    const noteData = notes[etudiant._id] || { valeur: '', commentaire: '', publie: false };
                    return (
                      <tr key={etudiant._id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                              {etudiant.prenom?.[0]}{etudiant.nom?.[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 text-sm">
                                {etudiant.prenom} {etudiant.nom}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-slate-600">{etudiant.email}</p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="20"
                            value={noteData.valeur || ''}
                            onChange={(e) => handleNoteChange(etudiant._id, 'valeur', e.target.value)}
                            className="w-20 px-2 py-1 text-center border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            placeholder="–"
                          />
                          {noteData.publie && (
                            <span className="ml-2 text-xs text-green-600">✓ Publiée</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={noteData.commentaire || ''}
                            onChange={(e) => handleNoteChange(etudiant._id, 'commentaire', e.target.value)}
                            placeholder="Commentaire (optionnel)"
                            className="w-full px-2 py-1 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handlePublishNote(etudiant._id)}
                            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition"
                          >
                            {noteData.publie ? '✏️ Modifier' : '📤 Publier'}
                          </button>
                        </td>
                       </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublierNotes;