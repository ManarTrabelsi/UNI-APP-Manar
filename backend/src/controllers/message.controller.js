const Message = require('../models/Message');
const User = require('../models/User');
const Groupe = require('../models/Groupe');

// Envoyer un message
exports.envoyerMessage = async (req, res) => {
  try {
    const { typeDestinataire, groupe, destinataires, sujet, contenu, priorite } = req.body;
    const expediteur = req.user._id;

    let listeDestinataires = [];

    // Déterminer les destinataires selon le type
    if (typeDestinataire === 'groupe' && groupe) {
      const groupeDoc = await Groupe.findById(groupe).populate('etudiants');
      if (!groupeDoc) {
        return res.status(404).json({ message: 'Groupe non trouvé' });
      }
      listeDestinataires = groupeDoc.etudiants.map(e => e._id);
    } else if (typeDestinataire === 'tous') {
      const etudiants = await User.find({ role: 'etudiant' });
      listeDestinataires = etudiants.map(e => e._id);
    } else if (typeDestinataire === 'individuel') {
      listeDestinataires = destinataires;
    }

    const message = new Message({
      expediteur,
      destinataires: listeDestinataires,
      typeDestinataire,
      groupe: typeDestinataire === 'groupe' ? groupe : undefined,
      sujet,
      contenu,
      priorite: priorite || 'normale'
    });

    await message.save();
    await message.populate('expediteur', 'nom prenom email');

    // Émettre l'événement Socket.IO pour notification en temps réel
    if (req.app.get('io')) {
      listeDestinataires.forEach(destId => {
        req.app.get('io').to(destId.toString()).emit('nouveau-message', {
          message: {
            _id: message._id,
            expediteur: message.expediteur,
            sujet: message.sujet,
            contenu: message.contenu,
            priorite: message.priorite,
            createdAt: message.createdAt
          }
        });
      });
    }

    res.status(201).json({
      success: true,
      message: 'Message envoyé avec succès',
      data: message
    });
  } catch (error) {
    console.error('Erreur envoi message:', error);
    res.status(500).json({ message: 'Erreur lors de l\'envoi du message', error: error.message });
  }
};

// Récupérer les messages reçus (pour étudiant)
exports.getMessagesRecus = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 20 } = req.query;

    const messages = await Message.find({
      destinataires: userId
    })
      .populate('expediteur', 'nom prenom email')
      .populate('groupe', 'nom')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments({ destinataires: userId });

    res.json({
      success: true,
      data: messages,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération messages:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des messages' });
  }
};

// Récupérer les messages envoyés (pour enseignant)
exports.getMessagesEnvoyes = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 20 } = req.query;

    const messages = await Message.find({
      expediteur: userId
    })
      .populate('groupe', 'nom')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments({ expediteur: userId });

    res.json({
      success: true,
      data: messages,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération messages envoyés:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des messages' });
  }
};

// Marquer un message comme lu
exports.marquerCommeLu = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message non trouvé' });
    }

    // Vérifier si déjà lu
    const dejaLu = message.lu.some(l => l.etudiant.toString() === userId.toString());
    if (!dejaLu) {
      message.lu.push({ etudiant: userId });
      await message.save();
    }

    res.json({
      success: true,
      message: 'Message marqué comme lu'
    });
  } catch (error) {
    console.error('Erreur marquage lu:', error);
    res.status(500).json({ message: 'Erreur lors du marquage du message' });
  }
};

// Obtenir le nombre de messages non lus
exports.getNombreNonLus = async (req, res) => {
  try {
    const userId = req.user._id;

    const messages = await Message.find({
      destinataires: userId
    });

    const nonLus = messages.filter(msg => 
      !msg.lu.some(l => l.etudiant.toString() === userId.toString())
    ).length;

    res.json({
      success: true,
      data: { nonLus }
    });
  } catch (error) {
    console.error('Erreur comptage non lus:', error);
    res.status(500).json({ message: 'Erreur lors du comptage' });
  }
};

// Supprimer un message
exports.supprimerMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findOne({
      _id: messageId,
      expediteur: userId
    });

    if (!message) {
      return res.status(404).json({ message: 'Message non trouvé ou non autorisé' });
    }

    await message.deleteOne();

    res.json({
      success: true,
      message: 'Message supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur suppression message:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression' });
  }
};
