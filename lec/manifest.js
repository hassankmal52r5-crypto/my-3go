/* my-3go lecture manifest - the only list the app reads. One line per lecture.
   Fetched fresh on every open (network first, cache busted by the service worker), so a new
   lecture shows up on the next open without a reload or a cache clear. */
window.__LEC_MANIFEST={
 "build": "2026-12-22T1622",
 "note": "Add a lecture: drop lec/<course>-<nn>.js and add its line to lectures[]. Nothing else to bump.",
 "subjects": [
  {
   "key": "ct",
   "name": "Basic CT Radiography",
   "short": "CT",
   "titles": [
    "Introduction, Core Principles, and Historical Evolution of CT",
    "Digital Image Processing, Reconstruction Algorithms, and System Physics",
    "CT Instrumentation and System Components",
    "Helical / Spiral CT and Multislice CT (MSCT)",
    "CT Image Quality"
   ]
  },
  {
   "key": "bio",
   "name": "Radiobiology",
   "short": "Radio",
   "titles": [
    "Radiobiology basics, the human body and the cell",
    "Types of ionizing radiation, cellular and molecular effects",
    "Factors modifying radiation effects and tissue radiosensitivity",
    "Acute radiation syndrome, early lethal effects and the prodromal syndrome",
    "Haematopoietic, pulmonary and cutaneous syndromes, and late effects"
   ]
  },
  {
   "key": "np",
   "name": "Nuclear Medicine Physics",
   "short": "NM",
   "titles": [
    "Introduction to Nuclear Physics",
    "Types of radioactive decay",
    "Calculation of radiation dose",
    "Mathematics of decay law",
    "Production of radioisotopes",
    "Production of radioisotopes (cyclotron)",
    "Nuclear medicine general concepts",
    "Nuclear medicine imaging systems",
    "SPECT",
    "PET",
    "Radiation physics and dosimetry (safety)",
    "Radiation protection in nuclear medicine"
   ]
  },
  {
   "key": "photo",
   "name": "Radiographic Photography",
   "short": "Photo",
   "titles": [
    "Introduction and historical background",
    "X-ray films",
    "Intensifying screens",
    "Cassettes",
    "Processing chemistry 1",
    "Processing chemistry 2",
    "Processing chemistry 3",
    "Automatic processors 1",
    "Automatic processors 2",
    "Darkroom",
    "Image artifacts 1",
    "Image artifacts 2"
   ]
  },
  {
   "key": "tech",
   "name": "Radiographic Technique II",
   "short": "Tech",
   "titles": [
    "Introduction and course contents",
    "X-ray equipment features",
    "Intraoral radiographs",
    "Paralleling technique",
    "Abdomen technique",
    "Abdomen projections and pathology",
    "Introduction to image review",
    "Approach to diagnostic imaging",
    "Image artifacts",
    "Chest anatomy",
    "Chest anatomy and technique",
    "Chest general review",
    "Skull anatomy",
    "Skull positioning 1",
    "Paranasal sinuses and temporal bones",
    "Skull positioning 2",
    "Vertebral column anatomy",
    "Vertebral column techniques 1",
    "Vertebral column techniques 2"
   ]
  },
  {
   "key": "mri",
   "name": "MRI Physics",
   "short": "MRI",
   "titles": [
    "Introduction to MRI physics",
    "Pulse sequences mechanisms"
   ]
  }
 ],
 "lectures": [
  {
   "id": "ct1",
   "subj": "ct",
   "num": 1,
   "file": "lec/ct-01.js",
   "title": "CT introduction, principles and history",
   "slides": 44,
   "secs": 20,
   "quiz": 11,
   "recall": 6,
   "bytes": 60885,
   "h": "7cf68c",
   "packs": [
    "figs_lec_ct1.js"
   ],
   "rejected": [
    "ct1n_02.webp",
    "ct1n_03.webp",
    "ct1n_04.webp",
    "ct1n_05.webp",
    "ct1n_06.webp",
    "ct1n_07.webp"
   ],
   "scripts": [
    "figs_gen9.js",
    "figs_gen4.js"
   ]
  },
  {
   "id": "ct2",
   "subj": "ct",
   "num": 2,
   "file": "lec/ct-02.js",
   "title": "Digital image processing, reconstruction and system physics",
   "slides": 47,
   "secs": 23,
   "quiz": 12,
   "recall": 6,
   "bytes": 64584,
   "h": "786565",
   "packs": [
    "figs_lec_ct2.js"
   ],
   "rejected": [
    "ct2n_01.webp",
    "ct2n_02.webp",
    "ct2n_03.webp",
    "ct2n_04.webp",
    "ct2n_06.webp"
   ],
   "scripts": [
    "figs_gen9.js",
    "figs_gen5.js",
    "figs_gen6.js"
   ]
  },
  {
   "id": "ct3",
   "subj": "ct",
   "num": 3,
   "file": "lec/ct-03.js",
   "title": "CT instrumentation and system components",
   "slides": 41,
   "secs": 23,
   "quiz": 10,
   "recall": 6,
   "bytes": 64521,
   "h": "110145",
   "packs": [
    "figs_lec_ct3.js"
   ],
   "rejected": [
    "ct3n_02.webp",
    "ct3n_03.webp",
    "ct3n_04.webp",
    "ct3n_05.webp",
    "ct3n_06.webp",
    "ct3n_07.webp",
    "ct3n_08.webp"
   ],
   "scripts": [
    "figs_gen9.js",
    "figs_gen7.js",
    "figs_gen8.js"
   ]
  },
  {
   "id": "ct4",
   "subj": "ct",
   "num": 4,
   "file": "lec/ct-04.js",
   "title": "Helical / spiral CT and multislice CT (MSCT)",
   "slides": 36,
   "secs": 10,
   "quiz": 9,
   "recall": 4,
   "bytes": 183146,
   "h": "8f8c1b"
  },
  {
   "id": "ct5",
   "subj": "ct",
   "num": 5,
   "file": "lec/ct-05.js",
   "title": "CT Image Quality",
   "slides": 34,
   "secs": 10,
   "quiz": 13,
   "recall": 4,
   "bytes": 145406,
   "h": "170e0b",
   "packs": [
    "figs_lec_ct5.js"
   ]
  },
  {
   "id": "bio1",
   "subj": "bio",
   "num": 1,
   "file": "lec/bio-01.js",
   "title": "Radiobiology basics, the human body and the cell",
   "slides": 30,
   "secs": 16,
   "quiz": 15,
   "recall": 6,
   "bytes": 60585,
   "h": "abba37",
   "rejected": [
    "bio1g_cycle.webp",
    "bio1g_mitosis.webp",
    "bio1n_01.webp",
    "bio1n_02.webp",
    "bio1n_03.webp",
    "bio1n_04.webp",
    "bio1n_05.webp",
    "bio1n_06.webp"
   ],
   "scripts": [
    "figs_gen1.js",
    "figs_gen2.js",
    "figs_gen3.js",
    "figs_bio1_dna.js"
   ]
  },
  {
   "id": "bio2",
   "subj": "bio",
   "num": 2,
   "file": "lec/bio-02.js",
   "title": "Types of ionizing radiation, cellular and molecular effects",
   "slides": 32,
   "secs": 7,
   "quiz": 16,
   "recall": 6,
   "bytes": 59306,
   "h": "eb2f1c",
   "rejected": [
    "bio2n_01.webp",
    "bio2n_02.webp",
    "bio2n_03.webp",
    "bio2n_04.webp",
    "bio2n_05.webp",
    "bio2n_06.webp"
   ],
   "scripts": [
    "figs_gen10.js"
   ]
  },
  {
   "id": "bio3",
   "subj": "bio",
   "num": 3,
   "file": "lec/bio-03.js",
   "title": "Factors modifying radiation effects and tissue radiosensitivity",
   "slides": 29,
   "secs": 8,
   "quiz": 15,
   "recall": 6,
   "bytes": 92976,
   "h": "7e8558",
   "packs": [
    "figs_lec_shared.js",
    "figs_lec_bio3.js"
   ],
   "rejected": [
    "bio3n_04.webp",
    "bio3n_05.webp",
    "bio3n_07.webp",
    "bio3n_08.webp"
   ],
   "scripts": [
    "figs_gen11.js"
   ]
  },
  {
   "id": "bio4",
   "subj": "bio",
   "num": 4,
   "file": "lec/bio-04.js",
   "title": "Acute radiation syndrome, early lethal effects and the prodromal syndrome",
   "slides": 29,
   "secs": 15,
   "quiz": 15,
   "recall": 6,
   "bytes": 71093,
   "h": "8740de",
   "packs": [
    "figs_lec_bio4.js"
   ]
  },
  {
   "id": "bio5",
   "subj": "bio",
   "num": 5,
   "file": "lec/bio-05.js",
   "title": "Haematopoietic, pulmonary and cutaneous syndromes, and late effects",
   "slides": 28,
   "secs": 12,
   "quiz": 14,
   "recall": 4,
   "bytes": 79347,
   "h": "979e65",
   "packs": [
    "figs_lec_bio5.js"
   ]
  },
  {
   "id": "np1",
   "subj": "np",
   "num": 1,
   "file": "lec/np-01.js",
   "title": "Introduction to Nuclear Physics",
   "slides": 22,
   "secs": 12,
   "quiz": 8,
   "recall": 11,
   "bytes": 149738,
   "h": "a37f0e",
   "packs": [
    "figs_lec_shared.js",
    "figs_lec_np1.js"
   ],
   "rejected": [
    "np1g_decay.webp"
   ]
  },
  {
   "id": "np2",
   "subj": "np",
   "num": 2,
   "file": "lec/np-02.js",
   "title": "Types of radioactive decay",
   "slides": 34,
   "secs": 15,
   "quiz": 9,
   "recall": 10,
   "bytes": 123483,
   "h": "e85739",
   "packs": [
    "figs_lec_np2.js"
   ]
  },
  {
   "id": "np3",
   "subj": "np",
   "num": 3,
   "file": "lec/np-03.js",
   "title": "Calculation of radiation dose",
   "slides": 21,
   "secs": 17,
   "quiz": 8,
   "recall": 10,
   "bytes": 169688,
   "h": "99865c",
   "packs": [
    "figs_lec_shared.js",
    "figs_lec_np3.js"
   ],
   "rejected": [
    "np3g_ladder.webp"
   ]
  },
  {
   "id": "np4",
   "subj": "np",
   "num": 4,
   "file": "lec/np-04.js",
   "title": "Mathematics of decay law",
   "slides": 12,
   "secs": 7,
   "quiz": 8,
   "recall": 10,
   "bytes": 66617,
   "h": "a6a68e",
   "packs": [
    "figs_lec_np4.js"
   ]
  },
  {
   "id": "np5",
   "subj": "np",
   "num": 5,
   "file": "lec/np-05.js",
   "title": "Production of radioisotopes",
   "slides": 19,
   "secs": 11,
   "quiz": 8,
   "recall": 10,
   "bytes": 74635,
   "h": "79499f",
   "packs": [
    "figs_lec_shared.js",
    "figs_lec_np5.js"
   ]
  },
  {
   "id": "np6",
   "subj": "np",
   "num": 6,
   "file": "lec/np-06.js",
   "title": "Production of radioisotopes (cyclotron)",
   "slides": 15,
   "secs": 7,
   "quiz": 8,
   "recall": 10,
   "bytes": 56901,
   "h": "546fb6",
   "packs": [
    "figs_lec_np6.js"
   ]
  },
  {
   "id": "np7",
   "subj": "np",
   "num": 7,
   "file": "lec/np-07.js",
   "title": "Nuclear medicine general concepts",
   "slides": 34,
   "secs": 19,
   "quiz": 10,
   "recall": 10,
   "bytes": 91377,
   "h": "29d87c",
   "packs": [
    "figs_lec_np7.js",
    "figs_lec_np7_2.js"
   ],
   "rejected": [
    "np7g_dualhead.webp",
    "np7g_hybrid.webp",
    "np7g_imaging.webp",
    "np7g_injection.webp",
    "np7g_marking.webp",
    "np7g_positioning.webp"
   ]
  },
  {
   "id": "np8",
   "subj": "np",
   "num": 8,
   "file": "lec/np-08.js",
   "title": "Nuclear medicine imaging systems",
   "slides": 18,
   "secs": 12,
   "quiz": 8,
   "recall": 10,
   "bytes": 65751,
   "h": "44995f",
   "packs": [
    "figs_lec_np8.js"
   ],
   "rejected": [
    "np8g_panels.webp"
   ]
  },
  {
   "id": "np9",
   "subj": "np",
   "num": 9,
   "file": "lec/np-09.js",
   "title": "SPECT",
   "slides": 18,
   "secs": 17,
   "quiz": 8,
   "recall": 10,
   "bytes": 55906,
   "h": "722d95",
   "packs": [
    "figs_lec_np9.js"
   ],
   "rejected": [
    "np9g_brainscan.webp",
    "np9g_console.webp",
    "np9g_gantry.webp"
   ]
  },
  {
   "id": "np10",
   "subj": "np",
   "num": 10,
   "file": "lec/np-10.js",
   "title": "PET",
   "slides": 11,
   "secs": 8,
   "quiz": 8,
   "recall": 10,
   "bytes": 297311,
   "h": "8d4aed",
   "packs": [
    "figs_lec_np10.js"
   ],
   "rejected": [
    "np10g_room.webp"
   ]
  },
  {
   "id": "np11",
   "subj": "np",
   "num": 11,
   "file": "lec/np-11.js",
   "title": "Radiation physics and dosimetry (safety)",
   "slides": 16,
   "secs": 6,
   "quiz": 8,
   "recall": 10,
   "bytes": 26704,
   "h": "fef1bf",
   "packs": [
    "figs_lec_shared.js"
   ]
  },
  {
   "id": "np12",
   "subj": "np",
   "num": 12,
   "file": "lec/np-12.js",
   "title": "Radiation protection in nuclear medicine",
   "slides": 27,
   "secs": 21,
   "quiz": 8,
   "recall": 10,
   "bytes": 87863,
   "h": "4adaa8",
   "packs": [
    "figs_lec_np12.js",
    "figs_lec_np12_2.js"
   ],
   "rejected": [
    "np12g_bench.webp",
    "np12g_pig.webp"
   ]
  },
  {
   "id": "photo1",
   "subj": "photo",
   "num": 1,
   "file": "lec/photo-01.js",
   "title": "Introduction and historical background",
   "slides": 24,
   "secs": 9,
   "quiz": 13,
   "recall": 8,
   "bytes": 82615,
   "h": "0af891",
   "packs": [
    "figs_lec_photo1.js",
    "figs_lec_photo1_2.js"
   ]
  },
  {
   "id": "photo2",
   "subj": "photo",
   "num": 2,
   "file": "lec/photo-02.js",
   "title": "X-ray films",
   "slides": 30,
   "secs": 14,
   "quiz": 16,
   "recall": 8,
   "bytes": 126502,
   "h": "51f186",
   "packs": [
    "figs_lec_photo2.js",
    "figs_lec_photo2_2.js"
   ]
  },
  {
   "id": "photo3",
   "subj": "photo",
   "num": 3,
   "file": "lec/photo-03.js",
   "title": "Intensifying screens",
   "slides": 55,
   "secs": 15,
   "quiz": 25,
   "recall": 10,
   "bytes": 102020,
   "h": "fa4777",
   "packs": [
    "figs_lec_photo3.js"
   ]
  },
  {
   "id": "photo4",
   "subj": "photo",
   "num": 4,
   "file": "lec/photo-04.js",
   "title": "Cassettes",
   "slides": 36,
   "secs": 11,
   "quiz": 19,
   "recall": 8,
   "bytes": 82375,
   "h": "f47dc0",
   "packs": [
    "figs_lec_photo4.js",
    "figs_lec_photo4_2.js",
    "figs_lec_photo4_3.js"
   ]
  },
  {
   "id": "photo5",
   "subj": "photo",
   "num": 5,
   "file": "lec/photo-05.js",
   "title": "Processing chemistry 1",
   "slides": 23,
   "secs": 10,
   "quiz": 13,
   "recall": 8,
   "bytes": 81750,
   "h": "c07caf",
   "packs": [
    "figs_lec_photo5.js"
   ]
  },
  {
   "id": "photo6",
   "subj": "photo",
   "num": 6,
   "file": "lec/photo-06.js",
   "title": "Processing chemistry 2",
   "slides": 28,
   "secs": 11,
   "quiz": 16,
   "recall": 8,
   "bytes": 84854,
   "h": "6e3981",
   "packs": [
    "figs_lec_photo6.js"
   ]
  },
  {
   "id": "photo7",
   "subj": "photo",
   "num": 7,
   "file": "lec/photo-07.js",
   "title": "Processing chemistry 3",
   "slides": 28,
   "secs": 13,
   "quiz": 16,
   "recall": 8,
   "bytes": 65792,
   "h": "bd38f5",
   "packs": [
    "figs_lec_photo7.js",
    "figs_lec_photo7_2.js"
   ]
  },
  {
   "id": "photo8",
   "subj": "photo",
   "num": 8,
   "file": "lec/photo-08.js",
   "title": "Automatic processors 1",
   "slides": 11,
   "secs": 11,
   "quiz": 10,
   "recall": 8,
   "bytes": 65359,
   "h": "920583",
   "packs": [
    "figs_lec_photo8.js"
   ]
  },
  {
   "id": "photo9",
   "subj": "photo",
   "num": 9,
   "file": "lec/photo-09.js",
   "title": "Automatic processors 2",
   "slides": 22,
   "secs": 6,
   "quiz": 11,
   "recall": 8,
   "bytes": 82158,
   "h": "5bb873",
   "packs": [
    "figs_lec_photo9.js"
   ]
  },
  {
   "id": "photo10",
   "subj": "photo",
   "num": 10,
   "file": "lec/photo-10.js",
   "title": "Darkroom",
   "slides": 63,
   "secs": 17,
   "quiz": 25,
   "recall": 8,
   "bytes": 111974,
   "h": "586cfb",
   "packs": [
    "figs_lec_photo10.js"
   ]
  },
  {
   "id": "photo11",
   "subj": "photo",
   "num": 11,
   "file": "lec/photo-11.js",
   "title": "Image artifacts 1",
   "slides": 23,
   "secs": 11,
   "quiz": 13,
   "recall": 8,
   "bytes": 50173,
   "h": "1d007d",
   "packs": [
    "figs_lec_photo11.js",
    "figs_lec_photo11_2.js",
    "figs_lec_photo11_3.js",
    "figs_lec_photo11_4.js"
   ]
  },
  {
   "id": "photo12",
   "subj": "photo",
   "num": 12,
   "file": "lec/photo-12.js",
   "title": "Image artifacts 2",
   "slides": 43,
   "secs": 18,
   "quiz": 26,
   "recall": 8,
   "bytes": 121482,
   "h": "c51409",
   "packs": [
    "figs_lec_photo12.js",
    "figs_lec_photo12_2.js",
    "figs_lec_photo12_3.js"
   ]
  },
  {
   "id": "tech1",
   "subj": "tech",
   "num": 1,
   "file": "lec/tech-01.js",
   "title": "Introduction and course contents",
   "slides": 22,
   "secs": 6,
   "quiz": 15,
   "recall": 8,
   "bytes": 39763,
   "h": "9cb8a8",
   "packs": [
    "figs_lec_tech1.js"
   ]
  },
  {
   "id": "tech2",
   "subj": "tech",
   "num": 2,
   "file": "lec/tech-02.js",
   "title": "X-ray equipment features",
   "slides": 29,
   "secs": 4,
   "quiz": 16,
   "recall": 8,
   "bytes": 49721,
   "h": "7dbd42",
   "packs": [
    "figs_lec_tech2.js"
   ]
  },
  {
   "id": "tech3",
   "subj": "tech",
   "num": 3,
   "file": "lec/tech-03.js",
   "title": "Intraoral radiographs",
   "slides": 31,
   "secs": 4,
   "quiz": 17,
   "recall": 8,
   "bytes": 61173,
   "h": "df7093",
   "packs": [
    "figs_lec_tech3.js"
   ]
  },
  {
   "id": "tech4",
   "subj": "tech",
   "num": 4,
   "file": "lec/tech-04.js",
   "title": "Paralleling technique",
   "slides": 37,
   "secs": 8,
   "quiz": 20,
   "recall": 8,
   "bytes": 166420,
   "h": "918593",
   "packs": [
    "figs_lec_tech4.js",
    "figs_lec_tech4_2.js"
   ]
  },
  {
   "id": "tech5",
   "subj": "tech",
   "num": 5,
   "file": "lec/tech-05.js",
   "title": "Abdomen technique",
   "slides": 34,
   "secs": 7,
   "quiz": 18,
   "recall": 8,
   "bytes": 74181,
   "h": "792f28",
   "packs": [
    "figs_lec_tech5.js"
   ]
  },
  {
   "id": "tech6",
   "subj": "tech",
   "num": 6,
   "file": "lec/tech-06.js",
   "title": "Abdomen projections and pathology",
   "slides": 26,
   "secs": 7,
   "quiz": 14,
   "recall": 8,
   "bytes": 55254,
   "h": "2ac3fa",
   "packs": [
    "figs_lec_tech6.js"
   ]
  },
  {
   "id": "tech7",
   "subj": "tech",
   "num": 7,
   "file": "lec/tech-07.js",
   "title": "Introduction to image review",
   "slides": 11,
   "secs": 4,
   "quiz": 10,
   "recall": 8,
   "bytes": 185313,
   "h": "bf60d2"
  },
  {
   "id": "tech8",
   "subj": "tech",
   "num": 8,
   "file": "lec/tech-08.js",
   "title": "Approach to diagnostic imaging",
   "slides": 17,
   "secs": 4,
   "quiz": 10,
   "recall": 8,
   "bytes": 35439,
   "h": "1e9e65",
   "packs": [
    "figs_lec_tech8.js"
   ]
  },
  {
   "id": "tech9",
   "subj": "tech",
   "num": 9,
   "file": "lec/tech-09.js",
   "title": "Image artifacts",
   "slides": 38,
   "secs": 6,
   "quiz": 20,
   "recall": 8,
   "bytes": 72074,
   "h": "8aa12e",
   "packs": [
    "figs_lec_tech9.js",
    "figs_lec_tech9_2.js",
    "figs_lec_tech9_3.js"
   ]
  },
  {
   "id": "tech10",
   "subj": "tech",
   "num": 10,
   "file": "lec/tech-10.js",
   "title": "Chest anatomy",
   "slides": 43,
   "secs": 17,
   "quiz": 23,
   "recall": 9,
   "bytes": 113312,
   "h": "750e79",
   "packs": [
    "figs_lec_tech10.js",
    "figs_lec_tech10_2.js"
   ],
   "scripts": [
    "figs_tech10_sternum.js"
   ]
  },
  {
   "id": "tech11",
   "subj": "tech",
   "num": 11,
   "file": "lec/tech-11.js",
   "title": "Chest anatomy and technique",
   "slides": 25,
   "secs": 9,
   "quiz": 15,
   "recall": 8,
   "bytes": 121997,
   "h": "67b1e2",
   "packs": [
    "figs_lec_tech11.js",
    "figs_lec_tech11_2.js"
   ]
  },
  {
   "id": "tech12",
   "subj": "tech",
   "num": 12,
   "file": "lec/tech-12.js",
   "title": "Chest general review",
   "slides": 28,
   "secs": 16,
   "quiz": 15,
   "recall": 8,
   "bytes": 72996,
   "h": "90c9ee",
   "packs": [
    "figs_lec_tech12.js"
   ]
  },
  {
   "id": "tech13",
   "subj": "tech",
   "num": 13,
   "file": "lec/tech-13.js",
   "title": "Skull anatomy",
   "slides": 40,
   "secs": 26,
   "quiz": 21,
   "recall": 8,
   "bytes": 135115,
   "h": "5c0cf2",
   "packs": [
    "figs_lec_tech13.js",
    "figs_lec_tech13_2.js",
    "figs_lec_tech13_3.js",
    "figs_lec_tech13_4.js"
   ]
  },
  {
   "id": "tech14",
   "subj": "tech",
   "num": 14,
   "file": "lec/tech-14.js",
   "title": "Skull positioning 1",
   "slides": 44,
   "secs": 52,
   "quiz": 24,
   "recall": 8,
   "bytes": 120900,
   "h": "8f40e6",
   "packs": [
    "figs_lec_tech14.js",
    "figs_lec_tech14_2.js"
   ]
  },
  {
   "id": "tech15",
   "subj": "tech",
   "num": 15,
   "file": "lec/tech-15.js",
   "title": "Paranasal sinuses and temporal bones",
   "slides": 13,
   "secs": 5,
   "quiz": 10,
   "recall": 8,
   "bytes": 47388,
   "h": "2c3480",
   "packs": [
    "figs_lec_tech15.js"
   ]
  },
  {
   "id": "tech16",
   "subj": "tech",
   "num": 16,
   "file": "lec/tech-16.js",
   "title": "Skull positioning 2",
   "slides": 33,
   "secs": 5,
   "quiz": 18,
   "recall": 8,
   "bytes": 131175,
   "h": "e194bd",
   "packs": [
    "figs_lec_tech16.js",
    "figs_lec_tech16_2.js"
   ]
  },
  {
   "id": "tech17",
   "subj": "tech",
   "num": 17,
   "file": "lec/tech-17.js",
   "title": "Vertebral column anatomy",
   "slides": 23,
   "secs": 5,
   "quiz": 13,
   "recall": 8,
   "bytes": 105320,
   "h": "bcde29",
   "packs": [
    "figs_lec_tech17.js",
    "figs_lec_tech17_2.js"
   ],
   "scripts": [
    "figs_tech17_spine.js"
   ]
  },
  {
   "id": "tech18",
   "subj": "tech",
   "num": 18,
   "file": "lec/tech-18.js",
   "title": "Vertebral column techniques 1",
   "slides": 35,
   "secs": 9,
   "quiz": 19,
   "recall": 8,
   "bytes": 92583,
   "h": "782d00",
   "packs": [
    "figs_lec_tech18.js",
    "figs_lec_tech18_2.js"
   ]
  },
  {
   "id": "tech19",
   "subj": "tech",
   "num": 19,
   "file": "lec/tech-19.js",
   "title": "Vertebral column techniques 2",
   "slides": 44,
   "secs": 12,
   "quiz": 23,
   "recall": 8,
   "bytes": 88856,
   "h": "262792",
   "packs": [
    "figs_lec_tech19.js",
    "figs_lec_tech19_2.js"
   ]
  },
  {
   "id": "mri1",
   "subj": "mri",
   "num": 1,
   "file": "lec/mri-01.js",
   "title": "Introduction to MRI physics",
   "slides": 14,
   "secs": 4,
   "quiz": 10,
   "recall": 4,
   "bytes": 43282,
   "h": "198cf3",
   "rejected": [
    "mri1g_align.webp",
    "mri1g_precess.webp",
    "mri1g_water.webp"
   ]
  },
  {
   "id": "mri2",
   "subj": "mri",
   "num": 2,
   "file": "lec/mri-02.js",
   "title": "Pulse sequences mechanisms",
   "slides": 26,
   "secs": 7,
   "quiz": 10,
   "recall": 8,
   "bytes": 96717,
   "h": "cb9fe4",
   "packs": [
    "figs_lec_mri2.js"
   ]
  }
 ]
};
