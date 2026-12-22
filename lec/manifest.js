/* my-3go lecture manifest - the only list the app reads. One line per lecture.
   Fetched fresh on every open (network first, cache busted by the service worker), so a new
   lecture shows up on the next open without a reload or a cache clear. */
window.__LEC_MANIFEST={
 "build": "2026-12-22T1717",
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
   "secs": 20,
   "quiz": 11,
   "recall": 15,
   "bytes": 68127,
   "h": "e1707b",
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
   "secs": 23,
   "quiz": 12,
   "recall": 14,
   "bytes": 72984,
   "h": "f6993c",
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
   "secs": 23,
   "quiz": 10,
   "recall": 17,
   "bytes": 74266,
   "h": "52a828",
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
   "secs": 10,
   "quiz": 9,
   "recall": 7,
   "bytes": 189164,
   "h": "81f940"
  },
  {
   "id": "ct5",
   "subj": "ct",
   "num": 5,
   "file": "lec/ct-05.js",
   "title": "CT Image Quality",
   "secs": 10,
   "quiz": 13,
   "recall": 7,
   "bytes": 151109,
   "h": "9e80c3",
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
   "secs": 16,
   "quiz": 15,
   "recall": 16,
   "bytes": 64671,
   "h": "62f9f1",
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
   "secs": 7,
   "quiz": 16,
   "recall": 8,
   "bytes": 63351,
   "h": "a3402e",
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
   "secs": 8,
   "quiz": 15,
   "recall": 8,
   "bytes": 97907,
   "h": "d5add9",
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
   "secs": 15,
   "quiz": 15,
   "recall": 15,
   "bytes": 79375,
   "h": "769752",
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
   "secs": 12,
   "quiz": 14,
   "recall": 12,
   "bytes": 87998,
   "h": "d998b2",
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
   "secs": 12,
   "quiz": 8,
   "recall": 13,
   "bytes": 155363,
   "h": "97100f",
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
   "secs": 15,
   "quiz": 9,
   "recall": 18,
   "bytes": 128877,
   "h": "bd9228",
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
   "secs": 17,
   "quiz": 8,
   "recall": 18,
   "bytes": 178832,
   "h": "1b0d2f",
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
   "secs": 7,
   "quiz": 8,
   "recall": 12,
   "bytes": 74095,
   "h": "2767c9",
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
   "secs": 11,
   "quiz": 8,
   "recall": 16,
   "bytes": 86631,
   "h": "b4e8c0",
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
   "secs": 7,
   "quiz": 8,
   "recall": 11,
   "bytes": 64808,
   "h": "6e878b",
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
   "secs": 19,
   "quiz": 10,
   "recall": 21,
   "bytes": 101396,
   "h": "e006cc",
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
   "secs": 12,
   "quiz": 8,
   "recall": 15,
   "bytes": 73906,
   "h": "972a88",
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
   "secs": 17,
   "quiz": 8,
   "recall": 20,
   "bytes": 68413,
   "h": "4e9c65",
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
   "secs": 8,
   "quiz": 8,
   "recall": 12,
   "bytes": 308239,
   "h": "7b6d58",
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
   "secs": 6,
   "quiz": 8,
   "recall": 12,
   "bytes": 40030,
   "h": "601e64",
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
   "secs": 21,
   "quiz": 8,
   "recall": 22,
   "bytes": 100755,
   "h": "cd3b51",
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
   "secs": 9,
   "quiz": 13,
   "recall": 11,
   "bytes": 91124,
   "h": "ae570e",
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
   "secs": 14,
   "quiz": 16,
   "recall": 14,
   "bytes": 134633,
   "h": "941ea8",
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
   "secs": 15,
   "quiz": 25,
   "recall": 16,
   "bytes": 106212,
   "h": "a6d9fa",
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
   "secs": 11,
   "quiz": 19,
   "recall": 13,
   "bytes": 91665,
   "h": "1e9fc3",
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
   "secs": 10,
   "quiz": 13,
   "recall": 11,
   "bytes": 90389,
   "h": "0dc4e4",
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
   "secs": 11,
   "quiz": 16,
   "recall": 13,
   "bytes": 91467,
   "h": "e9e8d7",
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
   "secs": 13,
   "quiz": 16,
   "recall": 14,
   "bytes": 74574,
   "h": "2a5fe1",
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
   "secs": 11,
   "quiz": 11,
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
   "secs": 6,
   "quiz": 11,
   "recall": 10,
   "bytes": 88821,
   "h": "db6aae",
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
   "secs": 17,
   "quiz": 25,
   "recall": 17,
   "bytes": 119455,
   "h": "033a99",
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
   "secs": 18,
   "quiz": 26,
   "recall": 19,
   "bytes": 132229,
   "h": "cfe7b9",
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
   "secs": 4,
   "quiz": 10,
   "recall": 8,
   "bytes": 44739,
   "h": "f00ba9",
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
   "secs": 7,
   "quiz": 10,
   "recall": 8,
   "bytes": 94437,
   "h": "98ed68",
   "packs": [
    "figs_lec_mri2.js"
   ]
  }
 ]
};
