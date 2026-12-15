/* Unified Notes shape for my-3go: one short summary, ordered bullets, and the numbers an exam asks for.
   Written only from each lecture own deck, in English, keeping the slides own technical terms. */
window.NU = window.NU || {};
Object.assign(window.NU, {
  mri1: {
    s: "What MRI is and where its signal comes from: magnets and radio waves instead of X-rays, the tesla, why water matters, the hydrogen proton, alignment in B0 and the precessional frequency.",
    b: [
      "MRI lets us see inside the body using magnets and radio waves rather than X-rays: a strong magnetic field changes the spin of atoms in the body, radio signals detect those tiny changes, and a computer turns the information into images of soft tissue from brain to blood vessels.",
      "NMR was first observed in the late 1930s, but medical applications were not found until the 1970s.",
      "In 1973 Paul Lauterbur showed that NMR could produce images by varying the strength of the magnetic field, which varied the signals from different atoms, and building a picture from those differences.",
      "The scanner is essentially a giant magnet, and its strength is measured in tesla; most hospital and research scanners run at 1.5 or 3 T.",
      "The Earth's magnetic field is about 0.00006 T, so a 3 T scanner is roughly 60,000 times stronger than the Earth's field.",
      "MRI measures how much water different tissues contain, maps where that water is and generates the image from it, and the body is about 65% water so there is plenty of signal.",
      "Water is two hydrogen atoms and one oxygen, and the hydrogen is the part that matters: its nucleus is a single proton with one positive charge, spinning on its axis, and a spinning charge acts like a tiny magnet.",
      "In a strong field the randomly spinning protons change behaviour: like a compass needle lining up with the Earth's field, their axes realign with the scanner's field, B0, and the protons do not physically move, only their axes turn.",
      "Some protons align parallel to the field and slightly fewer antiparallel.",
      "B0 sets not only the alignment but how fast the protons spin, the precessional frequency, and the stronger the field the faster they spin.",
      "Key terms: B0 is the main magnetic field, the precessional frequency is the rate at which protons spin in it, RF is the radio frequency pulse used to tip on-resonance protons away from B0, and on resonance means having the same frequency."
    ],
    n: [
      ["1.5 or 3 T", "field strength of most hospital and research scanners"],
      ["0.00006 T", "the Earth's magnetic field"],
      ["~60,000x", "how much stronger 3 T is than the Earth's field"],
      ["~65%", "water content of the body, the source of signal"],
      ["1973", "Lauterbur shows NMR can produce images"],
      ["late 1930s", "NMR first observed"]
    ]
  }
});
