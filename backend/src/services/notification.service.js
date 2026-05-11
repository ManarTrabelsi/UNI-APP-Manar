/**
 * Service de notifications
 * Gère la création et l'envoi de notifications en temps réel
 */

const Notification = require("../models/Notification");
const Inscription = require("../models/Inscription");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const Groupe = require("../models/Groupe");
const Niveau = require("../models/Niveau");

/**
 * Envoyer une notification à un ou plusieurs utilisateurs
 */
const envoyerNotification = async (io, { destinataires, type, titre, message, lien, metadata }) => {
  try {
    // Créer les notifications en base
    const notifications = await Notification.insertMany(
      destinataires.map((destId) => ({
        destinataire: destId,
        type,
        titre,
        message,
        lien,
        metadata,
      }))
    );

    // Envoyer via Socket.IO en temps réel
    if (io) {
      destinataires.forEach((destId) => {
        io.to(destId.toString()).emit("nouvelle-notification", {
          type,
          titre,
          message,
          lien,
          metadata,
          createdAt: new Date(),
        });
      });
    }

    return notifications;
  } catch (error) {
    console.error("❌ Erreur envoi notification:", error);
    throw error;
  }
};

/**
 * Notifier les étudiants d'un nouveau cours
 */
const notifierNouveauCours = async (io, cours) => {
  try {
    // Récupérer l'ECUE et l'UE pour trouver le niveau
    const ecue = await ECUE.findById(cours.ecue).populate("ue");
    if (!ecue || !ecue.ue) {
      console.log("⚠️ ECUE ou UE non trouvé pour le cours");
      return;
    }

    const niveauId = ecue.ue.niveau;

    // Trouver tous les étudiants inscrits dans ce niveau
    const inscriptions = await Inscription.find({
      statut: "active",
    }).populate({
      path: "groupe",
      populate: { path: "niveau" },
    });

    // Filtrer les inscriptions du bon niveau
    const etudiantsIds = inscriptions
      .filter((insc) => insc.groupe?.niveau?._id.toString() === niveauId.toString())
      .map((insc) => insc.etudiant);

    if (etudiantsIds.length === 0) {
      console.log("⚠️ Aucun étudiant trouvé pour ce niveau");
      return;
    }

    // Envoyer la notification
    await envoyerNotification(io, {
      destinataires: etudiantsIds,
      type: "cours",
      titre: "📚 Nouveau cours disponible",
      message: `Un nouveau cours "${cours.titre}" a été ajouté pour ${ecue.nom}`,
      lien: `/etudiant/cours`,
      metadata: {
        coursId: cours._id,
        ecueId: cours.ecue,
        enseignantId: cours.enseignant,
      },
    });

    console.log(`✅ Notification envoyée à ${etudiantsIds.length} étudiant(s)`);
  } catch (error) {
    console.error("❌ Erreur notifierNouveauCours:", error);
  }
};

/**
 * Notifier les étudiants d'un nouveau devoir
 */
const notifierNouveauDevoir = async (io, assignment) => {
  try {
    // Récupérer l'ECUE et l'UE pour trouver le niveau
    const ecue = await ECUE.findById(assignment.ecue).populate("ue");
    if (!ecue || !ecue.ue) {
      console.log("⚠️ ECUE ou UE non trouvé pour le devoir");
      return;
    }

    const niveauId = ecue.ue.niveau;

    // Trouver tous les étudiants inscrits dans ce niveau
    const inscriptions = await Inscription.find({
      statut: "active",
    }).populate({
      path: "groupe",
      populate: { path: "niveau" },
    });

    // Filtrer les inscriptions du bon niveau
    const etudiantsIds = inscriptions
      .filter((insc) => insc.groupe?.niveau?._id.toString() === niveauId.toString())
      .map((insc) => insc.etudiant);

    if (etudiantsIds.length === 0) {
      console.log("⚠️ Aucun étudiant trouvé pour ce niveau");
      return;
    }

    // Formater la date limite
    const dateLimite = new Date(assignment.dateLimite).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    // Envoyer la notification
    await envoyerNotification(io, {
      destinataires: etudiantsIds,
      type: "devoir",
      titre: "📝 Nouveau devoir à rendre",
      message: `Un nouveau devoir "${assignment.titre}" a été ajouté pour ${ecue.nom}. Date limite: ${dateLimite}`,
      lien: `/etudiant/devoirs`,
      metadata: {
        assignmentId: assignment._id,
        ecueId: assignment.ecue,
        enseignantId: assignment.enseignant,
      },
    });

    console.log(`✅ Notification devoir envoyée à ${etudiantsIds.length} étudiant(s)`);
  } catch (error) {
    console.error("❌ Erreur notifierNouveauDevoir:", error);
  }
};

/**
 * Récupérer les notifications d'un utilisateur
 */
const getNotifications = async (userId, { limit = 20, nonLues = false } = {}) => {
  try {
    const filtre = { destinataire: userId };
    if (nonLues) {
      filtre.lu = false;
    }

    const notifications = await Notification.find(filtre)
      .sort({ createdAt: -1 })
      .limit(limit);

    return notifications;
  } catch (error) {
    console.error("❌ Erreur getNotifications:", error);
    throw error;
  }
};

/**
 * Marquer une notification comme lue
 */
const marquerCommeLue = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, destinataire: userId },
      { lu: true },
      { new: true }
    );

    return notification;
  } catch (error) {
    console.error("❌ Erreur marquerCommeLue:", error);
    throw error;
  }
};

/**
 * Marquer toutes les notifications comme lues
 */
const marquerToutesCommeLues = async (userId) => {
  try {
    await Notification.updateMany(
      { destinataire: userId, lu: false },
      { lu: true }
    );

    return true;
  } catch (error) {
    console.error("❌ Erreur marquerToutesCommeLues:", error);
    throw error;
  }
};

/**
 * Compter les notifications non lues
 */
const compterNonLues = async (userId) => {
  try {
    const count = await Notification.countDocuments({
      destinataire: userId,
      lu: false,
    });

    return count;
  } catch (error) {
    console.error("❌ Erreur compterNonLues:", error);
    throw error;
  }
};

module.exports = {
  envoyerNotification,
  notifierNouveauCours,
  notifierNouveauDevoir,
  getNotifications,
  marquerCommeLue,
  marquerToutesCommeLues,
  compterNonLues,
};
