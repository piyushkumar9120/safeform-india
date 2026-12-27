export interface ExamPreset {
  slug: string;
  name: string;
  shortTitle: string;
  photoWidth: number;
  photoHeight: number;
  minKB: number;
  maxKB: number;
  sigWidth: number;
  sigHeight: number;
  sigMinKB: number;
  sigMaxKB: number;
  notes: string;
  faqs: { q: string; a: string }[];
}

export const EXAM_PRESETS: Record<string, ExamPreset> = {
  "ssc-cgl": {
    slug: "ssc-cgl",
    name: "SSC CGL / CHSL / MTS",
    shortTitle: "SSC Photo & Signature Resizer (20KB–50KB)",
    photoWidth: 413,
    photoHeight: 531,
    minKB: 20,
    maxKB: 50,
    sigWidth: 472,
    sigHeight: 236,
    sigMinKB: 10,
    sigMaxKB: 20,
    notes: "White/light background recommended. Name & Date of Photo strip optional unless notified.",
    faqs: [
      {
        q: "What is the required photo size in KB for SSC forms?",
        a: "SSC applications generally require a JPEG passport photo between 20 KB and 50 KB (3.5 cm x 4.5 cm) and a signature between 10 KB and 20 KB.",
      },
      {
        q: "Is my photo uploaded to any server?",
        a: "No. SafeForm India resizes and compresses images locally inside your browser using HTML5 Canvas.",
      },
    ],
  },
  neet: {
    slug: "neet",
    name: "NEET UG (NTA)",
    shortTitle: "NEET Passport Photo & Signature Resizer (10KB–200KB)",
    photoWidth: 413,
    photoHeight: 531,
    minKB: 10,
    maxKB: 200,
    sigWidth: 400,
    sigHeight: 150,
    sigMinKB: 4,
    sigMaxKB: 30,
    notes: "80% face coverage with white background; Name & Date strip below photo is commonly used in NTA forms.",
    faqs: [
      {
        q: "What are the NEET UG passport photo and signature limits?",
        a: "NTA NEET passport photos are typically 10 KB–200 KB and signatures are 4 KB–30 KB in JPG format.",
      },
    ],
  },
  upsc: {
    slug: "upsc",
    name: "UPSC CSE / NDA / CDS",
    shortTitle: "UPSC Photo & Signature Resizer (20KB–300KB)",
    photoWidth: 550,
    photoHeight: 550,
    minKB: 20,
    maxKB: 300,
    sigWidth: 550,
    sigHeight: 200,
    sigMinKB: 20,
    sigMaxKB: 300,
    notes: "Square/portrait aspect ratio (350px to 1000px). Recent UPSC guidelines also ask for Name & Date on photo.",
    faqs: [
      {
        q: "What are the UPSC OTR/CSE photo pixel and KB requirements?",
        a: "UPSC requires photos between 350x350 and 1000x1000 pixels, sized between 20 KB and 300 KB in JPG format.",
      },
    ],
  },
  "aktu-form": {
    slug: "aktu-form",
    name: "AKTU / State Counseling Form",
    shortTitle: "AKTU Photo + Signature Resizer & Joiner",
    photoWidth: 300,
    photoHeight: 360,
    minKB: 15,
    maxKB: 100,
    sigWidth: 300,
    sigHeight: 120,
    sigMinKB: 10,
    sigMaxKB: 50,
    notes: "Use the Joiner tab if your portal requires Photo + Signature in a single composite JPEG.",
    faqs: [
      {
        q: "How do I combine my photo and signature into one file for AKTU?",
        a: "Select the 'Photo + Name/Date + Signature Joiner' tab above, upload both images, set your target KB range, and download the single composite JPEG.",
      },
    ],
  },
  "pan-card": {
    slug: "pan-card",
    name: "PAN Card (NSDL / UTIITSL)",
    shortTitle: "PAN Card Photo & Signature Resizer (213×213px, <50KB)",
    photoWidth: 213,
    photoHeight: 213,
    minKB: 10,
    maxKB: 50,
    sigWidth: 400,
    sigHeight: 200,
    sigMinKB: 10,
    sigMaxKB: 60,
    notes: "NSDL PAN requires 213×213 px (3.5×2.5cm equivalent at 200 DPI) under 50 KB.",
    faqs: [
      {
        q: "What is the exact pixel size for an NSDL PAN Card photo?",
        a: "NSDL PAN applications require a 213 x 213 pixel JPEG photo (under 50 KB) and a signature under 60 KB.",
      },
    ],
  },
  passport: {
    slug: "passport",
    name: "Passport / Visa Standard",
    shortTitle: "Indian Passport Photo Resizer (413×531px)",
    photoWidth: 413,
    photoHeight: 531,
    minKB: 20,
    maxKB: 100,
    sigWidth: 400,
    sigHeight: 150,
    sigMinKB: 10,
    sigMaxKB: 50,
    notes: "Plain white background, neutral expression, 3.5cm × 4.5cm aspect ratio.",
    faqs: [
      {
        q: "What is the standard Indian passport photo size in pixels?",
        a: "At 300 DPI, the standard 3.5 cm x 4.5 cm passport photo corresponds to 413 x 531 pixels.",
      },
    ],
  },
};

export const PRESET_LIST = Object.values(EXAM_PRESETS);