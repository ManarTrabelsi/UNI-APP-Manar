const PDFDocument = require("pdfkit");
const fs = require("fs");

const TEMPLATES = {
  attestation_inscription: { titre: "ATTESTATION D'INSCRIPTION", sousTitre: "Certifie que l'étudiant(e) ci-dessous est régulièrement inscrit(e)" },
  attestation_scolarite: { titre: "ATTESTATION DE SCOLARITÉ", sousTitre: "Certifie que l'étudiant(e) suit actuellement ses études" },
  attestation_presence: { titre: "ATTESTATION DE PRÉSENCE", sousTitre: "Certifie la présence de l'étudiant(e)" },
  releve_notes: { titre: "RELEVÉ DE NOTES", sousTitre: "Relevé des notes et résultats académiques" },
  attestation_reussite: { titre: "ATTESTATION DE RÉUSSITE", sousTitre: "Certifie la réussite de l'étudiant(e)" },
  certificat_diplome: { titre: "CERTIFICAT DE DIPLÔME", sousTitre: "Certifie l'obtention du diplôme" },
  autre: { titre: "ATTESTATION", sousTitre: "Document officiel" }
};

const COULEURS = { 
  primaire: "#1a365d", 
  secondaire: "#2c5282", 
  accent: "#3182ce", 
  texte: "#2d3748", 
  texteClair: "#718096", 
  fond: "#f7fafc", 
  succes: "#38a169", 
  warning: "#d69e2e" 
};

function formatDate(date) {
  if (!date) return new Date().toLocaleDateString("fr-FR");
  return new Date(date).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" });
}

async function genererPDFParType(certificate, filePath, qrCodeDataURL) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margins: { top: 50, bottom: 50, left: 60, right: 60 } });
      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      const template = TEMPLATES[certificate.type] || TEMPLATES.autre;
      const etudiant = certificate.etudiant;
      let yPosition = 110;

      // En-tête
      doc.rect(0, 0, 595.28, 80).fill(COULEURS.primaire);
      doc.rect(60, 15, 50, 50).fill("#e2e8f0");
      doc.fontSize(10).fill("#718096").text("ISSATSO", 65, 35, { width: 40, align: "center" });
      doc.fontSize(22).fill("#ffffff").text("INSTITUT SUPÉRIEUR", 130, 20, { align: "left" });
      doc.fontSize(18).fill("#e2e8f0").text("DE SOUSSE", 130, 45, { align: "left" });

      // Titre
      doc.fontSize(18).fill(COULEURS.primaire).text(template.titre, 60, yPosition, { align: "center", width: 475.28 });
      yPosition += 25;
      doc.fontSize(11).fill(COULEURS.texteClair).text(template.sousTitre, 60, yPosition, { align: "center", width: 475.28 });
      yPosition += 30;
      doc.moveTo(150, yPosition).lineTo(445, yPosition).stroke(COULEURS.accent);
      yPosition += 25;
      doc.fontSize(11).fill(COULEURS.texte).text("Le Directeur de l'Institut Supérieur de Sciences et de Technologie de Sousse certifie que :", 80, yPosition, { align: "center", width: 435.28 });
      yPosition += 35;

      // Carte étudiant
      const cardX = 100, cardWidth = 395.28, cardHeight = 90;
      doc.rect(cardX, yPosition, cardWidth, cardHeight).fill("#ffffff").stroke(COULEURS.accent).lineWidth(1);
      const padding = 15, col1X = cardX + padding, col2X = cardX + cardWidth / 2 + padding;
      doc.fontSize(10).fill(COULEURS.texteClair).text("Nom et Prénom:", col1X, yPosition + padding);
      doc.fontSize(12).fill(COULEURS.primaire).text(`${etudiant.nom} ${etudiant.prenom}`, col1X, yPosition + padding + 15);
      doc.fontSize(10).fill(COULEURS.texteClair).text("Matricule:", col2X, yPosition + padding);
      doc.fontSize(12).fill(COULEURS.primaire).text(etudiant.cin || "N/A", col2X, yPosition + padding + 15);
      doc.fontSize(10).fill(COULEURS.texteClair).text("Filière:", col1X, yPosition + padding + 45);
      doc.fontSize(11).fill(COULEURS.texte).text(certificate.filiere || "Non spécifiée", col1X, yPosition + padding + 60);
      doc.fontSize(10).fill(COULEURS.texteClair).text("Niveau:", col2X, yPosition + padding + 45);
      doc.fontSize(11).fill(COULEURS.texte).text(certificate.niveau || "Non spécifié", col2X, yPosition + padding + 60);
      yPosition += cardHeight + 25;

      // Contenu spécifique
      switch (certificate.type) {
        case "attestation_inscription":
          doc.fontSize(11).fill(COULEURS.texte).text(`est régulièrement inscrit(e) pour l'année universitaire ${certificate.anneeUniversitaire || "2024-2025"}`, 80, yPosition, { align: "center", width: 435.28 });
          break;
        case "attestation_scolarite":
          doc.fontSize(11).fill(COULEURS.texte).text(`suit actuellement ses études en ${certificate.filiere || "filière non spécifiée"}`, 80, yPosition, { align: "center", width: 435.28 });
          break;
        case "attestation_presence":
          doc.fontSize(11).fill(COULEURS.texte).text(`a été présent(e) pour les activités académiques de l'année ${certificate.anneeUniversitaire || "2024-2025"}`, 80, yPosition, { align: "center", width: 435.28 });
          break;
        case "releve_notes":
          yPosition = await generateTableauNotes(doc, certificate, yPosition);
          break;
        case "attestation_reussite":
          doc.fontSize(11).fill(COULEURS.texte).text(`a réussi avec succès ses études en ${certificate.filiere || "filière non spécifiée"}`, 80, yPosition, { align: "center", width: 435.28 });
          yPosition += 20;
          doc.fontSize(14).fill(COULEURS.succes).text("FÉLICITATIONS !", 60, yPosition, { align: "center", width: 475.28 });
          break;
        case "certificat_diplome":
          doc.fontSize(11).fill(COULEURS.texte).text(`a obtenu le diplôme de ${certificate.filiere || "filière non spécifiée"}`, 80, yPosition, { align: "center", width: 435.28 });
          yPosition += 20;
          doc.rect(150, yPosition, 295.28, 40).fill("#f0fff4").stroke(COULEURS.succes);
          doc.fontSize(12).fill(COULEURS.succes).text("DIPLÔME DÉLIVRÉ", 160, yPosition + 12);
          break;
        default:
          doc.fontSize(11).fill(COULEURS.texte).text(`pour la raison suivante : ${certificate.raison || "Non spécifiée"}`, 80, yPosition, { align: "center", width: 435.28 });
      }

      yPosition += 60;

      // Signature
      doc.moveTo(350, yPosition).lineTo(535, yPosition).stroke(COULEURS.texte);
      doc.fontSize(10).fill(COULEURS.texte).text("Le Directeur", 350, yPosition + 5, { width: 185, align: "center" });
      doc.circle(380, yPosition + 50, 25).fill("none").stroke("#c53030").lineWidth(2);
      doc.fontSize(7).fill("#c53030").text("ISSATSO", 355, yPosition + 42, { width: 50, align: "center" });
      doc.fontSize(6).fill("#c53030").text("OFFICIEL", 355, yPosition + 52, { width: 50, align: "center" });

      // QR Code
      if (qrCodeDataURL) {
        doc.image(qrCodeDataURL, 80, yPosition + 10, { width: 60, height: 60 });
        doc.fontSize(7).fill(COULEURS.texteClair).text("Scanner pour vérifier", 80, yPosition + 75, { width: 60, align: "center" });
      }

      // Pied de page
      const pageHeight = doc.page.height;
      doc.moveTo(60, pageHeight - 45).lineTo(535, pageHeight - 45).stroke(COULEURS.texteClair);
      doc.fontSize(8).fill(COULEURS.texteClair)
         .text("Institut Supérieur de Sciences et de Technologie de Sousse", 60, pageHeight - 35, { align: "center", width: 475.28 })
         .text(`Date d'émission: ${formatDate(certificate.dateGeneration || new Date())} | Document officiel N° ${certificate.numeroSerie}`, 60, pageHeight - 22, { align: "center", width: 475.28 });

      doc.end();
      writeStream.on("finish", () => { console.log(`PDF généré: ${filePath}`); resolve(); });
      writeStream.on("error", (error) => { console.error("Erreur écriture PDF:", error); reject(error); });
    } catch (error) {
      console.error("Erreur génération PDF:", error);
      reject(error);
    }
  });
}

