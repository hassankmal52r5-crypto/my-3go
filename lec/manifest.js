window.__LEC_MANIFEST={
 "build": "2026-12-27T1232",
 "note": "Add a lecture: drop lec/<course>-<nn>.js and add its line to lectures[]. Nothing else to bump.",
 "rules": [
  "كل رسمة فيلت تاخد مكان الرسمة القديمة بالظبط، والقديمة تتشال. مفيش حاجة تنزل في سكشن مش بتاعها. مفيش تكرار.",
  "الفيلت بيتولّد شفاف، مش بيتولّد على لوح و يتقص بعدين.",
  "الصور بموديل صور، مش بالكود.",
  "مفيش أشعة و لا صورة مزيفة. الصورة الحقيقية الضعيفة تفضل زي ما هي.",
  "الجداول تاخد فيلت التطبيق، المعادلات تتكتب نص مش صورة.",
  "مفيش تسمية عربية في أي رسمة أو جدول.",
  "أقل حجم خط 10px.",
  "مفيش أبيض فاقع في الوضع الليلي."
 ],
 "subjects": [
  {
   "key": "ct",
   "name": "Basic CT Radiography",
   "short": "CT",
   "titles": [
    "CT introduction, principles and history",
    "Digital image processing, reconstruction and system physics",
    "CT instrumentation and system components",
    "Helical / spiral CT and multislice CT (MSCT)",
    "CT Image Quality",
    "CT Artifacts"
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
    "Haematopoietic, pulmonary and cutaneous syndromes, and late effects",
    "Somatic effects: cancer, cataract, and the embryo and fetus"
   ]
  },
  {
   "key": "np",
   "name": "Nuclear Medicine Physics",
   "short": "NM",
   "titles": [
    "Introduction to Nuclear Physics",
    "Types of radioactive decay",
    "Radiation dose quantities and units",
    "Mathematics of decay law",
    "Radionuclide generators",
    "Production of radioisotopes (cyclotron)",
    "Nuclear medicine general concepts",
    "The gamma camera",
    "SPECT",
    "Positron Emission Tomography",
    "Radiation physics and dosimetry (safety)",
    "Radiation protection"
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
    "Radiographic Photography I - Darkroom",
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
    "Magnetic resonance imaging instrumentation",
    "Pulse sequences mechanisms",
    "MRI artifact",
    "MRI principle of image production"
   ]
  },
  {
   "key": "inst",
   "name": "MRI Instrumentation",
   "short": "Inst",
   "titles": [
    "Specialized x-ray equipment",
    "Specialized x-ray equipment 2",
    "Pulse sequences",
    "Ultrasound equipment",
    "Computed tomography components"
   ]
  }
 ],
 "surfaces": {
  "file": {
   "what": "the lecture file the loader fetches",
   "src": "manifest field",
   "need": "derived"
  },
  "packs": {
   "what": "figure packs fetched for the lecture",
   "src": "manifest field",
   "need": "derived"
  },
  "scripts": {
   "what": "extra figure scripts fetched for it",
   "src": "manifest field",
   "need": "derived"
  },
  "notes": {
   "what": "the Notes tab",
   "src": "the lecture file",
   "need": "derived"
  },
  "picker": {
   "what": "the picker card and its number",
   "src": "manifest order",
   "need": "derived"
  },
  "progress": {
   "what": "the progress store key",
   "src": "the lecture id",
   "need": "derived"
  },
  "colour": {
   "what": "subject colour tokens, day and night",
   "src": "index.html",
   "need": "must"
  },
  "review": {
   "what": "the review sheet and its points",
   "src": "review.js SHEETS",
   "need": "must"
  },
  "tricks": {
   "what": "memory tricks",
   "src": "sc.js SC_MNE",
   "need": "must"
  },
  "boss": {
   "what": "boss map wrong options",
   "src": "bossdef.js",
   "need": "must"
  },
  "tables": {
   "what": "typeset tables",
   "src": "tables.js TBLKEYS",
   "need": "declared"
  },
  "captions": {
   "what": "figure captions",
   "src": "figcaps.js",
   "need": "declared"
  },
  "pageobj": {
   "what": "figure page geometry for tools/lint.js",
   "src": "tools/pageobjects.json",
   "need": "declared"
  }
 },
 "lectures": [
  {
   "id": "ct1",
   "subj": "ct",
   "num": 1,
   "file": "lec/ct-01.js",
   "title": "CT introduction, principles and history",
   "secs": 20,
   "quiz": 11,
   "recall": 20,
   "bytes": 73238,
   "h": "cb3a94",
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
   ],
   "slides": 44,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 2,
    "review": 27,
    "tricks": 4,
    "boss": 11,
    "tables": 0,
    "captions": 5,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "ct2",
   "subj": "ct",
   "num": 2,
   "file": "lec/ct-02.js",
   "title": "Digital image processing, reconstruction and system physics",
   "secs": 23,
   "quiz": 12,
   "recall": 23,
   "bytes": 79230,
   "h": "57a80b",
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
   ],
   "slides": 47,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 3,
    "review": 11,
    "tricks": 4,
    "boss": 6,
    "tables": 0,
    "captions": 2,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "ct3",
   "subj": "ct",
   "num": 3,
   "file": "lec/ct-03.js",
   "title": "CT instrumentation and system components",
   "secs": 23,
   "quiz": 10,
   "recall": 23,
   "bytes": 79604,
   "h": "cafafa",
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
   ],
   "slides": 41,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 3,
    "review": 10,
    "tricks": 4,
    "boss": 8,
    "tables": 0,
    "captions": 1,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "ct4",
   "subj": "ct",
   "num": 4,
   "file": "lec/ct-04.js",
   "title": "Helical / spiral CT and multislice CT (MSCT)",
   "secs": 10,
   "quiz": 9,
   "recall": 10,
   "bytes": 114420,
   "h": "688c8e",
   "slides": 36,
   "packs": [
    "figs_felt_ct4.js",
    "figs_felt_ct.js"
   ],
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 23,
    "tricks": 4,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "ct5",
   "subj": "ct",
   "num": 5,
   "file": "lec/ct-05.js",
   "title": "CT Image Quality",
   "secs": 10,
   "quiz": 13,
   "recall": 11,
   "bytes": 128961,
   "h": "a815f9",
   "packs": [
    "figs_lec_ct5.js",
    "figs_felt_ct-05.js",
    "figs_felt_ct.js"
   ],
   "slides": 34,
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 10,
    "tricks": 4,
    "boss": 5,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "ct6",
   "subj": "ct",
   "num": 6,
   "file": "lec/ct-06.js",
   "title": "CT Artifacts",
   "secs": 17,
   "quiz": 12,
   "recall": 17,
   "bytes": 80120,
   "h": "4b6d2a",
   "packs": [],
   "slides": 41,
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 11,
    "tricks": 4,
    "boss": 8,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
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
   "bytes": 69873,
   "h": "c772b8",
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
    "figs_gen3.js"
   ],
   "slides": 30,
   "packs": [
    "figs_lec_bio1.js",
    "figs_felt_bio1.js"
   ],
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 3,
    "review": 11,
    "tricks": 4,
    "boss": 6,
    "tables": 0,
    "captions": 6,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 74283,
   "h": "70c571",
   "rejected": [],
   "scripts": [
    "figs_gen10.js"
   ],
   "slides": 32,
   "packs": [
    "figs_gen10.js",
    "figs_felt_bio2.js",
    "figs_felt_bio.js",
    "figs_felt_bio2n.js"
   ],
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 1,
    "review": 12,
    "tricks": 4,
    "boss": 7,
    "tables": 0,
    "captions": 6,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 80966,
   "h": "9e05f3",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_svg.js",
    "figs_felt_bio3.js",
    "figs_lec_bio3.js",
    "figs_lec_shared.js",
    "figs_felt_bio.js"
   ],
   "rejected": [
    "bio3n_04.webp",
    "bio3n_05.webp",
    "bio3n_07.webp",
    "bio3n_08.webp"
   ],
   "scripts": [
    "figs_gen11.js"
   ],
   "slides": 29,
   "surfaces": {
    "file": 1,
    "packs": 6,
    "scripts": 1,
    "review": 13,
    "tricks": 4,
    "boss": 5,
    "tables": 4,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 75309,
   "h": "d0de4f",
   "packs": [
    "figs_lec_bio4.js"
   ],
   "slides": 29,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 13,
    "tricks": 4,
    "boss": 4,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 84949,
   "h": "2253be",
   "packs": [
    "figs_felt_bio5.js",
    "figs_lec_bio5.js",
    "figs_felt_photo.js",
    "figs_felt_bio.js"
   ],
   "slides": 28,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 11,
    "tricks": 4,
    "boss": 13,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "bio6",
   "subj": "bio",
   "num": 6,
   "file": "lec/bio-06.js",
   "title": "Somatic effects: cancer, cataract, and the embryo and fetus",
   "secs": 14,
   "quiz": 12,
   "recall": 14,
   "bytes": 70438,
   "h": "29d178",
   "packs": [],
   "slides": 34,
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 11,
    "tricks": 4,
    "boss": 8,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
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
   "bytes": 94513,
   "h": "5a55f9",
   "packs": [
    "figs_felt_np1.js",
    "figs_lec_np1.js",
    "figs_lec_shared.js"
   ],
   "rejected": [
    "np1g_decay.webp"
   ],
   "slides": 22,
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 12,
    "tricks": 3,
    "boss": 13,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 105262,
   "h": "af1c28",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_np2.js",
    "figs_lec_np2.js"
   ],
   "slides": 34,
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 9,
    "tricks": 4,
    "boss": 12,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "np3",
   "subj": "np",
   "num": 3,
   "file": "lec/np-03.js",
   "title": "Radiation dose quantities and units",
   "secs": 17,
   "quiz": 8,
   "recall": 18,
   "bytes": 175457,
   "h": "02ffb9",
   "packs": [
    "figs_lec_shared.js",
    "figs_lec_np3.js"
   ],
   "rejected": [
    "np3g_ladder.webp"
   ],
   "slides": 21,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 10,
    "tricks": 4,
    "boss": 14,
    "tables": 1,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 69348,
   "h": "0b3d4d",
   "packs": [
    "figs_lec_np4.js"
   ],
   "slides": 12,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 8,
    "tricks": 3,
    "boss": 10,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "np5",
   "subj": "np",
   "num": 5,
   "file": "lec/np-05.js",
   "title": "Radionuclide generators",
   "secs": 11,
   "quiz": 8,
   "recall": 16,
   "bytes": 72362,
   "h": "2ae338",
   "packs": [
    "figs_lec_shared.js",
    "figs_lec_np5.js"
   ],
   "slides": 19,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 9,
    "tricks": 3,
    "boss": 12,
    "tables": 1,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 59068,
   "h": "88764e",
   "packs": [
    "figs_lec_np6.js"
   ],
   "slides": 15,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 9,
    "tricks": 3,
    "boss": 11,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 97514,
   "h": "c3d0c9",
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
   ],
   "slides": 34,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 11,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "np8",
   "subj": "np",
   "num": 8,
   "file": "lec/np-08.js",
   "title": "The gamma camera",
   "secs": 12,
   "quiz": 8,
   "recall": 15,
   "bytes": 66873,
   "h": "d3ee98",
   "packs": [
    "figs_lec_np8.js"
   ],
   "rejected": [
    "np8g_panels.webp"
   ],
   "slides": 18,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 8,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 64782,
   "h": "c2a9c9",
   "packs": [
    "figs_lec_np9.js"
   ],
   "rejected": [
    "np9g_brainscan.webp",
    "np9g_console.webp",
    "np9g_gantry.webp"
   ],
   "slides": 18,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 5,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "np10",
   "subj": "np",
   "num": 10,
   "file": "lec/np-10.js",
   "title": "Positron Emission Tomography",
   "secs": 8,
   "quiz": 8,
   "recall": 12,
   "bytes": 301587,
   "h": "4a9e6e",
   "packs": [
    "figs_lec_np10.js"
   ],
   "rejected": [
    "np10g_room.webp"
   ],
   "slides": 11,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 12,
    "tricks": 3,
    "boss": 6,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 40560,
   "h": "ee4cac",
   "packs": [
    "figs_lec_shared.js"
   ],
   "slides": 16,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 9,
    "tricks": 3,
    "boss": 5,
    "tables": 1,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "np12",
   "subj": "np",
   "num": 12,
   "file": "lec/np-12.js",
   "title": "Radiation protection",
   "secs": 21,
   "quiz": 8,
   "recall": 22,
   "bytes": 84443,
   "h": "8eab39",
   "packs": [
    "figs_lec_np12.js",
    "figs_lec_np12_2.js"
   ],
   "rejected": [
    "np12g_bench.webp",
    "np12g_pig.webp"
   ],
   "slides": 27,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 17,
    "tricks": 3,
    "boss": 8,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 73094,
   "h": "2fba5b",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_svg.js",
    "figs_felt_photo1.js",
    "figs_lec_photo1.js",
    "figs_lec_photo1_2.js",
    "figs_felt_photo.js"
   ],
   "slides": 24,
   "surfaces": {
    "file": 1,
    "packs": 6,
    "scripts": 0,
    "review": 11,
    "tricks": 3,
    "boss": 10,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 103367,
   "h": "e4310d",
   "packs": [
    "figs_lec_photo2.js",
    "figs_lec_photo2_2.js"
   ],
   "slides": 30,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 10,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 100131,
   "h": "46359b",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_photo3.js",
    "figs_lec_photo3.js",
    "figs_felt_photo.js"
   ],
   "slides": 55,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 19,
    "tricks": 4,
    "boss": 9,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 81724,
   "h": "4d8f18",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_photo4.js",
    "figs_lec_photo4.js",
    "figs_lec_photo4_2.js",
    "figs_lec_photo4_3.js",
    "figs_felt_photo.js"
   ],
   "slides": 36,
   "surfaces": {
    "file": 1,
    "packs": 6,
    "scripts": 0,
    "review": 15,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 79842,
   "h": "488c09",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_photo5.js",
    "figs_lec_photo5.js",
    "figs_felt_photo.js"
   ],
   "slides": 26,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 10,
    "tricks": 3,
    "boss": 4,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 77098,
   "h": "da3b5c",
   "packs": [
    "figs_lec_photo6.js"
   ],
   "slides": 31,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 15,
    "tricks": 3,
    "boss": 6,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 77835,
   "h": "197461",
   "packs": [
    "figs_felt_photo7.js",
    "figs_lec_photo7.js",
    "figs_lec_photo7_2.js",
    "figs_felt_photo.js"
   ],
   "slides": 31,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 16,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "photo8",
   "subj": "photo",
   "num": 8,
   "file": "lec/photo-08.js",
   "title": "Automatic processors 1",
   "secs": 11,
   "quiz": 11,
   "recall": 13,
   "bytes": 57867,
   "h": "8581b4",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_photo8.js",
    "figs_lec_photo8.js",
    "figs_felt_photo.js"
   ],
   "slides": 11,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 11,
    "tricks": 3,
    "boss": 2,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 89179,
   "h": "dd9a7b",
   "packs": [
    "figs_felt_svg.js",
    "figs_felt_photo9.js",
    "figs_lec_photo9.js"
   ],
   "slides": 22,
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 10,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "photo10",
   "subj": "photo",
   "num": 10,
   "file": "lec/photo-10.js",
   "title": "Radiographic Photography I - Darkroom",
   "secs": 17,
   "quiz": 25,
   "recall": 17,
   "bytes": 123067,
   "h": "2f2cac",
   "packs": [
    "figs_felt_svg.js",
    "figs_felt_photo10.js",
    "figs_lec_photo10.js",
    "figs_felt_photo.js"
   ],
   "slides": 63,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 18,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "photo11",
   "subj": "photo",
   "num": 11,
   "file": "lec/photo-11.js",
   "title": "Image artifacts 1",
   "secs": 11,
   "quiz": 13,
   "recall": 12,
   "bytes": 51213,
   "h": "a26ee7",
   "packs": [
    "figs_lec_photo11.js",
    "figs_lec_photo11_2.js",
    "figs_lec_photo11_3.js",
    "figs_lec_photo11_4.js"
   ],
   "slides": 25,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 10,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 126899,
   "h": "d3738a",
   "packs": [
    "figs_lec_photo12.js",
    "figs_lec_photo12_2.js",
    "figs_lec_photo12_3.js"
   ],
   "slides": 43,
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 19,
    "tricks": 3,
    "boss": 4,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 43682,
   "h": "869f40",
   "packs": [
    "figs_lec_tech1.js"
   ],
   "slides": 22,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 12,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech2",
   "subj": "tech",
   "num": 2,
   "file": "lec/tech-02.js",
   "title": "X-ray equipment features",
   "secs": 4,
   "quiz": 16,
   "recall": 9,
   "bytes": 51881,
   "h": "b3b714",
   "packs": [
    "figs_lec_tech2.js"
   ],
   "slides": 29,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 11,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 62162,
   "h": "4ef6fb",
   "packs": [
    "figs_lec_tech3.js"
   ],
   "slides": 31,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 11,
    "tricks": 3,
    "boss": 6,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech4",
   "subj": "tech",
   "num": 4,
   "file": "lec/tech-04.js",
   "title": "Paralleling technique",
   "secs": 8,
   "quiz": 20,
   "recall": 9,
   "bytes": 175568,
   "h": "7e3824",
   "packs": [
    "figs_lec_tech4.js",
    "figs_lec_tech4_2.js"
   ],
   "slides": 37,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 5,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech5",
   "subj": "tech",
   "num": 5,
   "file": "lec/tech-05.js",
   "title": "Abdomen technique",
   "secs": 7,
   "quiz": 18,
   "recall": 10,
   "bytes": 79627,
   "h": "5af29a",
   "packs": [
    "figs_lec_tech5.js"
   ],
   "slides": 34,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 7,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech6",
   "subj": "tech",
   "num": 6,
   "file": "lec/tech-06.js",
   "title": "Abdomen projections and pathology",
   "secs": 7,
   "quiz": 14,
   "recall": 10,
   "bytes": 55622,
   "h": "03861d",
   "packs": [
    "figs_lec_tech6.js"
   ],
   "slides": 26,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 16,
    "tricks": 3,
    "boss": 6,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech7",
   "subj": "tech",
   "num": 7,
   "file": "lec/tech-07.js",
   "title": "Introduction to image review",
   "secs": 4,
   "quiz": 10,
   "recall": 9,
   "bytes": 188527,
   "h": "50b91b",
   "slides": 11,
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 8,
    "tricks": 3,
    "boss": 4,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech8",
   "subj": "tech",
   "num": 8,
   "file": "lec/tech-08.js",
   "title": "Approach to diagnostic imaging",
   "secs": 4,
   "quiz": 10,
   "recall": 9,
   "bytes": 42420,
   "h": "b76f42",
   "packs": [
    "figs_lec_tech8.js",
    "figs_felt_tech-08.js"
   ],
   "slides": 17,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 7,
    "tricks": 3,
    "boss": 7,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech9",
   "subj": "tech",
   "num": 9,
   "file": "lec/tech-09.js",
   "title": "Image artifacts",
   "secs": 6,
   "quiz": 20,
   "recall": 10,
   "bytes": 68024,
   "h": "74cec9",
   "packs": [
    "figs_lec_tech9.js",
    "figs_lec_tech9_2.js",
    "figs_lec_tech9_3.js"
   ],
   "slides": 38,
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 18,
    "tricks": 2,
    "boss": 8,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech10",
   "subj": "tech",
   "num": 10,
   "file": "lec/tech-10.js",
   "title": "Chest anatomy",
   "secs": 17,
   "quiz": 23,
   "recall": 23,
   "bytes": 119270,
   "h": "1e3d94",
   "packs": [
    "figs_lec_tech10.js",
    "figs_lec_tech10_2.js"
   ],
   "slides": 43,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 15,
    "tricks": 4,
    "boss": 7,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech11",
   "subj": "tech",
   "num": 11,
   "file": "lec/tech-11.js",
   "title": "Chest anatomy and technique",
   "secs": 9,
   "quiz": 15,
   "recall": 17,
   "bytes": 102853,
   "h": "e8abc5",
   "packs": [
    "figs_lec_tech11.js",
    "figs_lec_tech11_2.js"
   ],
   "slides": 25,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 13,
    "tricks": 3,
    "boss": 7,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech12",
   "subj": "tech",
   "num": 12,
   "file": "lec/tech-12.js",
   "title": "Chest general review",
   "secs": 16,
   "quiz": 15,
   "recall": 17,
   "bytes": 73182,
   "h": "ff5df1",
   "packs": [
    "figs_lec_tech12.js"
   ],
   "slides": 28,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 15,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech13",
   "subj": "tech",
   "num": 13,
   "file": "lec/tech-13.js",
   "title": "Skull anatomy",
   "secs": 26,
   "quiz": 21,
   "recall": 26,
   "bytes": 147881,
   "h": "489c38",
   "packs": [
    "figs_lec_tech13.js",
    "figs_lec_tech13_2.js",
    "figs_lec_tech13_3.js",
    "figs_felt_tech-13.js"
   ],
   "slides": 40,
   "surfaces": {
    "file": 1,
    "packs": 4,
    "scripts": 0,
    "review": 14,
    "tricks": 4,
    "boss": 6,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech14",
   "subj": "tech",
   "num": 14,
   "file": "lec/tech-14.js",
   "title": "Skull positioning 1",
   "secs": 52,
   "quiz": 24,
   "recall": 53,
   "bytes": 154222,
   "h": "28b662",
   "packs": [
    "figs_lec_tech14.js",
    "figs_lec_tech14_2.js"
   ],
   "slides": 44,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 21,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech15",
   "subj": "tech",
   "num": 15,
   "file": "lec/tech-15.js",
   "title": "Paranasal sinuses and temporal bones",
   "secs": 5,
   "quiz": 10,
   "recall": 9,
   "bytes": 50924,
   "h": "b38375",
   "packs": [
    "figs_lec_tech15.js"
   ],
   "slides": 13,
   "surfaces": {
    "file": 1,
    "packs": 1,
    "scripts": 0,
    "review": 10,
    "tricks": 3,
    "boss": 4,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech16",
   "subj": "tech",
   "num": 16,
   "file": "lec/tech-16.js",
   "title": "Skull positioning 2",
   "secs": 5,
   "quiz": 18,
   "recall": 9,
   "bytes": 134718,
   "h": "13cf7f",
   "packs": [
    "figs_lec_tech16.js",
    "figs_lec_tech16_2.js"
   ],
   "slides": 33,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 12,
    "tricks": 3,
    "boss": 4,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech17",
   "subj": "tech",
   "num": 17,
   "file": "lec/tech-17.js",
   "title": "Vertebral column anatomy",
   "secs": 5,
   "quiz": 13,
   "recall": 9,
   "bytes": 109125,
   "h": "7162db",
   "packs": [
    "figs_lec_tech17.js",
    "figs_lec_tech17_2.js"
   ],
   "slides": 23,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 10,
    "tricks": 4,
    "boss": 1,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech18",
   "subj": "tech",
   "num": 18,
   "file": "lec/tech-18.js",
   "title": "Vertebral column techniques 1",
   "secs": 9,
   "quiz": 19,
   "recall": 9,
   "bytes": 96270,
   "h": "5b9365",
   "packs": [
    "figs_lec_tech18.js",
    "figs_lec_tech18_2.js"
   ],
   "slides": 35,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 14,
    "tricks": 3,
    "boss": 0,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "tech19",
   "subj": "tech",
   "num": 19,
   "file": "lec/tech-19.js",
   "title": "Vertebral column techniques 2",
   "secs": 12,
   "quiz": 23,
   "recall": 12,
   "bytes": 90470,
   "h": "3ee5a1",
   "packs": [
    "figs_lec_tech19.js",
    "figs_lec_tech19_2.js"
   ],
   "slides": 44,
   "surfaces": {
    "file": 1,
    "packs": 2,
    "scripts": 0,
    "review": 20,
    "tricks": 3,
    "boss": 3,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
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
   "bytes": 39400,
   "h": "1d0f53",
   "rejected": [
    "mri1g_align.webp",
    "mri1g_precess.webp",
    "mri1g_water.webp"
   ],
   "slides": 14,
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 10,
    "tricks": 4,
    "boss": 2,
    "tables": 0,
    "captions": 0,
    "pageobj": 1,
    "colour": 1
   }
  },
  {
   "id": "mri2",
   "subj": "mri",
   "num": 2,
   "file": "lec/mri-02.js",
   "title": "Magnetic resonance imaging instrumentation",
   "secs": 9,
   "quiz": 10,
   "recall": 13,
   "bytes": 47217,
   "h": "c94a8b",
   "packs": [],
   "slides": 29,
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 9,
    "tricks": 4,
    "boss": 7,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "inst1",
   "subj": "inst",
   "num": 1,
   "file": "lec/inst-01.js",
   "title": "Specialized x-ray equipment",
   "slides": 26,
   "secs": 11,
   "quiz": 10,
   "recall": 13,
   "bytes": 35934,
   "h": "b1dedd",
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 11,
    "tricks": 4,
    "boss": 7,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "inst2",
   "subj": "inst",
   "num": 2,
   "file": "lec/inst-02.js",
   "title": "Specialized x-ray equipment 2",
   "slides": 44,
   "secs": 19,
   "quiz": 10,
   "recall": 20,
   "bytes": 55444,
   "h": "351a22",
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 19,
    "tricks": 4,
    "boss": 8,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "inst3",
   "subj": "inst",
   "num": 3,
   "file": "lec/inst-03.js",
   "title": "Pulse sequences",
   "slides": 26,
   "secs": 7,
   "quiz": 10,
   "recall": 17,
   "bytes": 61284,
   "h": "f07e54",
   "packs": [
    "figs_felt_flat.js",
    "figs_felt_svg.js",
    "figs_felt_inst3.js",
    "figs_lec_inst3.js",
    "figs_felt_photo.js",
    "figs_felt_inst.js"
   ],
   "surfaces": {
    "file": 1,
    "packs": 6,
    "scripts": 0,
    "review": 8,
    "tricks": 4,
    "boss": 13,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "inst4",
   "subj": "inst",
   "num": 4,
   "file": "lec/inst-04.js",
   "title": "Ultrasound equipment",
   "slides": 20,
   "secs": 8,
   "quiz": 10,
   "recall": 13,
   "bytes": 36319,
   "h": "2dda44",
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 8,
    "tricks": 4,
    "boss": 15,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "inst5",
   "subj": "inst",
   "num": 5,
   "file": "lec/inst-05.js",
   "title": "Computed tomography components",
   "slides": 53,
   "secs": 20,
   "quiz": 10,
   "recall": 20,
   "bytes": 64961,
   "h": "01a1e9",
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 20,
    "tricks": 4,
    "boss": 2,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "mri3",
   "subj": "mri",
   "num": 3,
   "file": "lec/mri-03.js",
   "title": "Pulse sequences mechanisms",
   "slides": 26,
   "secs": 7,
   "quiz": 10,
   "recall": 17,
   "bytes": 67913,
   "h": "fdf79e",
   "packs": [
    "figs_lec_mri3.js",
    "figs_felt_photo.js",
    "figs_felt_mri-03.js"
   ],
   "surfaces": {
    "file": 1,
    "packs": 3,
    "scripts": 0,
    "review": 8,
    "tricks": 4,
    "boss": 13,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "mri4",
   "subj": "mri",
   "num": 4,
   "file": "lec/mri-04.js",
   "title": "MRI artifact",
   "slides": 31,
   "secs": 11,
   "quiz": 10,
   "recall": 13,
   "bytes": 38325,
   "h": "ca5af1",
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 11,
    "tricks": 4,
    "boss": 11,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  },
  {
   "id": "mri5",
   "subj": "mri",
   "num": 5,
   "file": "lec/mri-05.js",
   "title": "MRI principle of image production",
   "slides": 29,
   "secs": 11,
   "quiz": 10,
   "recall": 13,
   "bytes": 38717,
   "h": "117281",
   "packs": [],
   "surfaces": {
    "file": 1,
    "packs": 0,
    "scripts": 0,
    "review": 11,
    "tricks": 4,
    "boss": 12,
    "tables": 0,
    "captions": 0,
    "pageobj": 0,
    "colour": 1
   }
  }
 ]
};
