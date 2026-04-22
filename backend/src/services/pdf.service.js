const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

/**
 * Génère un relevé de notes officiel ISSAT SO
 * @param {Object} releveData - Données du relevé
 * @returns {Promise<string>} - Chemin du fichier PDF généré
 */
async function genererReleveNotes(releveData) {
  return new Promise((resolve, reject) => {
    try {
      const { etudiant, filiere, niveau, groupe, anneeUniversitaire, parSemestre, resultatAnnuel } = releveData;
      
      // Créer le dossier s'il n'existe pas
      const dir = path.join(__dirname, "../../uploads/releves");
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      
      const fileName = `releve_${etudiant.id}_${anneeUniversitaire}.pdf`;
      const filePath = path.join(dir, fileName);
      
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);
      
      // ========== EN-TÊTE ISSAT SO ==========
      doc.fontSize(20).font("Helvetica-Bold").fillColor("#1a5276");
      doc.text("INSTITUT SUPÉRIEUR DES SCIENCES APPLIQUÉES", { align: "center" });
      doc.fontSize(16).text("ET DE TECHNOLOGIE DE SOUSSE", { align: "center" });
      doc.fontSize(12).font("Helvetica").fillColor("black");
      doc.text("Université de Sousse - Ministère de l'Enseignement Supérieur", { align: "center" });
      
      doc.moveDown();
      doc.strokeColor("#1a5276").lineWidth(2).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();
      
      // ========== TITRE ==========
      doc.fontSize(18).font("Helvetica-Bold").fillColor("#1a5276");
      doc.text("RELEVÉ DE NOTES", { align: "center" });
      doc.moveDown();
      
      // ========== INFORMATIONS ÉTUDIANT ==========
      doc.fontSize(11).font("Helvetica-Bold").fillColor("black");
      doc.text("IDENTITÉ DE L'ÉTUDIANT", { underline: true });
      doc.fontSize(10).font("Helvetica");
      
      const studentInfo = [
        `Nom et prénom : ${etudiant.nom} ${etudiant.prenom}`,
        `Filière : ${filiere || "Informatique"}`,
        `Niveau : ${niveau || ""}`,
        `Groupe : ${groupe || ""}`,
        `Année universitaire : ${anneeUniversitaire || "2024-2025"}`
      ];
      
      studentInfo.forEach(info => {
        doc.text(info);
      });
      
      doc.moveDown();
      
      // ========== TABLEAU DES RÉSULTATS ==========
      const tableTop = doc.y;
      let currentY = tableTop;
      
      // En-têtes du tableau
      const colPositions = { semestre: 50, ue: 120, credits: 280, moyenne: 380, mention: 450 };
      
      doc.fontSize(10).font("Helvetica-Bold").fillColor("white");
      doc.rect(45, currentY - 5, 510, 25).fill("#1a5276");
      doc.fillColor("white");
      doc.text("Semestre", colPositions.semestre, currentY);
      doc.text("UE / ECUE", colPositions.ue, currentY);
      doc.text("Crédits", colPositions.credits, currentY);
      doc.text("Moyenne", colPositions.moyenne, currentY);
      doc.text("Mention", colPositions.mention, currentY);
      
      currentY += 25;
      doc.fillColor("black");
      
      // Parcourir les semestres
      let alternance = false;
      for (const [semestre, data] of Object.entries(parSemestre)) {
        // Ligne du semestre
        doc.font("Helvetica-Bold");
        doc.rect(45, currentY - 3, 510, 20).fill(alternance ? "#f0f0f0" : "white");
        doc.fillColor("black");
        doc.text(semestre, colPositions.semestre, currentY);
        doc.text(`Moyenne semestre : ${data.moyenneSemestre || "-"}`, colPositions.ue, currentY);
        doc.text(data.moyenneSemestre >= 10 ? "Validé" : "Non validé", colPositions.mention, currentY);
        
        currentY += 20;
        
        // UE du semestre
        doc.font("Helvetica");
        for (const ue of data.ues) {
          doc.rect(45, currentY - 3, 510, 18).fill(alternance ? "#f0f0f0" : "white");
          doc.text("", colPositions.semestre, currentY);
          doc.text(ue.ue?.codeUE || "", colPositions.ue, currentY);
          doc.text(ue.ue?.credits?.toString() || "-", colPositions.credits, currentY);
          doc.text(ue.moyenne?.toString() || "-", colPositions.moyenne, currentY);
          doc.text(ue.moyenne >= 10 ? "Validé" : "", colPositions.mention, currentY);
          currentY += 18;
          
          // ECUE de l'UE
          doc.font("Helvetica-Oblique");
          for (const ecue of ue.ecues || []) {
            if (currentY > 700) {
              doc.addPage();
              currentY = 50;
            }
            doc.rect(55, currentY - 3, 500, 16).fill(alternance ? "#f0f0f0" : "white");
            doc.text(`  - ${ecue.ecue?.codeECUE || ""}`, colPositions.ue, currentY);
            doc.text(ecue.moyenne?.toString() || "-", colPositions.moyenne, currentY);
            currentY += 16;
          }
          doc.font("Helvetica");
        }
        
        alternance = !alternance;
        currentY += 5;
      }
      
      // ========== RÉSULTAT ANNUEL ==========
      currentY += 10;
      doc.fontSize(11).font("Helvetica-Bold");
      doc.text(`RÉSULTAT ANNUEL : ${resultatAnnuel?.moyenne || "-"}/20`, 50, currentY);
      doc.text(`MENTION : ${resultatAnnuel?.mention || "Non obtenue"}`, 300, currentY);
      
      currentY += 20;
      doc.fontSize(10).font("Helvetica");
      doc.text(`Date d'édition : ${new Date().toLocaleDateString("fr-FR")}`, 50, currentY);
      
      // ========== SIGNATURES ==========
      doc.moveDown(2);
      doc.fontSize(9).font("Helvetica-Oblique");
      doc.text("Le chef de département", 100, doc.y);
      doc.text("Le directeur de l'établissement", 400, doc.y);
      
      doc.moveDown(0.5);
      doc.text("(Signature et cachet)", 110, doc.y);
      doc.text("(Signature et cachet)", 420, doc.y);
      
      // ========== PIED DE PAGE ==========
      const pageCount = doc.bufferedPageRange().count;
      for (let i = 0; i < pageCount; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).fillColor("gray");
        doc.text(
          `ISSAT SO - ${new Date().getFullYear()} - Page ${i + 1}/${pageCount}`,
          50,
          doc.page.height - 30,
          { align: "center" }
        );
      }
      
      doc.end();
      
      stream.on("finish", () => resolve(filePath));
      stream.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Génère une attestation d'inscription
 * @param {Object} data - Données de l'étudiant et inscription
 * @returns {Promise<string>} - Chemin du fichier PDF
 */
async function genererAttestationInscription(data) {
  return new Promise((resolve, reject) => {
    try {
      const { etudiant, filiere, niveau, groupe, anneeUniversitaire } = data;
      
      const dir = path.join(__dirname, "../../uploads/attestations");
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      
      const fileName = `attestation_inscription_${etudiant.id}_${anneeUniversitaire}.pdf`;
      const filePath = path.join(dir, fileName);
      
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);
      
      // En-tête
      doc.fontSize(20).font("Helvetica-Bold").fillColor("#1a5276");
      doc.text("INSTITUT SUPÉRIEUR DES SCIENCES APPLIQUÉES", { align: "center" });
      doc.fontSize(16).text("ET DE TECHNOLOGIE DE SOUSSE", { align: "center" });
      doc.moveDown();
      doc.strokeColor("#1a5276").lineWidth(2).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(2);
      
      // Titre
      doc.fontSize(18).font("Helvetica-Bold").fillColor("#1a5276");
      doc.text("ATTESTATION D'INSCRIPTION", { align: "center" });
      doc.moveDown(2);
      
      // Corps
      doc.fontSize(12).font("Helvetica").fillColor("black");
      doc.text("Je soussigné, Directeur de l'Institut Supérieur des Sciences Appliquées", { align: "center" });
      doc.text("et de Technologie de Sousse, certifie que :", { align: "center" });
      doc.moveDown();
      
      doc.font("Helvetica-Bold");
      doc.text(`M. / Mme / Mlle ${etudiant.nom} ${etudiant.prenom}`, { align: "center" });
      doc.font("Helvetica");
      doc.text(`est régulièrement inscrit(e) à l'ISSAT SO pour l'année universitaire ${anneeUniversitaire}.`, { align: "center" });
      doc.moveDown();
      doc.text(`Filière : ${filiere}`, { align: "center" });
      doc.text(`Niveau : ${niveau}`, { align: "center" });
      doc.text(`Groupe : ${groupe}`, { align: "center" });
      doc.moveDown(2);
      
      doc.text("La présente attestation est délivrée à l'intéressé(e) pour servir et valoir ce que de droit.", { align: "center" });
      doc.moveDown(3);
      
      // Signatures
      doc.fontSize(10).font("Helvetica-Oblique");
      doc.text("Fait à Sousse, le " + new Date().toLocaleDateString("fr-FR"), { align: "center" });
      doc.moveDown();
      doc.text("Le Directeur de l'ISSAT SO", { align: "center" });
      doc.text("(Signature et cachet)", { align: "center" });
      
      doc.end();
      
      stream.on("finish", () => resolve(filePath));
      stream.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  genererReleveNotes,
  genererAttestationInscription
};