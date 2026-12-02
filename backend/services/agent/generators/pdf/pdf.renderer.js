import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

// ==========================================
// PDF RENDERER
// ==========================================

export const generatePdf = ({
  title = "BrainMesh Document",
  subtitle = "",
  introduction = "",
  sections = [],
  conclusion = "",
  outputPath,
}) => {
  return new Promise((resolve, reject) => {
    let settled = false;

    const fail = (error) => {
      if (settled) return;

      settled = true;

      console.error("❌ PDF RENDERER ERROR:", error);

      reject(error);
    };

    try {
      console.log("📄 PDF RENDERER STARTED");
      console.log("📌 TITLE:", title);
      console.log("📌 SECTIONS:", sections.length);
      console.log("📌 OUTPUT:", outputPath);

      // ======================================
      // VALIDATE OUTPUT PATH
      // ======================================

      if (!outputPath) {
        throw new Error("PDF output path is missing.");
      }

      // ======================================
      // CREATE OUTPUT DIRECTORY
      // ======================================

      const directory = path.dirname(outputPath);

      if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, {
          recursive: true,
        });
      }

      // ======================================
      // CREATE PDF DOCUMENT
      // ======================================

      const doc = new PDFDocument({
        size: "A4",

        margin: 50,

        info: {
          Title: String(title || "BrainMesh Document"),
          Author: "BrainMesh",
          Subject: "AI Generated Document",
          Creator: "BrainMesh",
        },
      });

      // ======================================
      // CREATE FILE STREAM
      // ======================================

      const stream = fs.createWriteStream(outputPath);

      // ======================================
      // STREAM ERROR
      // ======================================

      stream.on("error", (error) => {
        console.error("❌ PDF STREAM ERROR:", error);
        fail(error);
      });

      // ======================================
      // PDF DOCUMENT ERROR
      // ======================================

      doc.on("error", (error) => {
        console.error("❌ PDF DOCUMENT ERROR:", error);
        fail(error);
      });

      // ======================================
      // PDF COMPLETELY WRITTEN
      // ======================================

      stream.on("finish", () => {
        try {
          if (!fs.existsSync(outputPath)) {
            throw new Error(
              "PDF file was not created."
            );
          }

          const stats = fs.statSync(outputPath);

          console.log(
            "📦 PDF FILE SIZE:",
            stats.size,
            "bytes"
          );

          if (stats.size < 1000) {
            throw new Error(
              `Generated PDF is suspiciously small: ${stats.size} bytes`
            );
          }

          if (!settled) {
            settled = true;

            console.log(
              "✅ PDF STREAM FINISHED"
            );

            resolve(outputPath);
          }
        } catch (error) {
          fail(error);
        }
      });

      // ======================================
      // PIPE PDF → FILE
      // ======================================

      doc.pipe(stream);

      // ======================================
      // TITLE
      // ======================================

      doc
        .font("Helvetica-Bold")
        .fontSize(26)
        .fillColor("black")
        .text(
          String(
            title || "BrainMesh Document"
          ),
          {
            align: "center",
          }
        );

      // ======================================
      // SUBTITLE
      // ======================================

      if (subtitle) {
        doc.moveDown(0.5);

        doc
          .font("Helvetica")
          .fontSize(13)
          .fillColor("black")
          .text(String(subtitle), {
            align: "center",
          });
      }

      // ======================================
      // DATE
      // ======================================

      doc.moveDown();

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("gray")
        .text(
          `Generated on ${new Date().toLocaleString()}`,
          {
            align: "center",
          }
        );

      doc.moveDown(3);

      // ======================================
      // INTRODUCTION
      // ======================================

      if (introduction) {
        doc
          .font("Helvetica-Bold")
          .fontSize(18)
          .fillColor("black")
          .text("Introduction");

        doc.moveDown(0.5);

        doc
          .font("Helvetica")
          .fontSize(11)
          .fillColor("black")
          .text(
            String(introduction),
            {
              lineGap: 5,
              paragraphGap: 8,
              align: "left",
            }
          );
      }

      // ======================================
      // SECTIONS
      // ======================================

      for (const section of sections) {
        if (!section) continue;

        // ====================================
        // SECTION HEADING
        // ====================================

        if (section.heading) {
          doc.moveDown(1);

          doc
            .font("Helvetica-Bold")
            .fontSize(16)
            .fillColor("black")
            .text(
              String(section.heading)
            );

          doc.moveDown(0.4);
        }

        // ====================================
        // PARAGRAPHS
        // ====================================

        if (
          Array.isArray(section.paragraphs)
        ) {
          for (const paragraph of section.paragraphs) {
            if (
              typeof paragraph !== "string" ||
              !paragraph.trim()
            ) {
              continue;
            }

            doc
              .font("Helvetica")
              .fontSize(11)
              .fillColor("black")
              .text(
                paragraph.trim(),
                {
                  lineGap: 5,
                  paragraphGap: 8,
                  align: "left",
                }
              );

            doc.moveDown(0.3);
          }
        }

        // ====================================
        // BULLETS
        // ====================================

        if (
          Array.isArray(section.bullets)
        ) {
          for (const bullet of section.bullets) {
            if (
              typeof bullet !== "string" ||
              !bullet.trim()
            ) {
              continue;
            }

            doc
              .font("Helvetica")
              .fontSize(11)
              .fillColor("black")
              .text(
                `- ${bullet.trim()}`,
                {
                  indent: 15,
                  lineGap: 4,
                  paragraphGap: 4,
                }
              );
          }
        }
      }

      // ======================================
      // CONCLUSION
      // ======================================

      if (conclusion) {
        doc.moveDown(1);

        doc
          .font("Helvetica-Bold")
          .fontSize(18)
          .fillColor("black")
          .text("Conclusion");

        doc.moveDown(0.5);

        doc
          .font("Helvetica")
          .fontSize(11)
          .fillColor("black")
          .text(
            String(conclusion),
            {
              lineGap: 5,
              paragraphGap: 8,
              align: "left",
            }
          );
      }

      // ======================================
      // FOOTER
      // ======================================

      doc.moveDown(2);

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("gray")
        .text(
          "Generated by BrainMesh",
          {
            align: "center",
          }
        );

      // ======================================
      // FINALIZE PDF
      // ======================================

      console.log(
        "📝 FINALIZING PDF..."
      );

      doc.end();

    } catch (error) {
      fail(error);
    }
  });
};