const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
const Actualite = require("../models/Actualite");
const EmploiDuTemps = require("../models/EmploiDuTemps");
const Inscription = require("../models/Inscription");
const ECUE = require("../models/ECUE");

// ========== DASHBOARD ÉTUDIANT SIMPLE ==========
exports.getEtudiantDashboard = async (req, res) => {
  try {
    const etudiantId = req.user._id;
    
    // 1. Récupérer l'inscription active
    const inscription = await Inscription.findOne({
      etudiant: etudiantId,
      statut: "active"
    }).populate({
      path: "groupe",
      populate: {
        path: "niveau",
        populate: { path: "filiere" }
      }
    });
    
    if (!inscription) {
      return res.json({
        prochainCours: null,
        assignmentsUrgents: [],
        notifications: []
      });
    }
    
    // 2. Récupérer le prochain cours
    const aujourdhui = new Date();
    const joursSemaine = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const jourActuel = joursSemaine[aujourdhui.getDay() - 1];
    const heureActuelle = aujourdhui.getHours() + ":" + String(aujourdhui.getMinutes()).padStart(2, '0');
    
    const edt = await EmploiDuTemps.findOne({
      groupe: inscription.groupe._id,
      actif: true
    });
    
    let prochainCours = null;
    if (edt && jourActuel) {
      const seancesAujourdhui = edt.seances.filter(s => s.jourSemaine === jourActuel);
      const seancesFutures = seancesAujourdhui.filter(s => s.heureDebut > heureActuelle);
      
      if (seancesFutures.length > 0) {
        const next = seancesFutures[0];
        
        // Populer les infos
        const ecue = await ECUE.findById(next.ecue).select("codeECUE nom");
        
        prochainCours = {
          id: next._id,
          nom: ecue?.nom || "Cours",
          code: ecue?.codeECUE || "",
          heure: next.heureDebut,
          salle: next.salle || "À confirmer",
          professeur: next.enseignant ? "Enseignant" : "À confirmer",
          type: next.typeSeance
        };
      }
    }
    
    // 3. Récupérer les ECUE de l'étudiant
    const niveauId = inscription.groupe.niveau._id;
    const UE = require("../models/UE");
    const ues = await UE.find({ niveau: niveauId, actif: true });
    const ueIds = ues.map(u => u._id);
    const ecues = await ECUE.find({ ue: { $in: ueIds }, actif: true });
    const ecueIds = ecues.map(e => e._id);
    
    // 4. Récupérer les devoirs urgents (deadline < 48h et non rendus)
    const maintenant = new Date();
    const dans48h = new Date(maintenant.getTime() + 48 * 60 * 60 * 1000);
    
    const assignments = await Assignment.find({
      ecue: { $in: ecueIds },
      actif: true,
      dateLimite: { $gte: maintenant, $lte: dans48h }
    })
      .populate("ecue", "codeECUE nom")
      .sort({ dateLimite: 1 });
    
    const submissions = await Submission.find({
      etudiant: etudiantId,
      assignment: { $in: assignments.map(a => a._id) }
    });
    
    const assignmentsUrgents = assignments
      .filter(a => !submissions.find(s => s.assignment.toString() === a._id.toString()))
      .map(a => {
        const heuresRestantes = Math.ceil((new Date(a.dateLimite) - maintenant) / (1000 * 3600));
        return {
          id: a._id,
          titre: a.titre,
          cours: a.ecue?.codeECUE || "Cours",
          deadline: heuresRestantes < 24 
            ? `Aujourd'hui ${heuresRestantes}h` 
            : `Demain`,
          dateLimite: a.dateLimite
        };
      });
    
    // 5. Récupérer les notifications récentes (max 3)
    const notifications = await Actualite.find({
      visible: true,
      $or: [
        { dateExpiration: null },
        { dateExpiration: { $gte: maintenant } }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .select("titre contenu createdAt categorie");
    
    const notificationsFormatted = notifications.map(n => ({
      id: n._id,
      message: n.titre,
      contenu: n.contenu.substring(0, 100),
      date: formatRelativeDate(n.createdAt),
      categorie: n.categorie
    }));
    
    res.json({
      prochainCours,
      assignmentsUrgents,
      notifications: notificationsFormatted
    });
    
  } catch (error) {
    console.error("Erreur dashboard:", error);
    res.json({
      prochainCours: null,
      assignmentsUrgents: [],
      notifications: []
    });
  }
};

// Helper: format date relative
function formatRelativeDate(date) {
  const now = new Date();
  const diff = Math.floor((now - new Date(date)) / (1000 * 60 * 60 * 24));
  
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Hier";
  if (diff < 7) return `Il y a ${diff} jours`;
  return new Date(date).toLocaleDateString('fr-FR');
}