async function generateTableauNotes(doc, certificate, startY) {
  const tableTop = startY, cellPadding = 8, colWidths = [200, 80, 80, 80], tableX = 100, totalWidth = colWidths.reduce((a, b) => a + b, 0);
  doc.rect(tableX, tableTop, totalWidth, 25).fill(COULEURS.primaire);
  doc.fontSize(10).fill("#ffffff");
  doc.text("Matière", tableX + cellPadding, tableTop + 8, { width: colWidths[0] - cellPadding * 2 });
  doc.text("Coeff.", tableX + colWidths[0] + cellPadding, tableTop + 8, { width: colWidths[1] - cellPadding * 2 });
  doc.text("Note", tableX + colWidths[0] + colWidths[1] + cellPadding, tableTop + 8, { width: colWidths[2] - cellPadding * 2 });
  doc.text("Moyenne", tableX + colWidths[0] + colWidths[1] + colWidths[2] + cellPadding, tableTop + 8, { width: colWidths[3] - cellPadding * 2 });

  const matieres = [
    { nom: "Programmation Web", coeff: 2, note: 16, moyenne: 14.5 },
    { nom: "Base de Données", coeff: 3, note: 15, moyenne: 13.2 },
    { nom: "Algorithmique", coeff: 2, note: 17, moyenne: 15.8 },
    { nom: "Systèmes d'Exploitation", coeff: 2, note: 14, moyenne: 12.5 },
    { nom: "Réseaux", coeff: 2, note: 13, moyenne: 11.8 }
  ];

  let rowY = tableTop + 25, alternate = false;
  matieres.forEach((matiere) => {
    const bgColor = alternate ? "#f7fafc" : "#ffffff";
    doc.rect(tableX, rowY, totalWidth, 25).fill(bgColor);
    doc.fontSize(9).fill(COULEURS.texte);
    doc.text(matiere.nom, tableX + cellPadding, rowY + 8, { width: colWidths[0] - cellPadding * 2 });
    doc.text(matiere.coeff.toString(), tableX + colWidths[0] + cellPadding, rowY + 8, { width: colWidths[1] - cellPadding * 2 });
    doc.text(matiere.note.toString(), tableX + colWidths[0] + colWidths[1] + cellPadding, rowY + 8, { width: colWidths[2] - cellPadding * 2 });
    doc.text(matiere.moyenne.toString(), tableX + colWidths[0] + colWidths[1] + colWidths[2] + cellPadding, rowY + 8, { width: colWidths[3] - cellPadding * 2 });
    rowY += 25;
    alternate = !alternate;
  });

  doc.rect(tableX, tableTop, totalWidth, rowY - tableTop).fill("none").stroke(COULEURS.accent).lineWidth(1);
  return rowY + 20;
}

module.exports = { genererPDFParType, TEMPLATES };
