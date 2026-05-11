const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { proteger, autoriser } = require('../middleware/auth.middleware');

// Routes pour enseignants
router.post('/', proteger, autoriser('enseignant', 'admin'), messageController.envoyerMessage);
router.get('/envoyes', proteger, autoriser('enseignant', 'admin'), messageController.getMessagesEnvoyes);

// Routes pour étudiants
router.get('/recus', proteger, autoriser('etudiant'), messageController.getMessagesRecus);
router.get('/non-lus', proteger, autoriser('etudiant'), messageController.getNombreNonLus);
router.patch('/:messageId/lu', proteger, autoriser('etudiant'), messageController.marquerCommeLu);

// Routes communes
router.delete('/:messageId', proteger, messageController.supprimerMessage);

module.exports = router;
