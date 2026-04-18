import React, { useState, useEffect } from 'react';
import { FiBookOpen, FiAward, FiDownload, FiFilter } from 'react-icons/fi';
import api from '../../services/api';
import PageHeader from '../../components/layout/PageHeader';
import Spinner from '../../components/ui/Spinner';

const NotesPage = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semestreFiltre, setSemestreFiltre] = useState('Tous');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes/mes-notes');
      if (res.data.success) setNotes(res.data.notes);
    } catch (err) {
      console.error("Erreur lors de la récupération des notes", err);
    } finally {
      setLoading(false);
    }
  };

  // Regrouper les notes par semestre
  const notesParSemestre = notes.reduce((acc, note) => {
    const s = note.semestre;
    if (!acc[s]) acc[s] = [];
    acc[s].push(note);
    return acc;
  }, {});

  const calculerMoyenne = (liste) => {
    if (liste.length === 0) return 0;
    const sum = liste.reduce((acc, n) => acc + n.note, 0);
    return (sum / liste.length).toFixed(2);
  };

  if (loading) return <div className="h-96 flex items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader 
        title="Mes Notes & Résultats" 
        subtitle="Consultez vos notes par module et vos moyennes semestrielles."
        icon={FiAward}
      >
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
          <FiDownload /> Exporter PDF
        </button>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-8">
        
        {Object.keys(notesParSemestre).sort().map((semestre) => (
          <div key={semestre} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Header du Semestre */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FiBookOpen className="text-blue-600" /> Semestre {semestre}
              </h3>
              <div className="px-4 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                Moyenne : {calculerMoyenne(notesParSemestre[semestre])} / 20
              </div>
            </div>

            {/* Tableau des Notes */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100">
                    <th className="px-6 py-4">Module</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4 text-center">Note</th>
                    <th className="px-6 py-4">Appréciation</th>
                    <th className="px-6 py-4">Date de publication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {notesParSemestre[semestre].map((n) => (
                    <tr key={n._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-700 capitalize">
                        {n.module.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase">
                          {n.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-base font-black ${n.note >= 10 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {n.note.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 italic text-slate-500">
                        {n.commentaire || (n.note >= 10 ? "Admis" : "Ajourné")}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        {new Date(n.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        {notes.length === 0 && (
          <div className="py-20 text-center bg-white border border-dashed border-slate-300 rounded-3xl">
            <p className="text-slate-400 font-medium">Aucun résultat n'est encore disponible pour cette année.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesPage;