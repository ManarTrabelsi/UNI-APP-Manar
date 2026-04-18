import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { FiSend, FiType, FiTag, FiAlignLeft } from 'react-icons/fi';

const ActualiteModal = ({ isOpen, onClose, onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    titre: '',
    contenu: '',
    categorie: 'general'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Publier une actualité">
      <form onSubmit={handleSubmit} className="space-y-5 p-1">
        
        {/* Titre */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-black uppercase text-slate-400 ml-1 tracking-widest">Titre de l'annonce</label>
          <div className="relative">
            <FiType className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              placeholder="Ex: Calendrier des examens..."
              value={formData.titre}
              onChange={(e) => setFormData({...formData, titre: e.target.value})}
            />
          </div>
        </div>

        {/* Catégorie */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-black uppercase text-slate-400 ml-1 tracking-widest">Catégorie</label>
          <div className="relative">
            <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none appearance-none cursor-pointer"
              value={formData.categorie}
              onChange={(e) => setFormData({...formData, categorie: e.target.value})}
            >
              <option value="general">Général</option>
              <option value="examen">Examen</option>
              <option value="evenement">Événement</option>
              <option value="inscription">Inscription</option>
            </select>
          </div>
        </div>

        {/* Contenu */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-black uppercase text-slate-400 ml-1 tracking-widest">Message</label>
          <div className="relative">
            <FiAlignLeft className="absolute left-3 top-4 text-slate-400" />
            <textarea
              required
              rows="4"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
              placeholder="Écrivez votre contenu ici..."
              value={formData.contenu}
              onChange={(e) => setFormData({...formData, contenu: e.target.value})}
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="light" onClick={onClose} className="flex-1">
            Annuler
          </Button>
          <Button type="submit" variant="primary" icon={FiSend} loading={loading} className="flex-1">
            Publier
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ActualiteModal;