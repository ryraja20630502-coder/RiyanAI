import path from "path";
import { fileURLToPath } from "url";
import { generatePdf } from "./pdf.renderer.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const outputPath = path.join(
  __dirname,
  "../../uploads/test-document.pdf"
);


await generatePdf({

  title: "Artificial Intelligence",

  subtitle: "Introduction and Applications",

  introduction:
    "Artificial Intelligence is a field of computer science focused on creating systems that can perform tasks that normally require human intelligence.",

  sections: [

    {
      heading: "What is Artificial Intelligence?",

      paragraphs: [
        "Artificial Intelligence enables machines to learn from data and perform intelligent tasks."
      ],

      bullets: [
        "Machine Learning",
        "Natural Language Processing",
        "Computer Vision",
        "Robotics",
      ],
    },


    {
      heading: "Applications",

      paragraphs: [
        "AI is being used across multiple industries to automate processes and support decision making."
      ],

      bullets: [
        "Healthcare",
        "Finance",
        "Education",
        "Transportation",
      ],
    },

  ],

  conclusion:
    "Artificial Intelligence is transforming the way organizations and individuals interact with technology.",

  outputPath,

});


console.log("✅ TEST PDF CREATED");
console.log(outputPath);