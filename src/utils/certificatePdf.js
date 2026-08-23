import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Certificates are written to disk here and served statically (see app.js)
// at /certificates/<certificateId>.pdf.
export const CERTIFICATES_DIR = path.join(
  __dirname,
  "../../public/certificates"
);

const ensureCertificatesDir = () => {
  if (!fs.existsSync(CERTIFICATES_DIR)) {
    fs.mkdirSync(CERTIFICATES_DIR, { recursive: true });
  }
};

// Generates a landscape "Certificate of Completion" PDF and writes it to
// <CERTIFICATES_DIR>/<certificateId>.pdf. Resolves with the absolute file
// path once the file has finished writing.
export const generateCertificatePdf = ({
  certificateId,
  studentName,
  courseTitle,
  issuedAt,
}) => {
  ensureCertificatesDir();

  const filePath = path.join(CERTIFICATES_DIR, `${certificateId}.pdf`);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 0,
    });

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Background
    doc.rect(0, 0, pageWidth, pageHeight).fill("#ffffff");

    // Outer border
    doc
      .lineWidth(3)
      .strokeColor("#4c1d95")
      .rect(30, 30, pageWidth - 60, pageHeight - 60)
      .stroke();

    // Inner border
    doc
      .lineWidth(1)
      .strokeColor("#a78bfa")
      .rect(45, 45, pageWidth - 90, pageHeight - 90)
      .stroke();

    doc.fillColor("#4c1d95");

    doc
      .font("Helvetica-Bold")
      .fontSize(14)
      .text("FLE SCHOOL SYSTEM", 0, 90, {
        align: "center",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(38)
      .fillColor("#1f2937")
      .text("Certificate of Completion", 0, 130, {
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#4b5563")
      .text("This certifies that", 0, 200, {
        align: "center",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(30)
      .fillColor("#4c1d95")
      .text(studentName, 0, 225, {
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#4b5563")
      .text("has successfully completed the course", 0, 275, {
        align: "center",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(22)
      .fillColor("#1f2937")
      .text(courseTitle, 60, 300, {
        align: "center",
        width: pageWidth - 120,
      });

    const formattedDate = new Date(issuedAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#4b5563")
      .text(`Issued on ${formattedDate}`, 0, pageHeight - 130, {
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#9ca3af")
      .text(`Certificate ID: ${certificateId}`, 0, pageHeight - 80, {
        align: "center",
      });

    doc.end();

    stream.on("finish", () => resolve(filePath));
    stream.on("error", reject);
  });
};
