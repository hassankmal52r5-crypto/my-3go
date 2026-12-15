/* tapfig.js - the drawn figures, part by part (15 Dec)
   Each entry is keyed by the figure's FIGDATA key and lists the parts of that drawing as
   rectangles in percent of the image box: [left, top, width, height]. A tap on a part shows its
   name and the job it does. The lines are written from the lecture's own text; where the lecture
   does not explain something the line says what it is and where it comes from rather than making
   up a reason. Later entries are drawn on top of earlier ones, so a small part can sit inside a
   bigger one. */
window.TAPPARTS = {
  "bio1n_01.webp": { parts: [
    { n: "Atomic level", j: "Elements are the body's building blocks: O, C, H and N alone make up over 95% of body mass, and adding Na, K, P, Cl, Ca, Mg and S takes it past 99.5%.", r: [2, 6, 19, 85] },
    { n: "Molecular level", j: "Body compounds fall into five groups: lipids, water, proteins, carbohydrates (glycogen) and minerals. Water alone is up to 60% of the adult body.", r: [22, 6, 18, 85] },
    { n: "Cellular level", j: "More than 10 to the 18 cells, bathed in extracellular fluid and held by a framework of extracellular solids; the intracellular compartment is where most metabolic processes happen.", r: [41, 6, 18, 85] },
    { n: "Tissue-system level", j: "The main components: adipose tissue, skeletal muscle, bone, visceral organs and brain.", r: [60, 6, 18, 85] },
    { n: "Whole body", j: "The last of the five levels. Radiation damage at a lower level shows itself at the levels above it.", r: [79, 6, 20, 85] }
  ] },
  "bio1n_02.webp": { parts: [
    { n: "Nucleus", j: "Holds most of the genetic information in chromosomes, and controls the cell by arranging gene expression while keeping the genes intact.", r: [33, 7, 20, 29] },
    { n: "Nucleolus", j: "The centre of the nucleus, where protein and ribosomes are synthesised.", r: [40, 17, 12, 14] },
    { n: "Smooth endoplasmic reticulum", j: "Channels between the cell membrane and the nuclear membrane; it circulates nutrition through the cytoplasm and synthesises lipids and steroid hormones.", r: [17, 28, 20, 28] },
    { n: "Rough endoplasmic reticulum", j: "The same channels with ribosomes attached, so they carry the protein made on them.", r: [54, 12, 19, 26] },
    { n: "Golgi apparatus", j: "Tubes and saccules close to the nucleus; it stores, secretes and packs the proteins the cell exports.", r: [58, 44, 21, 25] },
    { n: "Mitochondrion", j: "The cell's energy unit, 2-3 micrometres long and 0.5 wide; it releases energy by breaking the chemical bonds of organic molecules.", r: [20, 47, 18, 16] },
    { n: "Lysosome", j: "A round sac of hydrolytic enzymes that digests and clears excessive or harmful structures inside the cell.", r: [28, 66, 9, 10] },
    { n: "Centrosome", j: "Tubes that form the spindle fibres at division; the spindle is what pulls the chromatids to the poles.", r: [42, 59, 13, 18] },
    { n: "Ribosomes", j: "65% RNA and 35% protein; they synthesise protein, sitting on the rough ER and loose in the cytoplasm.", r: [56, 69, 11, 8] },
    { n: "Cytoplasm", j: "The semifluid material between the membrane and the nucleus, where all the cell's vital events happen.", r: [64, 60, 13, 13] },
    { n: "Cell membrane", j: "The covering around the cell that separates its inside from the outside.", r: [56, 79, 14, 7] }
  ] },
  "bio1n_03.webp": { parts: [
    { n: "Nuclear envelope", j: "The covering around the nucleus, with pores and ribosomes stuck to it.", r: [62, 9, 11, 78] },
    { n: "Outer membrane", j: "The outer membrane of the nuclear envelope, with ribosomes attached to it.", r: [64, 13, 7, 7] },
    { n: "Inner membrane", j: "The inner membrane next to the nucleus, with a small space between it and the outer one.", r: [66, 21, 7, 8] },
    { n: "Nuclear pore", j: "Openings in the envelope that control what passes between the nucleus and the cytoplasm.", r: [16, 58, 10, 10] },
    { n: "Ribosomes on the envelope", j: "Ribosomes on the outer nuclear membrane, making the protein that is exported from the cell.", r: [15, 9, 13, 27] },
    { n: "Nucleolus", j: "The centre of the nucleus: it makes protein and ribosomes, disappears in prophase and reappears in telophase.", r: [41, 33, 16, 20] },
    { n: "Nucleoplasm", j: "The medium filling the nucleus between the chromatin, containing proteins and ions.", r: [63, 44, 13, 13] },
    { n: "Heterochromatin", j: "The dark condensed part of the chromatin as drawn; chromatin is DNA with protein and becomes chromosomes at division.", r: [60, 56, 13, 12] },
    { n: "Euchromatin", j: "The open, dispersed part of the chromatin, drawn as light threads.", r: [53, 65, 14, 13] }
  ] },
  "bio1n_04.webp": { parts: [
    { n: "Sister chromatid (left)", j: "One of two identical copies of the chromosome after replication; they stay joined at the centromere until anaphase.", r: [30, 9, 16, 50] },
    { n: "Sister chromatid (right)", j: "The second copy; together the two make up the single chromosome.", r: [55, 9, 15, 50] },
    { n: "Centromere", j: "The point that holds the two chromatids together, and where the spindle fibres attach to pull them to the poles.", r: [44, 40, 12, 11] },
    { n: "Short arm (p)", j: "The part above the centromere; the whole chromosome runs from 0.2 to 20 micrometres as marked on the drawing.", r: [56, 13, 15, 22] },
    { n: "Long arm (q)", j: "The part below the centromere; the two arms together give the chromosome its shape.", r: [57, 52, 15, 34] }
  ] },
  "bio1n_05.webp": { parts: [
    { n: "1 · DNA", j: "Two twisted strands: the DNA itself, the first level of packing.", r: [2, 4, 14, 79] },
    { n: "2 · DNA + protein", j: "DNA winds around proteins (histones), and the two together form chromatin.", r: [19, 4, 15, 79] },
    { n: "3 · Chromatin", j: "The coiled thread: DNA with protein, the form the chromosome takes through most of the cell cycle.", r: [38, 4, 17, 79] },
    { n: "4 · Chromatid", j: "The chromatin condenses further and replicates, giving two sister chromatids joined together.", r: [59, 4, 16, 79] },
    { n: "5 · Chromosome", j: "The final condensed form at division: two chromatids joined at the centromere.", r: [79, 4, 19, 79] }
  ] },
  "bio1n_06.webp": { parts: [
    { n: "Pole and centrosome (left)", j: "The centrosome moves to the pole and the spindle fibres start from it, as happens in prophase.", r: [17, 24, 20, 47] },
    { n: "Pole and centrosome (right)", j: "The other pole; each chromatid goes to one pole, so the result is two cells each with a full chromosome set.", r: [62, 24, 20, 47] },
    { n: "Chromosomes moving to the poles", j: "In anaphase the spindle contracts and relaxes, breaking the centromere; the sister chromatids separate and move to the poles.", r: [34, 16, 33, 56] }
  ] },
  "bio2n_01.webp": { parts: [
    { n: "Gamma rays", j: "Come from inside the nucleus when an unstable nucleus decays; shortest wavelength and highest frequency on the drawing.", r: [19, 17, 42, 9] },
    { n: "X-rays", j: "From outside the nucleus: electrons are slowed in a tungsten or gold target. Same nature as gamma, and only the way they are produced differs.", r: [19, 27, 42, 9] },
    { n: "Ultraviolet", j: "Longer wavelength than X-rays, so lower photon energy, and it falls outside the ionizing group.", r: [19, 39, 42, 9] },
    { n: "Visible light", j: "The energies the eye responds to; its photon energy is tiny compared with X-rays.", r: [19, 50, 42, 9] },
    { n: "Infrared (heat)", j: "Longer wavelength and lower photon energy; it is felt as heat.", r: [19, 61, 42, 9] },
    { n: "Microwave", j: "Very low photon energy, not able to ionize atoms.", r: [19, 72, 42, 9] },
    { n: "Radio waves", j: "Longest wavelength and lowest photon energy, travelling at the same speed c as gamma rays.", r: [19, 82, 42, 10] },
    { n: "The three arrows", j: "Wavelength falls while frequency and photon energy rise together: E = hv, and wavelength = 12.4 / E when E is in keV and wavelength in angstroms.", r: [70, 10, 28, 66] }
  ] },
  "bio2n_02.webp": { parts: [
    { n: "The axes", j: "Cells on the vertical axis, dose on the horizontal. The plot shows the trade-off: more dose means fewer surviving cells and more mutations.", r: [0, 5, 7, 93] },
    { n: "Surviving cells", j: "The falling curve: the number of cells still alive drops as dose rises, because a cell's repair capacity is limited.", r: [5, 8, 24, 46] },
    { n: "Live but transformed cells", j: "The yellow bell-shaped curve: at low doses cells stay alive, and its peak is the dose with the largest number of transformed cells that are still alive.", r: [24, 30, 42, 52] },
    { n: "Transformed cells", j: "The rising purple curve: mutation rate increases with dose, linearly with dose but not linear at low doses, as the lecture says.", r: [54, 8, 41, 60] }
  ] },
  "bio2n_03.webp": { parts: [
    { n: "Radiation", j: "The starting point: ionizing radiation injects energy into matter and breaks bonds along its path.", r: [41, 5, 28, 9] },
    { n: "DNA", j: "The most important target: the DNA carrying the information for division and growth, so damage to it affects the whole cell.", r: [43, 25, 24, 9] },
    { n: "Cell transformation", j: "If the cell does not die, the damage becomes a permanent change in its behaviour.", r: [13, 44, 36, 12] },
    { n: "Mitotic cell death", j: "The other route: the cell dies at division, and a double-strand break commonly causes it.", r: [60, 44, 37, 12] },
    { n: "Genetic damage", j: "A change in the genes that is passed on to the cells that follow.", r: [2, 67, 30, 11] },
    { n: "Malignant transformation", j: "The cell loses control and starts dividing without restraint: the step before cancer.", r: [34, 67, 33, 11] },
    { n: "Cancer", j: "The end result if malignant transformation continues. The lecture notes that most damage is repaired and only sometimes does transformation happen.", r: [38, 86, 26, 10] }
  ] },
  "bio2n_04.webp": { parts: [
    { n: "Direct effect (a)", j: "The photon ionizes atoms of the DNA itself, by photoelectric or Compton interaction, breaking one or both strands; this dominates with high-LET radiation.", r: [20, 20, 58, 25] },
    { n: "Single-strand break (b)", j: "One strand broken: the cell usually repairs it, so it rarely kills.", r: [3, 50, 47, 33] },
    { n: "Double-strand break (c)", j: "Both strands broken at the same place: this is what commonly kills the cell, because repair is difficult.", r: [52, 50, 46, 35] }
  ] },
  "bio2n_05.webp": { parts: [
    { n: "DNA", j: "The target: the lecture says only a quarter to a third of the damage is direct, and the rest is indirect through free radicals.", r: [7, 3, 21, 93] },
    { n: "Site of damage", j: "The point of damage on the strand: free radicals hit the DNA and break it.", r: [15, 40, 12, 17] },
    { n: "OH•", j: "The hydroxyl radical: electrically neutral with an unpaired electron, highly reactive, and living only 10 to the minus 10 seconds.", r: [43, 37, 14, 9] },
    { n: "H•", j: "The hydrogen radical: the same short life, which is why it joins oxygen to form the longer-lived HO2.", r: [43, 57, 13, 9] },
    { n: "Water H2O", j: "The source: the body is about 70% water, so most radicals come from radiolysis of water.", r: [58, 43, 21, 24] },
    { n: "Photon", j: "The photon gives its energy to water and ionizes it: H2O to H2O+ plus e-, and the free radical chain starts there.", r: [70, 20, 25, 24] }
  ] },
  "bio2n_06.webp": { parts: [
    { n: "DNA", j: "The same target: indirect damage through the products of water radiolysis.", r: [12, 2, 19, 96] },
    { n: "Damage sites", j: "The yellow stars on the strand: the break points the radicals reached.", r: [11, 13, 14, 67] },
    { n: "Water H2O", j: "The source: radiolysis of water generates every product shown on the left.", r: [66, 40, 14, 12] },
    { n: "Electron e-", j: "The electron released when water is ionized, the first product in the chain.", r: [40, 41, 11, 10] },
    { n: "H2O2", j: "Hydrogen peroxide: formed more with high-LET radiation such as alpha, and living 10 to the minus 5 seconds, longer than the simple radicals.", r: [42, 12, 17, 12] },
    { n: "Oxygen radical", j: "Also a product of water radiolysis; it takes part in oxidizing the medium around the cell.", r: [43, 71, 12, 12] }
  ] },
  "bio3n_04.webp": { parts: [
    { n: "Peak of the curve", j: "Highest RBE at an LET of about 100 keV per micrometre: the ionization there is enough to kill the cell without waste.", r: [38, 13, 23, 18] },
    { n: "Left side (low LET)", j: "As LET rises the same dose does more damage, so RBE rises. RBE = dose of 250 kV X-rays divided by the test dose for the same effect.", r: [5, 55, 24, 30] },
    { n: "Beyond 100 keV/um (overkill)", j: "Above 100 keV per micrometre RBE falls: ionization density exceeds what is needed to inactivate the cell, so the extra dose is wasted. That is the overkill effect.", r: [64, 40, 29, 38] },
    { n: "Dashed line at 100 keV/um", j: "Marks the LET of maximum biological effectiveness, the reference for the whole drawing.", r: [48, 12, 7, 72] }
  ] },
  "bio3n_05.webp": { parts: [
    { n: "Physical stage (10 to the minus 15 s)", j: "The incoming photon gives its energy to electrons in about 10 to the minus 15 seconds, the fastest stage of the chain.", r: [7, 2, 85, 16] },
    { n: "First chemical stage (10 to the minus 10 s)", j: "A fast electron or positron is formed and ionizes the water around it within about 10 to the minus 10 seconds.", r: [7, 19, 85, 16] },
    { n: "Second chemical stage (10 to the minus 5 s)", j: "Free radicals form and react with each other within about 10 to the minus 5 seconds, such as H2O2, which lives 10 to the minus 5 seconds.", r: [7, 36, 85, 16] },
    { n: "Biological stage (minutes to years)", j: "Biological damage shows over a long span: minutes, months or years, depending on the cell and tissue.", r: [7, 52, 85, 16] },
    { n: "DNA break", j: "The end of the chemical chain: a break in the DNA is the damage that reaches the cell.", r: [7, 69, 85, 13] },
    { n: "Biological effect", j: "The final outcome: cell death or transformation, and this is what W_R and RBE are measured against.", r: [8, 86, 85, 11] }
  ] },
  "bio3n_07.webp": { parts: [
    { n: "Functional subunits in series", j: "Serial organs such as spinal cord, oesophagus and rectum: their subunits sit one after another in a chain.", r: [18, 9, 14, 79] },
    { n: "Radiation", j: "Radiation hits a single subunit, and in a serial organ that is more serious than in a parallel one.", r: [4, 31, 16, 34] },
    { n: "Damaged subunit", j: "Critical damage to one subunit is enough to disable the whole organ, because the subunits are in series.", r: [18, 42, 14, 17] },
    { n: "Result: the organ fails", j: "The chain is broken at the damaged subunit, so the whole organ stops working.", r: [64, 10, 14, 79] }
  ] },
  "bio3n_08.webp": { parts: [
    { n: "Healthy subunits", j: "Parallel organs such as lung, liver and myocardium: each subunit works on its own.", r: [16, 15, 25, 72] },
    { n: "Radiation", j: "Radiation hits one column, and the effect on the organ depends on how many subunits are left intact.", r: [4, 24, 17, 29] },
    { n: "Damaged subunit", j: "Critical damage to one subunit affects only that unit, and the organ carries on with the rest.", r: [20, 15, 10, 71] },
    { n: "Organ still working", j: "The other subunits are intact, so the organ still does its job. That is why parallel organs tolerate a larger dose.", r: [59, 11, 33, 80] }
  ] },
  "np1_7.webp": { parts: [
    { n: "Radio waves", j: "Longest wavelength and lowest energy in the spectrum, and not ionizing.", r: [18, 2, 64, 13] },
    { n: "Microwave", j: "Shorter than radio and longer than infrared, also not ionizing.", r: [18, 16, 64, 13] },
    { n: "Infrared", j: "Heat radiation with less energy than visible light, so it cannot ionize atoms.", r: [18, 29, 64, 13] },
    { n: "Visible light", j: "The part the eye sees; medium energy, and it does not ionize tissue.", r: [18, 42, 64, 13] },
    { n: "Ultraviolet", j: "More energy than visible light; it can ionize and damage skin and the lens of the eye.", r: [18, 56, 64, 13] },
    { n: "X-rays", j: "Ionizing radiation of short wavelength, produced outside the nucleus by the electron cloud.", r: [18, 70, 64, 13] },
    { n: "Gamma rays", j: "Highest energy and shortest wavelength, produced in the nucleus, and the rays used in nuclear medicine imaging.", r: [18, 84, 64, 13] }
  ] },
  "np1_9.webp": { parts: [
    { n: "Distance 2d", j: "Twice as far, the same photons spread over four times the area.", r: [6, 80, 84, 10] },
    { n: "Distance d", j: "At distance d the radiation passes through area A.", r: [6, 68, 36, 10] },
    { n: "Area 4A", j: "Area times four, since 2 squared, so intensity falls to a quarter: intensity is inversely proportional to the square of distance.", r: [82, 20, 14, 61] },
    { n: "Area A", j: "The same photons over a small area, so the density is higher.", r: [40, 36, 7, 28] },
    { n: "Source", j: "A point source radiating equally in all directions.", r: [3, 42, 9, 12] }
  ] },
  "np1_16.webp": { parts: [
    { n: "Hydrogen-1 (protium)", j: "One proton and no neutron: the lightest isotope of hydrogen.", r: [2, 1, 30, 36] },
    { n: "Hydrogen-2 (deuterium)", j: "One proton and one neutron; the chemistry is exactly that of hydrogen, only the nucleus differs.", r: [34, 1, 29, 36] },
    { n: "Hydrogen-3 (tritium)", j: "One proton and two neutrons; the extra neutron makes it unstable and a beta emitter.", r: [68, 1, 30, 36] },
    { n: "Proton", j: "Charge +1, and about 1836 times the electron mass.", r: [24, 43, 12, 8] },
    { n: "Neutron", j: "No charge, with a mass close to the proton's, about 1839 electron masses.", r: [45, 43, 13, 8] }
  ] },
  "np1_21.webp": { parts: [
    { n: "Decay curve", j: "Decay is exponential: activity falls by the same proportion in each half-life, not in a straight line.", r: [13, 10, 70, 67] },
    { n: "Start at 100%", j: "Before any decay: all the nuclei are present and activity is 100%.", r: [11, 10, 7, 7] },
    { n: "After one half-life: 50%", j: "Only half the nuclei are left.", r: [28, 44, 7, 7] },
    { n: "After two: 25%", j: "Half of what was left, which is a quarter of the original.", r: [46, 60, 7, 7] },
    { n: "After three: 12.5%", j: "One eighth of the original, and the value approaches zero without reaching it.", r: [64, 70, 7, 7] },
    { n: "Vertical axis", j: "Activity as a percentage of the initial activity.", r: [1, 16, 7, 55] },
    { n: "Horizontal axis", j: "The number of half-lives elapsed.", r: [45, 91, 16, 7] }
  ] },
  "np2_6.webp": { parts: [
    { n: "Parent nucleus", j: "A heavy nucleus with a large mass and atomic number.", r: [2, 3, 37, 80] },
    { n: "Alpha particle", j: "Two protons plus two neutrons, a helium nucleus; heavy and charged, so its range in tissue is very short.", r: [45, 35, 10, 17] },
    { n: "Daughter nucleus", j: "Mass falls by 4 and atomic number by 2, as uranium-238 goes to thorium-234.", r: [69, 5, 30, 78] }
  ] },
  "np2_11.webp": { parts: [
    { n: "Parent nucleus", j: "A nucleus with more neutrons than it needs for stability.", r: [2, 2, 35, 79] },
    { n: "Beta particle", j: "A neutron turns into a proton and an electron plus an antineutrino are emitted; the energy is shared between them.", r: [38, 33, 17, 28] },
    { n: "Daughter nucleus", j: "Mass number A stays the same and the atomic number rises by 1 (Z+1), so the element changes.", r: [66, 2, 33, 79] }
  ] },
  "np2_23.webp": { parts: [
    { n: "511 keV photon (top)", j: "The electron rest energy is 0.511 MeV, and each photon takes half the annihilation energy.", r: [15, 4, 30, 37] },
    { n: "511 keV photon (bottom)", j: "The second photon has the same energy and travels the opposite way; detecting both together is the coincidence.", r: [52, 54, 36, 45] },
    { n: "Positron", j: "A positive electron, emitted by a nucleus with excess protons.", r: [2, 42, 19, 11] },
    { n: "Electron", j: "An ordinary electron in tissue; the positron loses energy and meets it.", r: [77, 42, 22, 11] },
    { n: "Annihilation point", j: "The mass of the two particles becomes energy in the form of two photons.", r: [43, 42, 10, 15] },
    { n: "180 degree angle", j: "The two photons leave in almost opposite directions, and that is the signature of PET.", r: [45, 33, 13, 14] }
  ] },
  "np2_33.webp": { parts: [
    { n: "Uranium-238", j: "The start of the series, half-life 4.5 billion years, decaying by alpha.", r: [1, 5, 21, 30] },
    { n: "Thorium-234", j: "The alpha daughter: mass down by 4 and atomic number down by 2.", r: [27, 5, 20, 30] },
    { n: "Protactinium-234", j: "From beta decay: same mass, atomic number up by 1.", r: [53, 5, 20, 30] },
    { n: "Uranium-234", j: "After another beta, and the series continues.", r: [79, 5, 20, 30] },
    { n: "Thorium-230", j: "Every alpha decay drops the mass by 4 and the atomic number by 2.", r: [79, 63, 20, 30] },
    { n: "Radium-226", j: "Half-life about 1600 years, decaying by alpha to radon.", r: [53, 63, 20, 30] },
    { n: "Radon-222", j: "A noble gas, dangerous because it is breathed in, and a large source of natural dose.", r: [27, 63, 20, 30] },
    { n: "Lead-206", j: "The end of the series: a stable isotope, and decay stops here.", r: [1, 63, 21, 30] }
  ] },
  "np2_35.webp": { parts: [
    { n: "K shell", j: "The nucleus captures an electron from the K shell when the decay energy is below 1022 keV.", r: [1, 6, 33, 85] },
    { n: "Ejected electron", j: "An Auger electron, which carries the excess energy instead of an X-ray.", r: [24, 8, 7, 12] },
    { n: "L shell", j: "An electron from the L shell drops down to fill the vacancy in K.", r: [35, 30, 21, 58] },
    { n: "Characteristic X-ray", j: "The energy difference between the shells leaves as a characteristic X-ray, the signature of electron capture.", r: [79, 35, 20, 16] }
  ] },
  "np3_22.webp": { parts: [
    { n: "The body", j: "The dose to the target organ comes from activity accumulated in another organ inside the same body.", r: [23, 2, 53, 95] },
    { n: "Source organ", j: "The organ holding the accumulated activity, such as liver loaded with technetium-99m sulphur colloid.", r: [37, 30, 17, 11] },
    { n: "Radiation path", j: "The radiation travels from source to target, and the dose depends on distance and absorption.", r: [44, 35, 13, 9] },
    { n: "Target organ", j: "It receives dose from the source: D = accumulated activity times the S factor.", r: [53, 38, 9, 9] }
  ] },
  "np4_6.webp": { parts: [
    { n: "All atoms radioactive", j: "At the start nothing has decayed, so activity is at its maximum.", r: [1, 29, 18, 47] },
    { n: "Some have decayed", j: "With time some atoms decay into the stable isotope, shown in grey.", r: [23, 29, 17, 47] },
    { n: "Most have decayed", j: "The process is random and continues, but the remaining nuclei steadily fall.", r: [44, 29, 17, 47] },
    { n: "Activity curve", j: "Activity falls exponentially with time and approaches zero without reaching it.", r: [66, 11, 25, 73] },
    { n: "Vertical axis", j: "Activity: the number of decays per second.", r: [58, 25, 8, 55] },
    { n: "Horizontal axis", j: "Time.", r: [74, 82, 12, 11] }
  ] },
  "np5_8.webp": { parts: [
    { n: "Lead shield", j: "Blocks molybdenum and technetium radiation from the person working the generator.", r: [5, 23, 43, 55] },
    { n: "Saline eluent", j: "The eluent passes through the column and carries the daughter technetium with it.", r: [15, 2, 26, 17] },
    { n: "Alumina column", j: "Acidic alumina (Al2O3) with the molybdenum-99 chemically bound to it.", r: [25, 34, 14, 36] },
    { n: "Eluted daughter", j: "Technetium-99m ready for injection; the chemical difference is what separates daughter from parent.", r: [14, 83, 26, 16] }
  ] },
  "np5_16.webp": { parts: [
    { n: "Molybdenum-99", j: "The parent: half-life 67 hours, and it sets the useful life of the whole generator.", r: [1, 9, 31, 7] },
    { n: "Beta decay", j: "Molybdenum becomes technetium-99m in its excited state.", r: [28, 11, 22, 34] },
    { n: "Technetium-99m", j: "The metastable state: half-life 6 hours, long enough to prepare and short enough for the patient.", r: [47, 41, 31, 7] },
    { n: "140 keV gamma", j: "The energy the camera images with, emitted in about 90% of technetium decays.", r: [60, 43, 9, 41] },
    { n: "Technetium-99", j: "The ground state, nearly stable and long-lived, so it gives no useful gamma for imaging.", r: [47, 87, 31, 7] }
  ] },
  "np6_2.webp": { parts: [
    { n: "Magnet pole (top)", j: "A strong magnetic field that bends the particle path into a circle.", r: [11, 3, 65, 22] },
    { n: "Magnet pole (bottom)", j: "The second pole completes the field between them.", r: [11, 71, 65, 23] },
    { n: "Dee", j: "A hollow half circle; an alternating voltage between the two dees adds energy on each turn.", r: [14, 29, 30, 38] },
    { n: "Second dee", j: "The particle crosses the gap between the dees and is accelerated each time.", r: [50, 29, 27, 38] },
    { n: "Spiral path", j: "The radius grows with each turn because the speed rises while the field stays fixed.", r: [28, 34, 41, 31] },
    { n: "Ion source", j: "Protons or deuterons start here at the centre of the cyclotron.", r: [41, 43, 8, 7] }
  ] },
  "np6_6.webp": { parts: [
    { n: "Dee", j: "A hollow conducting half circle; the particle is accelerated in the gap between the dees.", r: [15, 15, 30, 58] },
    { n: "Second dee", j: "The opposite dee; the radiofrequency voltage flips between them on each turn.", r: [51, 15, 29, 58] },
    { n: "Spiral path", j: "The circle grows with each turn, and the magnetic field is what bends it.", r: [21, 20, 55, 35] },
    { n: "Ion source", j: "The starting point at the centre where charged particles come from.", r: [45, 44, 6, 6] },
    { n: "Magnetic field", j: "The cross symbol means the field points into the page, perpendicular to the plane of motion.", r: [80, 3, 11, 10] },
    { n: "Radiofrequency oscillator", j: "Feeds the dees with a high-frequency alternating voltage so the particles gain energy each turn.", r: [35, 87, 26, 11] }
  ] },
  "np6_7.webp": { parts: [
    { n: "North pole", j: "The magnetic pole above the dees.", r: [3, 3, 80, 28] },
    { n: "South pole", j: "The opposite pole below the dees; the field between them controls the path.", r: [3, 67, 80, 29] },
    { n: "The two dees", j: "Two hollow discs with the accelerating gap between them.", r: [8, 39, 71, 24] },
    { n: "Ion source", j: "Feeds charged particles into the cyclotron from the centre.", r: [41, 47, 6, 5] }
  ] },
  "np7_16.webp": { parts: [
    { n: "Collimator", j: "A lead plate with small holes that passes only rays travelling straight at the crystal.", r: [14, 37, 50, 13] },
    { n: "Sodium iodide crystal", j: "Turns gamma into light, and its thickness is matched to the 140 keV gamma of technetium.", r: [14, 30, 50, 8] },
    { n: "Photomultiplier tubes", j: "Turn the light into an electrical pulse and amplify the signal.", r: [15, 16, 48, 13] },
    { n: "Electronics", j: "The position circuits for X and Y and the pulse height analyser, which rejects pulses outside the energy peak.", r: [13, 6, 51, 10] },
    { n: "Computer", j: "Builds the image from the position signals, processes it and displays it.", r: [78, 14, 21, 30] },
    { n: "Patient", j: "The injected tracer emits gamma from the target organ.", r: [3, 70, 93, 23] },
    { n: "Gamma rays", j: "Rays leaving straight pass the collimator, while oblique ones are absorbed in the lead.", r: [29, 51, 21, 17] }
  ] },
  "np7_38.webp": { parts: [
    { n: "Radiation symbol", j: "The trefoil, the international sign warning of a radiation source or a controlled area.", r: [11, 8, 78, 70] },
    { n: "Warning wording", j: "The sign is placed at the entrance to the area so it warns before entry, not after.", r: [15, 82, 71, 11] }
  ] },
  "np8_6.webp": { parts: [
    { n: "Crystal and photomultiplier", j: "Gamma becomes light in the crystal, and the tubes turn it into an electrical pulse.", r: [2, 2, 75, 13] },
    { n: "Position signals", j: "+X, -X, +Y and -Y locate the flash within the crystal.", r: [2, 23, 74, 13] },
    { n: "Summing circuit", j: "Adds the four signals and produces the Z pulse, which carries the brightness of the flash.", r: [3, 45, 73, 13] },
    { n: "Pulse height analyser", j: "Passes only pulses inside the energy peak, removing scatter and noise.", r: [10, 67, 59, 12] },
    { n: "Z pulse (unblank)", j: "Opens the display for the moment of the flash so the dot is drawn.", r: [77, 56, 20, 20] },
    { n: "Display", j: "Dot position is flash position, and dot brightness is pulse height.", r: [10, 87, 59, 12] }
  ] },
  "np8_19.webp": { parts: [
    { n: "Sodium iodide crystal", j: "The image forms on it, and it is inverted.", r: [2, 12, 57, 10] },
    { n: "Inverted image", j: "Rays pass a small hole and cross beyond it, so the image comes out inverted.", r: [27, 4, 8, 17] },
    { n: "Pinhole aperture", j: "Acts like a lens: each point in the body sends a narrow beam through the hole.", r: [28, 49, 6, 7] },
    { n: "Lead collimator", j: "A lead cone that blocks every ray except those through the hole.", r: [12, 52, 37, 21] },
    { n: "Point source", j: "Magnification depends on the ratio of source-to-hole distance to hole-to-crystal distance.", r: [26, 91, 9, 8] }
  ] },
  "np9_8.webp": { parts: [
    { n: "Photomultiplier tube", j: "Takes the crystal flash and converts it into an electrical pulse.", r: [31, 2, 30, 33] },
    { n: "Scintillation crystal", j: "Absorbs gamma and gives a light flash with a photon count proportional to the energy.", r: [26, 32, 40, 16] },
    { n: "Light flashes", j: "The flash is what carries the energy from the crystal to the tubes.", r: [31, 38, 27, 9] },
    { n: "Gamma rays", j: "The gamma leaving the organ is what reaches the crystal.", r: [35, 49, 20, 21] },
    { n: "Radiotracer", j: "The injection: the tracer circulates in the blood and concentrates in the organ, which then emits gamma.", r: [18, 71, 17, 9] },
    { n: "Animal", j: "The organ holding the tracer is what emits; the rest is background.", r: [26, 73, 47, 26] }
  ] },
  "np10_4.webp": { parts: [
    { n: "Crystal elements", j: "The crystal is cut into small squares, and each square locates the photon more precisely.", r: [20, 4, 37, 82] },
    { n: "Photomultiplier tubes", j: "A few tubes see the whole crystal, and the position is worked out from how the light is shared between them.", r: [58, 8, 36, 81] },
    { n: "Gamma rays", j: "The photon enters the crystal and makes a flash in the square it meets.", r: [2, 21, 16, 36] }
  ] },
  "np10_7.webp": { parts: [
    { n: "Detector ring", j: "A ring of detectors around the patient catches the two back-to-back photons at the same instant.", r: [22, 13, 21, 80] },
    { n: "Patient", j: "The positron-emitting tracer is in the body, and annihilation happens inside the tissue.", r: [2, 48, 21, 38] },
    { n: "Coincidence processing", j: "The circuit accepts only the two pulses that arrive together, which defines the line of annihilation.", r: [48, 41, 14, 26] },
    { n: "Sinogram", j: "The projections from every angle collected before reconstruction.", r: [65, 43, 11, 23] },
    { n: "Image reconstruction", j: "The computer rebuilds the tomographic image from the sinogram.", r: [80, 27, 18, 54] }
  ] },
  "np12_3.webp": { parts: [
    { n: "Alpha", j: "Heavy and charged, so it stops at paper or skin; its range is the shortest of all.", r: [3, 10, 12, 22] },
    { n: "Beta", j: "Its range in tissue is millimetres, so it stops at plastic or acrylic.", r: [5, 37, 9, 16] },
    { n: "Gamma and X-rays", j: "Photons with no charge, so they need lead or concrete to attenuate them.", r: [2, 60, 20, 13] },
    { n: "Neutrons", j: "Neutral, so they need a hydrogen-rich material such as concrete to slow them down.", r: [5, 82, 9, 15] },
    { n: "Paper", j: "Absorbs alpha only.", r: [34, 2, 12, 95] },
    { n: "Plastic", j: "Absorbs beta, and what is left carries on to the next layer.", r: [48, 2, 11, 95] },
    { n: "Lead", j: "Absorbs gamma and X-rays, while alpha and beta have already stopped before it.", r: [64, 2, 9, 95] },
    { n: "Concrete", j: "Absorbs neutrons, and needs a good thickness for gamma.", r: [77, 2, 22, 95] }
  ] },
  "ct1n_02.webp": { parts: [
    { n: "X-ray tube", j: "The source is outside the patient, and the beam crosses the whole body in one line.", r: [33, 2, 13, 10] },
    { n: "The body", j: "The beam passes through it: here a square, a circle and a triangle at different depths.", r: [23, 42, 50, 26] },
    { n: "The lesion", j: "A circle in the middle of the body, whose depth cannot be told from the image alone.", r: [45, 52, 8, 10] },
    { n: "Film (plain radiograph)", j: "All three shadows land on top of each other in one picture, with no telling which is in front: the superimposition CT removes.", r: [14, 78, 66, 18] }
  ] },
  "ct1n_03.webp": { parts: [
    { n: "Many angles", j: "The same slice is imaged from hundreds of directions, not from one.", r: [3, 12, 40, 72] },
    { n: "The slice", j: "A thin section of the body is imaged, and what lies above and below it is taken out of the picture.", r: [38, 36, 14, 25] },
    { n: "Detector", j: "Reads the transmitted beam intensity at each angle, and each reading is one projection.", r: [86, 20, 5, 55] }
  ] },
  "ct1n_04.webp": { parts: [
    { n: "X-ray tube", j: "Rotates 360 degrees around the thin slice.", r: [3, 38, 21, 18] },
    { n: "Patient", j: "Attenuation happens inside the body: each tissue takes its share of the beam according to atomic number and density.", r: [46, 18, 18, 62] },
    { n: "Detector row", j: "Measures the beam after the patient; one projection alone is not enough, which is why many angles are recorded.", r: [92, 8, 4, 72] }
  ] },
  "ct1n_05.webp": { parts: [
    { n: "Tube (position 1)", j: "Starts at one side, while the film moves the opposite way at the same moment.", r: [20, 12, 10, 12] },
    { n: "Tube (position 2)", j: "Motion continues about a fulcrum, so tube and film travel in opposite directions.", r: [45, 12, 10, 12] },
    { n: "Patient", j: "The layer at the fulcrum stays sharp while the rest blurs away.", r: [8, 44, 68, 10] },
    { n: "Film (position 1)", j: "Moves against the tube, and that motion is what blurs the other layers.", r: [20, 74, 14, 5] },
    { n: "Film (position 2)", j: "The film has reached the other side, and only the focal plane is recorded sharply.", r: [40, 74, 14, 5] },
    { n: "Layers above the focal plane", j: "Anything above the focal plane comes out blurred.", r: [69, 13, 29, 15] },
    { n: "Focal plane", j: "Only the layer at the fulcrum is sharp.", r: [69, 31, 29, 15] },
    { n: "Layers below the focal plane", j: "And what lies below is blurred too. The drawback is that the blur stays superimposed and lowers contrast.", r: [69, 50, 29, 15] }
  ] },
  "ct1n_06.webp": { parts: [
    { n: "1967", j: "Hounsfield at EMI labs set out to reconstruct the inside of a closed box from X-ray readings, while working on pattern recognition.", r: [1, 30, 24, 35] },
    { n: "1971 - EMI Mark I", j: "The first head scanner, which needed a rubber water bag around the head and so was limited to the brain.", r: [25, 30, 25, 35] },
    { n: "First patient", j: "The first clinical scan at Atkinson Morley's Hospital in London with Dr James Ambrose: a woman with a suspected frontal lobe lesion, and the image showed a cystic tumour.", r: [50, 30, 24, 35] },
    { n: "1979 - Nobel", j: "The Nobel Prize in Medicine shared by Hounsfield and Cormack, neither of whom held a medical degree or a PhD.", r: [75, 30, 24, 35] }
  ] },
  "ct1n_07.webp": { parts: [
    { n: "1 - Linear", j: "The tube moves in a straight line forwards and back: the simplest movement.", r: [29, 10, 40, 19] },
    { n: "2 - Elliptical", j: "A path shaped like an ellipse around the patient.", r: [12, 32, 37, 28] },
    { n: "3 - Circular", j: "A full circle, which is what happens when tube and detector rotate 360 degrees together.", r: [51, 32, 38, 28] },
    { n: "4 - Spiral", j: "Continuous rotation with table movement, so the path becomes a helix: the basis of volumetric scanning.", r: [12, 62, 37, 28] },
    { n: "5 - Hypocycloidal", j: "A movement combining two paths at once, listed as the fifth type of tube movement.", r: [51, 62, 38, 28] }
  ] },
  "ct2n_01.webp": { parts: [
    { n: "The pixel", j: "A square in the matrix carrying one brightness value, and here only two of them are drawn.", r: [4, 35, 42, 34] },
    { n: "A single pixel", j: "A pixel has no thickness: it is an area on the image only.", r: [20, 47, 5, 5] },
    { n: "The voxel", j: "The pixel area multiplied by slice thickness: a three-dimensional block of tissue, which is what the pixel actually measures.", r: [51, 31, 42, 38] },
    { n: "Depth axis", j: "The third dimension that comes from slice thickness, and the only difference between a pixel and a voxel.", r: [92, 37, 4, 26] }
  ] },
  "ct2n_02.webp": { parts: [
    { n: "The slice", j: "A thin section of brain, with what lies above and below left out of the image.", r: [25, 2, 73, 56] },
    { n: "Column of voxels", j: "The same position in successive slices forms a column of voxels whose length is the slice thickness.", r: [41, 3, 7, 56] },
    { n: "The voxel", j: "Pixel area times slice thickness: the unit every HU value is calculated for.", r: [15, 60, 32, 28] },
    { n: "Slice thickness", j: "The third dimension of the voxel, set along the z-axis by the collimator.", r: [11, 63, 19, 19] },
    { n: "The pixel", j: "The face of the voxel shown on screen: a square with one brightness value.", r: [15, 82, 14, 6] }
  ] },
  "ct2n_03.webp": { parts: [
    { n: "Matrix A: 4 by 4", j: "Only 16 pixels across the same field of view, so the pixel is large and detail is poor.", r: [9, 32, 32, 58] },
    { n: "Sum for A", j: "4 by 4 gives 16 pixels, and with a 4 mm field of view the pixel is 4 divided by 4, which is 1 mm.", r: [9, 14, 32, 15] },
    { n: "Matrix B: 8 by 8", j: "64 pixels across the same field of view, so the pixel is smaller: better spatial resolution, but more noise and longer computation.", r: [59, 32, 32, 58] },
    { n: "Sum for B", j: "8 by 8 gives 64 pixels, and with a 4 mm field of view the pixel is 4 divided by 8, which is 0.5 mm.", r: [59, 14, 33, 15] }
  ] },
  "ct2n_04.webp": { parts: [
    { n: "HU scale", j: "From +1000 in white to -1000 in black; the eye separates only 30-40 shades of grey out of 4096 values.", r: [16, 4, 8, 88] },
    { n: "WL = +300", j: "Raising the level darkens low-value tissue such as fat and air and shows the dense tissue instead.", r: [49, 2, 23, 28] },
    { n: "WL = 0", j: "The level sits at water: the middle of black to white, with soft tissue spread across the greys.", r: [49, 33, 23, 29] },
    { n: "WL = -300", j: "Lowering the level makes the image whiter and soft tissue clearer; the width sets the contrast.", r: [49, 65, 23, 28] }
  ] },
  "ct2n_06.webp": { parts: [
    { n: "1 - Data acquisition", j: "A collimated beam crosses the slice, detectors measure what is transmitted, and the DAS digitizes the signal.", r: [2, 16, 21, 65] },
    { n: "2 - Building the 3D space", j: "Projections from every angle become a voxel matrix, with FBP or iterative reconstruction giving each pixel an attenuation value.", r: [25, 16, 21, 65] },
    { n: "3 - Display preparation", j: "HU values are mapped to grey shades by windowing, and the volume data allow MPR and 3D rendering.", r: [48, 16, 21, 65] },
    { n: "MIP and MinIP projections", j: "MIP shows the highest attenuation along each ray for vessels, and MinIP the lowest for air in the airways.", r: [74.5, 7, 23, 19] },
    { n: "Shaded surface display", j: "Draws the outer contour of bone or organ from a threshold HU you choose.", r: [74.5, 28.5, 23, 20] },
    { n: "Volume rendering", j: "Opacity and colour curves show the whole volume with depth and transparency.", r: [74.5, 50, 23, 19] },
    { n: "Virtual reality images", j: "The same volume data in an immersive view, one of the volume scanning applications in the lecture.", r: [74.5, 71, 23, 19] }
  ] },
  "ct3n_02.webp": { parts: [
    { n: "Radiation source", j: "The tube above, with a wide beam across the body.", r: [46, 4, 6, 4] },
    { n: "Bowtie filter", j: "Thicker at the edges and thinner in the middle, to even out photon intensity across the detectors and lower skin dose at the periphery.", r: [35, 14, 29, 8] },
    { n: "The body", j: "Without rotation the side nearest the tube takes a higher dose (red) and the far side a lower one (blue).", r: [33, 28, 33, 26] },
    { n: "Dose scale", j: "From blue, low dose, to red, high dose.", r: [79, 24, 6, 29] },
    { n: "Even dose", j: "With 360 degree rotation the dose spreads evenly around the body instead of concentrating on one side.", r: [32, 69, 36, 25] }
  ] },
  "ct3n_03.webp": { parts: [
    { n: "a: fan beam", j: "A thin fan in one plane with a single detector row: one slice per rotation.", r: [11, 9, 35, 32] },
    { n: "One-dimensional detector", j: "A single row of elements along z, so each rotation gives one slice.", r: [23, 39, 57, 5] },
    { n: "b: cone beam", j: "The cone opens along z as well, covering several rows at once.", r: [14, 56, 58, 25] },
    { n: "Two-dimensional detector", j: "Many rows along z, each giving a slice: the basis of multislice scanning.", r: [25, 82, 52, 9] }
  ] },
  "ct3n_04.webp": { parts: [
    { n: "X-ray tube", j: "The source of photons, and in CT it runs repeated exposures over many rotations.", r: [76, 11, 14, 16] },
    { n: "Filter", j: "Removes low energies before the beam enters the patient.", r: [67, 14, 7, 18] },
    { n: "Collimator", j: "Sets the beam width along z, which is the slice thickness, and cuts dose to neighbouring tissue and scatter.", r: [53, 18, 12, 19] },
    { n: "Beam", j: "After the collimator it is a thin fan covering only the slice wanted.", r: [4, 47, 53, 30] }
  ] },
  "ct3n_05.webp": { parts: [
    { n: "Focal spot", j: "The point the beam starts from, and where the cone begins to open.", r: [3, 40, 4, 4] },
    { n: "Pre-patient collimator", j: "Between tube and patient: sets the beam width along z before it enters the body.", r: [25, 26, 4, 33] },
    { n: "Post-patient collimator", j: "Between patient and detector: rejects scattered rays arriving at an oblique angle.", r: [74, 26, 4, 33] },
    { n: "Detector", j: "Receives the transmitted beam after the second collimator.", r: [93, 20, 4, 42] },
    { n: "Beam width", j: "The cone opens out, so the beam is wider at the second collimator than the first, and that sets collimator efficiency.", r: [6, 28.5, 88, 27] },
    { n: "FCD", j: "The distance from focal spot to the axis of rotation.", r: [4, 69, 46, 3] },
    { n: "FDD", j: "The distance from focal spot to detector, which is larger than FCD.", r: [4, 79, 91, 3] }
  ] },
  "ct3n_06.webp": { parts: [
    { n: "Entrance window", j: "The face the rays enter through.", r: [8, 6, 84, 13] },
    { n: "Xenon gas chamber", j: "Pressurised xenon ionizes as the rays pass, and each chamber is one detector element.", r: [6, 19, 17, 51] },
    { n: "Collecting electrode", j: "Collects the charge the ionization produced and turns it into an electrical signal.", r: [13, 19, 2, 50] },
    { n: "Tungsten septa", j: "Barriers between chambers that stop leakage between elements and define the detector rows.", r: [23, 19, 3, 51] },
    { n: "Insulator", j: "An insulating layer under the chambers separating the electrical signal from the detector body.", r: [5, 69, 90, 6] }
  ] },
  "ct3n_07.webp": { parts: [
    { n: "Single slice", j: "One detector row: a slice per rotation, so the whole scan needs many rotations.", r: [1, 2, 98, 47] },
    { n: "Tube", j: "Rotates 360 degrees around the patient in the plane.", r: [45, 6, 11, 7] },
    { n: "Single-row detector", j: "Receives one fan, and slices are collected one after another.", r: [44, 36, 12, 5] },
    { n: "Multislice", j: "Multi-row detectors: several slices per rotation, so the scan is faster.", r: [1, 49, 98, 50] },
    { n: "Continuous helix", j: "Continuous rotation with table movement, made possible by slip rings.", r: [24, 66, 59, 19] },
    { n: "Multi-row detector", j: "Rows along z, 16, 64, 128, 256, 320 or 640, give thin slices in the same rotation.", r: [34, 85, 29, 7] }
  ] },
  "ct3n_08.webp": { parts: [
    { n: "X-ray tube", j: "The source of the cone beam above the detector row.", r: [41, 2, 18, 15] },
    { n: "Beam", j: "A wide cone covering all the detector rows.", r: [13, 17, 73, 29] },
    { n: "Detector row", j: "Many elements along z, each 1.25 mm wide.", r: [3, 44, 94, 6] },
    { n: "Four 1.25 mm channels", j: "Four neighbouring elements combined electronically to give four slices per rotation.", r: [38, 43.5, 25, 8] },
    { n: "Analog to digital converter", j: "Each channel's signal is digitized in the DAS before reconstruction.", r: [36, 58, 27, 8] },
    { n: "Four 1.25 mm images", j: "Each channel produced its own slice image, which is what makes multislice scanning.", r: [31, 73, 37, 14] }
  ] },
  "bio4n_01.webp": { parts: [
    { n: "Prodromal stage", j: "The first thing after exposure: nausea, vomiting and fatigue, whose severity and length depend on the dose.", r: [20, 17, 19, 71] },
    { n: "Latent stage", j: "Symptoms disappear and the patient feels well, for hours to weeks; its length is inversely proportional to dose.", r: [39, 17, 17, 71] },
    { n: "Manifest illness", j: "Here the syndrome appears according to dose: cerebrovascular above 100 Gy, gastrointestinal 5-12 Gy, haematopoietic 2.5-5 Gy.", r: [56, 17, 17, 71] },
    { n: "Recovery or death", j: "The end of the syndrome. If the latent stage is absent and illness follows straight on, the dose was probably very high.", r: [74, 17, 16, 71] }
  ] },
  "photo1_7.webp": { parts: [
    { n: "The pinhole", j: "A small hole in the front of the box, through which light enters and forms the scene on the opposite wall.", r: [46, 43, 3, 4] },
    { n: "Inverted image", j: "The image comes out upside down, but not mirrored left to right.", r: [79, 32, 13, 33] },
    { n: "Darkened box", j: "The camera obscura: a closed box with one opening that draws what is in front of it inside.", r: [35, 12, 64, 73] },
    { n: "Outside scene", j: "What lies outside the box is what is imaged, and every point of it sends a ray through the hole.", r: [7, 34, 34, 38] }
  ] },
  "photo1_8.webp": { parts: [
    { n: "Outer shell", j: "The outer shell of the camera obscura, with a lens in the middle of each wall.", r: [1, 22, 45, 58] },
    { n: "Tracing paper", j: "Transparent paper inside the inner shell, on which the scene is drawn.", r: [12, 20, 30, 15] },
    { n: "The artist", j: "Entered through a trap door in the floor and sat drawing the image formed on the paper.", r: [58, 6, 40, 78] }
  ] },
  "photo1_12.webp": { parts: [
    { n: "Disc camera", j: "The Kodak disc camera of 1983, listed among the milestones in the history of photography.", r: [3, 22, 72, 36] },
    { n: "Lens", j: "Collects the light reflected from the subject onto the film.", r: [34, 36, 9, 10] },
    { n: "Disc film", j: "Film in the form of a disc that turns inside the camera, one frame after another.", r: [52, 53, 46, 39] }
  ] },
  "photo1_23.webp": { parts: [
    { n: "Padlock and key", j: "An ordinary photograph shows the surface; the radiograph shows what is inside, the pins and the spring.", r: [2, 1, 46, 48] },
    { n: "Roll of tape", j: "Rays are attenuated according to material and thickness, so different parts come out at different densities.", r: [51, 1, 47, 48] },
    { n: "Mouse", j: "Plastic lets most of the beam through, while the circuit and battery show up inside.", r: [2, 51, 46, 48] },
    { n: "Skull", j: "Bone absorbs more than soft tissue, so it appears white: this is a shadow image.", r: [51, 51, 47, 48] }
  ] },
  "photo1_24.webp": { parts: [
    { n: "Hand image", j: "A shadow image: bone stops the rays and soft tissue lets them pass.", r: [2, 5, 43, 90] },
    { n: "Ring", j: "Dense metal, so it shows more clearly than bone itself; the difference in material is what draws the detail.", r: [17, 32, 4, 5] },
    { n: "The frame", j: "A photograph is viewed by reflected light, while a radiograph is viewed by transmitted light.", r: [48, 7, 50, 86] }
  ] },
  "photo1_25.webp": { parts: [
    { n: "1 - Exposure", j: "Rays pass through the body and reach the film.", r: [20, 11, 58, 6] },
    { n: "2 - Latent image", j: "An invisible change in the silver grains, which appears only after development.", r: [20, 19, 58, 6] },
    { n: "3 - Loading the film", j: "The film goes into the processor or cassette before development.", r: [20, 28, 58, 6] },
    { n: "4 - Development", j: "The developer turns the exposed silver grains into black metallic silver.", r: [20, 37, 58, 6] },
    { n: "5 - Rinse", j: "A rinse between developer and fixer before the next step.", r: [20, 45, 58, 6] },
    { n: "6 - Fixing", j: "The fixer removes the undeveloped silver so the image stays permanent.", r: [20, 54, 58, 6] },
    { n: "7 - Washing", j: "Washing the film to remove chemical residues.", r: [20, 63, 58, 6] },
    { n: "8 - Drying", j: "Drying the film before it is viewed.", r: [20, 71.5, 58, 6] },
    { n: "9 - Final image", j: "The image is now ready to view.", r: [20, 80, 58, 6] },
    { n: "10 - Interpretation", j: "Reading and interpreting the image.", r: [20, 89, 58, 6] }
  ] },
  "photo2_13.webp": { parts: [
    { n: "Silver halide grain", j: "A flat grain about 1 micrometre across, suspended in gelatin: the unit the radiation acts on.", r: [2, 55, 72, 40] },
    { n: "Atomic lattice", j: "A magnification of the grain: silver, bromide and iodide ions in a lattice, silver bromide and silver iodide.", r: [26, 2, 70, 46] },
    { n: "Grain thickness", j: "It is 0.1 micrometre thick, far thinner than it is wide.", r: [45, 80, 25, 15] }
  ] },
  "photo2_16.webp": { parts: [
    { n: "Flat grains", j: "New technology: silver halide grains shaped as flat tablets, not the irregular lumps of the old type.", r: [2, 2, 96, 96] },
    { n: "Triangular cross section", j: "Some grains have a triangular cross section, given as an example of the tabular grains.", r: [28, 20, 15, 22] },
    { n: "Hexagonal grain", j: "The large surface lets the grain capture more light, so it is faster, without losing detail.", r: [55, 40, 13, 15] }
  ] },
  "photo2_22.webp": { parts: [
    { n: "Supercoat", j: "A thin clear gelatin layer that protects the emulsion from abrasion and gives a suitable surface for cleaning.", r: [6, 26, 88, 5] },
    { n: "Emulsion", j: "Silver halide grains in gelatin: this is what records the image.", r: [6, 32, 88, 7] },
    { n: "Base", j: "Polyester 0.2 mm thick; it supports the emulsion and transmits light so the image can be seen.", r: [6, 42, 88, 40] },
    { n: "Second emulsion", j: "In a double-emulsion film there is a layer on each side, each receiving light from the screen beside it.", r: [6, 82, 88, 7] },
    { n: "Second supercoat", j: "The same protective layer on the other side.", r: [6, 90, 88, 5] }
  ] },
  "photo2_23.webp": { parts: [
    { n: "Film", j: "The film that records the image, inside the packet.", r: [13, 8, 12, 78] },
    { n: "Black paper", j: "Keeps light from reaching the film.", r: [29, 12, 8, 76] },
    { n: "Inner paper", j: "A paper layer inside the packet around the film.", r: [39, 18, 6, 70] },
    { n: "Lead foil", j: "Thin lead behind the film, protecting against back-scatter that would cause fog.", r: [50, 22, 6, 66] },
    { n: "Outer wrapper", j: "A vinyl or paper wrapper that seals the packet and keeps light out.", r: [60, 26, 10, 62] }
  ] },
  "photo2_24.webp": { parts: [
    { n: "Diamond pattern", j: "If the film is placed backwards, the embossed lead pattern shows on the image as diamonds.", r: [5, 10, 90, 80] },
    { n: "Teeth", j: "An intra-oral dental image made with direct film and no intensifying screen.", r: [15, 20, 75, 60] },
    { n: "The arrow", j: "Points to the lead pattern that proves the film was placed backwards.", r: [2, 78, 11, 14] }
  ] },
  "photo3_43.webp": { parts: [
    { n: "Incident rays", j: "The number of rays is set by mAs: 10 here, and 5 in the two cases beside it.", r: [6, 3, 88, 14] },
    { n: "Ordinary calcium tungstate", j: "Normal thickness: it absorbs 20% of the rays with 5% conversion efficiency, giving speed 100.", r: [7, 33, 29, 34] },
    { n: "Twice as thick tungstate", j: "Same mAs but a thicker screen: it absorbs 40% instead of 20%, so it is twice as fast, speed 200.", r: [41, 22, 32, 54] },
    { n: "Rare earth screen", j: "Same thickness but 10% conversion efficiency instead of 5%, so speed is 200 without extra thickness.", r: [74, 33, 23, 32] }
  ] },
  "photo3_33.webp": { parts: [
    { n: "Direct exposure", j: "Without a screen the fine detail is visible: the highest spatial resolution.", r: [3, 18, 46, 62] },
    { n: "With an intensifying screen", j: "The screen emits light in all directions, the light spreads, and the image is less sharp.", r: [50, 18, 46, 62] }
  ] },
  "photo3_36.webp": { parts: [
    { n: "Detail screen", j: "A thin layer with small crystals: the fine bone trabeculae are visible.", r: [9, 3, 82, 45] },
    { n: "Fast screen", j: "A thicker layer with larger crystals: much faster, but the light spreads and detail is softer.", r: [9, 52, 82, 45] }
  ] },
  "photo3_44.webp": { parts: [
    { n: "Incident rays", j: "The rays reaching the phosphor layer.", r: [2, 3, 96, 16] },
    { n: "Phosphor thickness", j: "The thicker the phosphor, the larger the share of rays it absorbs, and that is the easiest way to raise screen speed.", r: [2, 24, 96, 60] },
    { n: "Light out", j: "The light that leaves towards the film after absorption.", r: [2, 88, 96, 10] }
  ] },
  "photo3_52.webp": { parts: [
    { n: "Source", j: "The focal spot the beam comes from.", r: [30, 2, 40, 12] },
    { n: "Beam", j: "The beam widens with distance from the source.", r: [10, 12, 80, 45] },
    { n: "Specimen", j: "The object the rays pass through and image.", r: [2, 55, 96, 25] },
    { n: "Footprint on the detector", j: "The area the beam blackens on the detector.", r: [40, 80, 20, 15] }
  ] },
  "photo3_55.webp": { parts: [
    { n: "High-speed screen", j: "0.45 mm thick: light spreads over a wide area, so sharpness is lower.", r: [4, 18, 22, 62] },
    { n: "Par screen", j: "0.35 mm thick: less spread, better sharpness.", r: [29, 18, 17, 62] },
    { n: "Slow screen", j: "0.25 mm thick: narrow spread and more detail.", r: [52, 18, 13, 62] },
    { n: "No screen", j: "No light spread at all, so the sharpest image, but it needs a large exposure.", r: [74, 18, 7, 62] },
    { n: "The film", j: "The wider the cone of light, the less sharp the edges on the film.", r: [2, 85, 96, 8] }
  ] },
  "photo4_2.webp": { parts: [
    { n: "Intensifying screen", j: "The screen inside the cassette turns rays into light that exposes the film.", r: [16, 10, 32, 68] },
    { n: "Second screen", j: "A double-emulsion film sits between two screens, each contributing half the light.", r: [54, 10, 34, 68] },
    { n: "Hinge", j: "The hinge the cassette opens on; if it fails, light leaks in.", r: [48, 8, 6, 82] }
  ] },
  "photo4_10.webp": { parts: [
    { n: "Cassette front", j: "The side facing the beam is made of a radiolucent material such as plastic or carbon fibre.", r: [3, 1, 94, 5] },
    { n: "Compression foam", j: "Compressed foam that presses the screen against the film for full contact.", r: [3, 7, 94, 10] },
    { n: "Upper screen", j: "The phosphor layer, which is what gives off the light.", r: [3, 20, 94, 16] },
    { n: "Film", j: "The film sits in the middle between the two screens.", r: [3, 36, 94, 23] },
    { n: "Lower screen", j: "The second screen, contributing the same amount of light.", r: [3, 60, 94, 16] },
    { n: "Lower foam", j: "The same pressure from the other side.", r: [3, 78, 94, 9] },
    { n: "Cassette back", j: "The back is lined with lead to reduce back-scatter.", r: [3, 88, 94, 10] }
  ] },
  "photo4_13.webp": { parts: [
    { n: "Tube head", j: "The tube head: the source of the rays.", r: [22, 8, 62, 32] },
    { n: "Collimator", j: "Sets the field size, which should always be kept smaller than the cassette.", r: [30, 32, 42, 30] },
    { n: "Table", j: "The cassette goes under the table.", r: [8, 80, 84, 18] }
  ] },
  "photo4_15.webp": { parts: [
    { n: "Film packet", j: "The film is taken out of its packet only in the dark or under a safelight.", r: [2, 20, 40, 45] },
    { n: "Film", j: "Never slide the film in while loading; push it fully in so it is not scratched.", r: [38, 22, 26, 42] },
    { n: "Open cassette", j: "The cassette is open, waiting for the film to go between the screens.", r: [63, 4, 35, 62] }
  ] },
  "photo4_30.webp": { parts: [
    { n: "Fixed grid", j: "A cassette with a fixed grid in front, the type used for radiography on the wards.", r: [2, 2, 96, 96] },
    { n: "Lead strips", j: "These lines are thin lead strips that absorb scattered radiation before it reaches the film.", r: [2, 2, 20, 20] }
  ] },
  "photo4_32.webp": { parts: [
    { n: "Good contact", j: "The film is pressed against the screen, so the least detail is lost.", r: [24, 2, 52, 46] },
    { n: "Poor contact", j: "If the film is not against the screen, light spreads and that area comes out blurred.", r: [24, 52, 52, 46] }
  ] },
  "photo5_5.webp": { parts: [
    { n: "Silver bromide lattice", j: "Positive silver ions and negative bromide ions in a cubic lattice, with six halide ions around each silver ion.", r: [3, 2, 94, 72] },
    { n: "The key", j: "The key under the drawing identifies each type of ion.", r: [5, 82, 90, 16] }
  ] },
  "photo5_12.webp": { parts: [
    { n: "Photon absorbed", j: "A photon is absorbed in a silver bromide crystal.", r: [3, 15, 26, 32] },
    { n: "Electron trapped", j: "The electron travels through the crystal until it is caught in a trap.", r: [30, 15, 26, 32] },
    { n: "Bromine released", j: "Bromide ions leave the crystal after the photon is absorbed.", r: [60, 12, 27, 36] },
    { n: "Silver cluster", j: "Silver ions are neutralised at the trap and form silver atoms: this is the latent image.", r: [60, 53, 27, 38] },
    { n: "After development", j: "Development turns the latent image into visible black metallic silver.", r: [3, 55, 44, 40] }
  ] },
  "photo5_19.webp": { parts: [
    { n: "Unexposed grains", j: "Silver bromide grains before exposure: no latent image and no metallic silver.", r: [2, 2, 96, 96] }
  ] },
  "photo5_20.webp": { parts: [
    { n: "Exposed grains", j: "The grey grains carry a latent image, just a few silver atoms, invisible to the eye.", r: [4, 4, 30, 26] },
    { n: "Unexposed grains", j: "The white grains were not exposed, so they hold no metallic silver.", r: [76, 36, 20, 20] }
  ] },
  "photo5_21.webp": { parts: [
    { n: "After development", j: "Development shows only the grains that were exposed; the unexposed ones are removed by fixing.", r: [2, 2, 96, 96] },
    { n: "Unexposed grain", j: "This one is still white because it was not exposed, and fixing removes it so it leaves no mark.", r: [44, 80, 16, 12] }
  ] },
  "photo5_22.webp": { parts: [
    { n: "After fixing", j: "What was exposed is now black metallic silver, and what was not exposed has been removed by fixing: this is the finished image.", r: [2, 2, 96, 96] }
  ] },
  "photo6_5.webp": { parts: [
    { n: "pH scale", j: "From 0, a strong acid, to 14, a strong alkali, with 7 neutral.", r: [33, 3, 10, 93] },
    { n: "The developer", j: "The developer is alkaline, pH 9.5 to 10.7; the alkali swells the gelatin and lets the reducing agent work.", r: [46, 64, 52, 9] },
    { n: "The fixer", j: "The fixer is a weak acid, pH 4 to 5.", r: [46, 28, 40, 9] },
    { n: "Blood", j: "Blood is 7.4, close to neutral, and given only as a comparison.", r: [46, 48, 40, 8] }
  ] },
  "photo6_8.webp": { parts: [
    { n: "Empty grain", j: "A silver bromide grain that was not exposed.", r: [2, 2, 47, 31] },
    { n: "Electron trap", j: "The site of the trap where the electron is caught.", r: [2, 33, 47, 31] },
    { n: "Latent image", j: "A small cluster of silver atoms at the trap, invisible to the eye.", r: [51, 2, 47, 31] },
    { n: "After development", j: "Development magnifies the cluster millions of times until the whole grain is black silver.", r: [51, 64, 47, 33] }
  ] },
  "photo6_9.webp": { parts: [
    { n: "Underdevelopment", j: "Underdevelopment gives a dull image with poor contrast.", r: [2, 3, 48, 94] },
    { n: "Correct development", j: "Full development gives maximum contrast with the detail visible.", r: [50, 3, 48, 94] }
  ] },
  "photo7_15.webp": { parts: [
    { n: "Fixer residue", j: "The brown yellowing comes from thiosulphate left behind: it breaks down to an acid that attacks the silver and turns it to silver sulphide.", r: [3, 4, 94, 10] },
    { n: "Film edge", j: "The edges suffer first, and the yellowing rules out long-term archiving.", r: [3, 15, 10, 70] },
    { n: "The image", j: "The image is still visible, and full washing is what prevents this yellowing.", r: [30, 22, 40, 58] }
  ] },
  "photo7_17.webp": { parts: [
    { n: "The chemicals", j: "Processing chemicals are stored and mixed according to the manufacturer's instructions.", r: [2, 8, 96, 72] },
    { n: "Powder pack", j: "The chemicals come as a powder to be dissolved in water in set proportions.", r: [2, 16, 24, 74] },
    { n: "Developer and fixer sachets", j: "Each solution is mixed in a clean container with no contamination.", r: [26, 18, 70, 72] }
  ] },
  "photo7_18.webp": { parts: [
    { n: "Developer", j: "An alkaline solution that turns the latent image into black metallic silver.", r: [15, 20, 28, 75] },
    { n: "Fixer", j: "Removes the silver bromide that was not developed and fixes the image so it lasts for years.", r: [47, 28, 16, 62] },
    { n: "Water", j: "Water is the solvent, and it is also used for washing.", r: [65, 28, 18, 62] }
  ] },
  "photo8_2.webp": { parts: [
    { n: "Feed tray", j: "The film enters here onto the entry rollers.", r: [2, 24, 24, 16] },
    { n: "Developer tank", j: "The first tank on the path: the developer.", r: [26, 32, 15, 40] },
    { n: "Fixer tank", j: "Straight after the developer, with no separate rinse tank in an automatic processor.", r: [44, 32, 15, 40] },
    { n: "Wash tank", j: "The wash removes fixer residue from the emulsion.", r: [60, 32, 15, 40] },
    { n: "Drying chamber", j: "Warm air passes over the film until it is dry.", r: [78, 11, 16, 68] },
    { n: "Replenishers", j: "Replenisher bottles under the tanks feed developer and fixer so activity does not fall.", r: [26, 76, 26, 22] },
    { n: "Receiving bin", j: "The dry film drops out here.", r: [81, 81, 17, 16] }
  ] },
  "photo8_3.webp": { parts: [
    { n: "Film", j: "The film moves along the table towards the rollers.", r: [2, 40, 45, 20] },
    { n: "Squeegee rollers", j: "The rollers squeeze solution off the film, and that is what replaces the rinse tank.", r: [62, 20, 26, 70] }
  ] },
  "photo8_5.webp": { parts: [
    { n: "Feed tray", j: "The film enters here.", r: [2, 10, 26, 18] },
    { n: "Developer tank", j: "The first tank on the path.", r: [22, 25, 20, 55] },
    { n: "Fixer tank", j: "The second tank, with no rinse between them.", r: [43, 25, 20, 55] },
    { n: "Drying chamber", j: "Heaters and a fan drive warm air onto the film.", r: [60, 20, 28, 50] },
    { n: "Fan", j: "Draws the warm air and distributes it over the film.", r: [65, 76, 10, 16] },
    { n: "Receiving bin", j: "The dry film comes out here.", r: [86, 62, 13, 28] }
  ] },
  "photo8_6.webp": { parts: [
    { n: "Drying", j: "The drying chamber, with warm air and rollers carrying the film through.", r: [2, 8, 16, 72] },
    { n: "The tanks", j: "Developer, fixer and wash tanks, with the film moving between them on rollers.", r: [20, 15, 55, 50] },
    { n: "Receiving bin", j: "The film comes out here dry.", r: [76, 22, 22, 20] }
  ] },
  "photo8_7.webp": { parts: [
    { n: "Control panel", j: "Switches that set the temperature and time of each stage: developer, fixer, wash, dry.", r: [30, 12, 45, 12] },
    { n: "Transport rollers", j: "Rollers that draw the film through the machine.", r: [28, 30, 45, 20] },
    { n: "Feed tray", j: "The film is laid on the tray and fed onto the rollers.", r: [3, 55, 50, 35] }
  ] },
  "photo9_4.webp": { parts: [
    { n: "Feed tray", j: "The film enters here onto the entry rollers.", r: [2, 24, 24, 16] },
    { n: "Developer tank", j: "The first tank on the path: the developer.", r: [26, 32, 15, 40] },
    { n: "Fixer tank", j: "Straight after the developer, with no separate rinse tank.", r: [44, 32, 15, 40] },
    { n: "Wash tank", j: "The wash removes fixer residue.", r: [60, 32, 15, 40] },
    { n: "Drying chamber", j: "Warm air passes over the film.", r: [78, 11, 16, 68] },
    { n: "Replenishers", j: "Replenisher bottles feed fresh solution to each tank.", r: [26, 76, 26, 22] },
    { n: "Receiving bin", j: "The dry film drops out here.", r: [81, 81, 17, 16] }
  ] },
  "photo9_6.webp": { parts: [
    { n: "Straight path", j: "The rollers face each other and the film runs straight between them.", r: [2, 2, 38, 94] },
    { n: "Staggered path", j: "The rollers are staggered, so the film follows a zigzag path inside the same tank.", r: [58, 2, 40, 94] }
  ] },
  "photo9_12.webp": { parts: [
    { n: "Developer tank", j: "Solution is drawn from a side opening and returned through a lower inlet.", r: [4, 6, 22, 45] },
    { n: "Water tank", j: "Wash water moves the same way, about 12 litres per minute.", r: [72, 8, 22, 42] },
    { n: "Heat exchanger", j: "Solution passes through narrow tubes inside a water jacket, gaining or losing heat.", r: [38, 41, 20, 17] },
    { n: "Circulation pump", j: "A pump moves the solution through the tank about six times per minute.", r: [8, 72, 16, 16] },
    { n: "Filter", j: "The filter removes debris before the solution returns.", r: [27, 66, 12, 20] },
    { n: "Drain", j: "Overflow drains away here.", r: [42, 86, 12, 12] }
  ] },
  "photo9_16.webp": { parts: [
    { n: "Solution spray", j: "Solution comes down onto the film from above.", r: [25, 10, 55, 10] },
    { n: "Roller rack", j: "The film winds over the rack rollers inside the tank, so the rollers give even surface agitation.", r: [14, 22, 72, 60] },
    { n: "Water jacket", j: "Water circulates around the tank for temperature control.", r: [72, 22, 18, 52] },
    { n: "Solution outlet", j: "Solution leaves from below.", r: [30, 88, 20, 10] }
  ] },
  "photo9_21.webp": { parts: [
    { n: "Feed tray", j: "The film enters here onto the entry rollers.", r: [2, 8, 22, 22] },
    { n: "Developer tank", j: "The first tank, with the film wound over the roller rack inside it.", r: [20, 22, 24, 62] },
    { n: "Fixer tank", j: "The second tank, with no rinse between them.", r: [44, 22, 24, 62] },
    { n: "Heaters", j: "Heaters warm the air that passes over the film.", r: [60, 18, 6, 62] },
    { n: "Fan", j: "Drives the warm air into the drying chamber.", r: [67, 72, 13, 16] },
    { n: "Filter", j: "A filter removes dust from the air.", r: [60, 68, 7, 20] },
    { n: "Drying chamber", j: "The film passes through it on rollers until dry.", r: [66, 12, 16, 68] },
    { n: "Receiving bin", j: "The dry film drops out here.", r: [82, 66, 17, 26] }
  ] },
  "photo10_6.webp": { parts: [
    { n: "Film boxes", j: "Films are stored in boxes, each size in its own place.", r: [36, 8, 62, 40] },
    { n: "Shelves", j: "Stored on shelves away from heat and humidity.", r: [30, 50, 66, 48] }
  ] },
  "photo10_8.webp": { parts: [
    { n: "Safelight", j: "A red safelight above the working area.", r: [58, 2, 24, 16] },
    { n: "Feed tray", j: "The film is placed on the feed tray.", r: [36, 40, 30, 22] },
    { n: "Processor", j: "The automatic processor, loaded in the darkroom.", r: [44, 26, 54, 62] },
    { n: "Solution trays", j: "Solution trays for manual work.", r: [70, 72, 28, 26] }
  ] },
  "photo10_9.webp": { parts: [
    { n: "Processor", j: "An automatic processor in the darkroom, loaded by hand.", r: [2, 18, 46, 74] },
    { n: "Control panel", j: "Used to set time and temperature.", r: [10, 24, 28, 10] },
    { n: "Small processor", j: "A smaller unit for the same work.", r: [58, 50, 40, 46] }
  ] },
  "photo10_10.webp": { parts: [
    { n: "White light", j: "A white lamp of about 60 W over the bench, used for cleaning and repairs.", r: [4, 2, 18, 10] },
    { n: "Safelight", j: "A red safelight about 25 W above the working area.", r: [42, 2, 16, 10] },
    { n: "Drying line", j: "Films hang on a line with clips until they dry.", r: [32, 18, 40, 32] },
    { n: "Dry side", j: "The dry side: sorting and packing films.", r: [2, 42, 44, 30] },
    { n: "Processing tanks", j: "The wet side: the solution tanks.", r: [58, 48, 40, 22] },
    { n: "The solutions", j: "Bottles of developer and fixer.", r: [74, 72, 24, 24] }
  ] },
  "photo10_13.webp": { parts: [
    { n: "Film box", j: "The closed box protects the film from light.", r: [8, 8, 84, 88] },
    { n: "Film", j: "The film comes out of the box only under the red light.", r: [22, 38, 40, 40] }
  ] },
  "photo10_35.webp": { parts: [
    { n: "Single door", j: "A single door stops anyone entering while you work, and is a problem if there is an emergency.", r: [12, 40, 24, 58] },
    { n: "Light trap", j: "A labyrinth lets more than one person come and go at any time, but takes more floor space.", r: [58, 40, 36, 58] }
  ] },
  "photo11_10.webp": { parts: [
    { n: "Pi lines", j: "Regular vertical lines at equal spacing, each one from a scratch or dirt on a roller circumference, so the line repeats every revolution.", r: [0, 0, 100, 100] }
  ] },
  "photo11_11.webp": { parts: [
    { n: "Hesitation marks", j: "Horizontal lines of lower density, which happen when the processor stops or the power fails while the film is still in the developer.", r: [0, 0, 100, 100] }
  ] },
  "photo11_12.webp": { parts: [
    { n: "Developer spots", j: "Drops of solution that touched the film before processing, raising density at those points.", r: [0, 0, 100, 100] }
  ] },
  "photo11_13.webp": { parts: [
    { n: "Reticulation network", j: "Reticulation: a temperature difference between solutions makes the emulsion swell and shrink, leaving a fine network of creases.", r: [0, 0, 100, 100] }
  ] },
  "photo11_14.webp": { parts: [
    { n: "Fixer residue", j: "Hyporetention: fixer that was not washed out leaves a white powder on the film, which turns brown with the years.", r: [0, 0, 100, 100] }
  ] },
  "photo11_21.webp": { parts: [
    { n: "Roller marks", j: "Dark transverse bands where a roller stayed in contact with the film, from the same family as hesitation marks.", r: [0, 0, 100, 100] }
  ] },
  "photo12_10.webp": { parts: [
    { n: "Exposed film", j: "A film that was exposed, carrying a normal image.", r: [12, 4, 36, 88] },
    { n: "Fogged film", j: "An unexposed film from the same box that came out grey, meaning most of the density is fog in the film itself.", r: [50, 4, 36, 88] }
  ] },
  "photo12_17.webp": { parts: [
    { n: "Foreign objects", j: "Jewellery, clips and hair on the patient, and they must be removed before the exposure.", r: [0, 0, 100, 100] }
  ] },
  "photo12_26.webp": { parts: [
    { n: "Grid cutoff", j: "Lower density at the edge, a sign of grid cutoff when the grid is upside down or not aligned with the beam.", r: [68, 0, 32, 100] }
  ] },
  "photo12_27.webp": { parts: [
    { n: "Underexposure", j: "A pale image with poor contrast, so the detail cannot be seen: underexposure.", r: [0, 0, 100, 100] }
  ] },
  "photo12_36.webp": { parts: [
    { n: "Static electricity", j: "A static discharge leaves a black tree-like mark, and it happens when the humidity in the room falls.", r: [14, 6, 22, 32] }
  ] },
  "photo12_37.webp": { parts: [
    { n: "Grid cutoff", j: "Lower density at the edge, the same grid cutoff.", r: [62, 0, 38, 100] }
  ] },
  "photo12_43.webp": { parts: [
    { n: "Scratches", j: "Fine lines on the image from a scratch in the emulsion or in the screen.", r: [66, 20, 32, 20] }
  ] },
  "photo_extra_16.webp": { parts: [
    { n: "Conventional grains", j: "Conventional silver halide: the grains are irregular in size.", r: [2, 2, 46, 96] },
    { n: "Flat grains", j: "Tabular grains raise speed without losing detail.", r: [52, 2, 46, 96] }
  ] },
  "photo_extra_13.webp": { parts: [
    { n: "Crystal lattice", j: "The lattice of silver, bromide and iodide ions inside a halide grain.", r: [20, 2, 72, 44] },
    { n: "Grain dimensions", j: "The grain itself is about a micrometre, and the spacing in the lattice about 0.1 micrometre.", r: [2, 52, 96, 45] }
  ] },
  "tech1_20.webp": { parts: [
    { n: "الوجه الدهليزي", j: "الوجه الدهليزي (البوكال) هو اللي ناحية الخد والشفتين.", r: [58, 20, 40, 22] },
    { n: "السطح الإطباقي", j: "السطح الإطباقي هو سطح المضغ اللي بيقابل السن المقابل.", r: [58, 42, 40, 20] },
    { n: "الوجه اللساني", j: "الوجه اللساني ناحية اللسان، وفي الفك العلوي يسمى بالاتال.", r: [58, 62, 40, 20] }
  ] },
  "tech1_16.webp": { parts: [
    { n: "التاج", j: "التاج: الجزء الظاهر فوق اللثة، ومغطى بالمينا.", r: [6, 6, 44, 46] },
    { n: "الجذر", j: "الجذر: الجزء تحت خط اللثة، بيثبت السن في العظم ومغطى بالأسمنت.", r: [10, 56, 40, 40] },
    { n: "المينا", j: "المينا: الطبقة الخارجية الواقية، وأصلب نسيج في الجسم.", r: [10, 12, 22, 12] },
    { n: "العاج", j: "العاج تحت المينا على طول التاج والجذر.", r: [22, 22, 16, 22] },
    { n: "اللب", j: "اللب: الطبقة الداخلية فيها الأعصاب والأوعية الدموية.", r: [24, 34, 12, 14] },
    { n: "الأسمنت", j: "الأسمنت بيغطي الجذر.", r: [14, 62, 12, 12] }
  ] },
  "tech1_8.webp": { parts: [
    { n: "الفك العلوي", j: "الفك العلوي بأسنانه في البانوراما.", r: [10, 16, 80, 30] },
    { n: "الفك السفلي", j: "الفك السفلي بأسنانه.", r: [10, 48, 80, 32] },
    { n: "المفصل الفكي", j: "المفصل الصدغي الفكي، بيبان على طرفي البانوراما.", r: [2, 18, 8, 16] }
  ] },
  "tech1_18.webp": { parts: [
    { n: "دهليزي", j: "الوجه الدهليزي ناحية الخد.", r: [38, 8, 24, 16] },
    { n: "لساني", j: "الوجه اللساني ناحية اللسان.", r: [56, 8, 22, 16] },
    { n: "أنسي", j: "الأنسي هو الوجه اللي ناحية خط منتصف الفم.", r: [2, 26, 26, 14] },
    { n: "بعيد", j: "البعيد هو الوجه اللي بعيد عن خط المنتصف.", r: [70, 34, 28, 14] }
  ] },
  "tech1_19.webp": { parts: [
    { n: "شفتي", j: "الوجه الشفتي (لابيال) ناحية الشفة.", r: [10, 12, 28, 16] },
    { n: "حنكي", j: "الوجه الحنكي (بالاتال) ناحية سقف الحلق.", r: [62, 16, 28, 16] },
    { n: "إطباقي", j: "السطح الإطباقي سطح المضغ.", r: [2, 64, 26, 16] },
    { n: "قطعي", j: "السطح القطعي هو حافة القطع في الأسنان الأمامية.", r: [72, 70, 26, 16] }
  ] },
  "tech1_26.webp": { parts: [
    { n: "الفك العلوي", j: "الفك العلوي: 10 أسنان لبنية، و20 في الفم كله.", r: [8, 18, 84, 30] },
    { n: "الفك السفلي", j: "الفك السفلي: 10 أسنان لبنية كمان.", r: [8, 50, 84, 28] },
    { n: "الترقيم بالحروف", j: "الأسنان اللبنية بتترقم بحروف: a وb للقواطع، c للناب، d وe للأضراس.", r: [4, 22, 32, 22] },
    { n: "المفتاح", j: "في كل نصف فك: قاطع (2)، ناب (1)، ضرس (2).", r: [4, 86, 92, 12] }
  ] },
  "tech1_27.webp": { parts: [
    { n: "الفك العلوي", j: "الفك العلوي: 16 سن دائم.", r: [8, 14, 84, 30] },
    { n: "الفك السفلي", j: "الفك السفلي: 16 سن دائم.", r: [8, 58, 84, 28] },
    { n: "الترقيم 1-8", j: "كل ربع بيتنمر من 1 (القاطع المركزي) لـ8 (ضرس العقل).", r: [4, 16, 30, 24] },
    { n: "المفتاح", j: "في كل ربع: قاطع (2)، ناب (1)، ضرس (3).", r: [4, 86, 92, 12] }
  ] },
  "tech2_9.webp": { parts: [
    { n: "الغلاف الخارجي", j: "الغلاف البلاستيك/الورق الخارجي بيحمي الفيلم من الريق.", r: [2, 4, 50, 18] },
    { n: "الورق الأسود", j: "الورق الأسود بيحمي المستحلب من الضوء.", r: [8, 20, 42, 16] },
    { n: "الفيلم", j: "الفيلم نفسه، وهو الجزء الحساس.", r: [12, 32, 36, 12] },
    { n: "رقاقة الرصاص", j: "رقاقة الرصاص بتمنع الشعاع المرتد اللي بيعمل ضباب.", r: [8, 48, 44, 18] },
    { n: "الغلاف من تحت", j: "نفس الغلاف من الناحية التانية.", r: [8, 68, 44, 20] }
  ] },
  "tech2_5.webp": { parts: [
    { n: "رأس الأنبوبة", j: "رأس الأنبوبة بيطلع الشعاع وبيتوجه على السن.", r: [40, 26, 24, 20] },
    { n: "الذراع المفصلي", j: "الذراع المفصلي بيسمح بتحريك الرأس في كل الاتجاهات.", r: [56, 8, 40, 40] },
    { n: "المريضة", j: "المريض قاعد، والفم قريب من رأس الأنبوبة.", r: [6, 20, 32, 60] }
  ] },
  "tech2_11.webp": { parts: [
    { n: "مقاسات الفيلم", j: "المقاسات: 0 للأطفال الصغار والقواطع، 1 للقواطع والبايتوينج للأطفال، 2 للكبار، 4 للأوكلوزال.", r: [0, 0, 100, 100] }
  ] },
  "tech3_19.webp": { parts: [
    { n: "محور السن", j: "محور السن الطويل.", r: [68, 22, 32, 32] },
    { n: "الفيلم", j: "الفيلم مايل، مش موازي للسن.", r: [2, 50, 36, 48] },
    { n: "الشعاع المركزي", j: "الشعاع بيتوجه عمودي على المنصّف بين محور السن والفيلم.", r: [12, 2, 62, 28] },
    { n: "الزاوية", j: "الزاوية بتتقاس بالعين، وده اللي بيخلي الصورة مش مضمونة.", r: [20, 60, 22, 20] }
  ] },
  "tech3_20.webp": { parts: [
    { n: "A محور السن", j: "A: محور السن الطويل.", r: [36, 2, 16, 24] },
    { n: "B الفيلم", j: "B: الفيلم، ومايل عن السن.", r: [2, 54, 30, 36] },
    { n: "C زاوية المنصّف", j: "C: الزاوية بين محور السن والفيلم، والشعاع بياخد نصها.", r: [10, 16, 18, 28] },
    { n: "D الشعاع المركزي", j: "D: الشعاع عمودي على المنصّف، وبيعدّي من قمة الجذر.", r: [52, 30, 26, 14] },
    { n: "رأس الأنبوبة", j: "رأس الأنبوبة هو اللي بيحدد اتجاه الشعاع.", r: [64, 6, 36, 34] }
  ] },
  "tech3_8.webp": { parts: [
    { n: "كتلة العض", j: "كتلة العض: المريض بيعض عليها فبتثبت الفيلم.", r: [2, 2, 26, 34] },
    { n: "الذراع", j: "الذراع بيوصل الكتلة بالحلقة وبيحدد الزاوية.", r: [10, 26, 44, 16] },
    { n: "الحلقة", j: "الحلقة بتتلامس مع وش المريض، فبتحدد مسافة الشعاع.", r: [2, 36, 44, 32] },
    { n: "أطقم مختلفة", j: "أطقم بألوان ومقاسات للقواطع والأضراس، وكلها بتتعرّض للحرارة قبل الاستخدام.", r: [50, 0, 50, 100] }
  ] },
  "tech3_28.webp": { parts: [
    { n: "رأس الأنبوبة", j: "رأس الأنبوبة فوق، والشعاع جاي عمودي.", r: [6, 2, 88, 10] },
    { n: "الشعاع", j: "الشعاع عمودي على الأسنان والفيلم، فبيبان التاج والكريستال بون.", r: [12, 12, 76, 46] },
    { n: "الأسنان", j: "الأسنان: البايتوينج بيصوّر تيجان الضواحك والأضراس العلوية والسفلية.", r: [10, 58, 80, 30] },
    { n: "الفيلم", j: "الفيلم قريب وموازي للأسنان، ومركوز ورا الأسنان المطلوبة.", r: [6, 88, 90, 10] }
  ] },
  "tech3_30.webp": { parts: [
    { n: "زاوية موجبة", j: "الزاوية الموجبة: الأنبوبة بتشاور لتحت (للأسنان العلوية).", r: [64, 8, 36, 32] },
    { n: "زاوية سالبة", j: "الزاوية السالبة: الأنبوبة بتشاور لفوق (للأسنان السفلية).", r: [64, 60, 36, 34] },
    { n: "دوران الرأس", j: "بتحرك مؤشر الموضع (PID) فبتغيّر الزاوية الرأسية.", r: [84, 34, 14, 26] },
    { n: "المريض", j: "المريض ثابت، اللي بيتحرك هو رأس الأنبوبة.", r: [2, 10, 34, 72] }
  ] },
  "tech4_22.webp": { parts: [
    { n: "الوضع على المريض", j: "الفيلم في حامل، والحلقة بتتلامس مع الوش.", r: [0, 0, 52, 52] },
    { n: "وضع الفيلم", j: "الفيلم في سقف الحنك، موازي للسن وبعيد عن السطح اللساني.", r: [0, 50, 50, 50] },
    { n: "صورة الأشعة", j: "اللاندماركس: العظم التربيقي، الصفيحة الصلبة، مسافة الرباط اللبي، والقناة اللبية.", r: [52, 52, 48, 48] }
  ] },
  "tech4_23.webp": { parts: [
    { n: "الوضع على المريض", j: "نفس التقنية للفك السفلي، والفيلم في أرضية الفم.", r: [0, 0, 52, 50] },
    { n: "وضع الفيلم", j: "الفيلم موازي للسن، والكتلة بتخلي السن والفيلم متوازيين.", r: [0, 50, 50, 50] },
    { n: "صورة الأشعة", j: "اللاندماركس: أرضية الجيب الأنفي، الحاجز بين الأسنان، غرف اللب، والحشوات المعدنية.", r: [52, 55, 48, 45] }
  ] },
  "tech4_4.webp": { parts: [
    { n: "الحلقة", j: "الحلقة بتتلامس مع الوش، فبتحدد مسافة الشعاع والزاوية.", r: [0, 2, 54, 42] },
    { n: "كتل العض", j: "كتل العض بألوان للقواطع والضواحك والأضراس.", r: [58, 2, 42, 50] },
    { n: "الأذرع", j: "الأذرع بتوصل الحلقة بالكتلة وتحافظ على الزاوية ثابتة.", r: [0, 48, 100, 50] }
  ] },
  "tech4_26.webp": { parts: [
    { n: "الفيلم", j: "الفيلم عمودي على الشعاع وموازي لمحور السن.", r: [20, 6, 10, 84] },
    { n: "السن", j: "السن موازي للفيلم، وده اللي بيقلل التشوه.", r: [26, 22, 16, 66] },
    { n: "الحامل", j: "الحامل بيمسك الفيلم ويبعد السطح اللساني عن الفيلم.", r: [2, 8, 24, 90] },
    { n: "مسافة الشعاع", j: "المسافة الطويلة بين البؤرة والفيلم بتقلل التكبير.", r: [36, 22, 30, 16] },
    { n: "رأس الأنبوبة", j: "رأس الأنبوبة في نهاية المؤشر، والشعاع عمودي على الفيلم.", r: [62, 8, 38, 84] }
  ] },
  "tech4_27.webp": { parts: [
    { n: "كتلة العض", j: "المريض بيعض على الكتلة، فبتثبت الفيلم في مكانه.", r: [42, 40, 12, 16] },
    { n: "الحلقة", j: "الحلقة بتلمس الوش، وده اللي بيحدد مسافة الشعاع والزاوية.", r: [56, 26, 20, 36] },
    { n: "الذراع", j: "الذراع بيوصل الحلقة بالأنبوبة.", r: [74, 42, 26, 10] },
    { n: "مسند الرأس", j: "راس المريض مسنود على الكرسي.", r: [2, 20, 34, 70] }
  ] },
  "tech4_38.webp": { parts: [
    { n: "الفك العلوي", j: "بيري-أبيكال للفك العلوي: 8 أفلام.", r: [2, 4, 94, 28] },
    { n: "البايتوينج", j: "4 بايتوينج في النص بيصوّروا تيجان الضواحك والأضراس.", r: [6, 32, 90, 26] },
    { n: "الفك السفلي", j: "8 بيري-أبيكال للفك السفلي.", r: [4, 60, 92, 34] }
  ] },
  "tech5_35.webp": { parts: [
    { n: "أمعاء متوسّعة", j: "حلقات أمعاء دقيقة متوسّعة بالغاز، علامة انسداد أو شلل معوي.", r: [20, 8, 66, 74] },
    { n: "الحوض", j: "الفيلم بيشمل لحد الارتفاق.", r: [30, 78, 40, 20] }
  ] },
  "tech5_34.webp": { parts: [
    { n: "الكلية اليمين", j: "الكليتين باينتين على جنبين العمود الفقري.", r: [22, 14, 16, 22] },
    { n: "الكلية الشمال", j: "الكليتين باينتين على جنبين العمود الفقري.", r: [60, 12, 18, 24] },
    { n: "العمود القطني", j: "العمود القطني في نص الصورة.", r: [42, 2, 16, 66] },
    { n: "الحوض", j: "الحوض والارتفاق، وده حد الفيلم السفلي.", r: [8, 66, 84, 32] }
  ] },
  "tech5_20.webp": { parts: [
    { n: "حصوة", j: "تكلس صغير في الكلية: حصوة، والكيه-يو-بي هو اللي بيبيّنها.", r: [60, 36, 12, 12] },
    { n: "العمود القطني", j: "العمود القطني.", r: [42, 2, 16, 64] },
    { n: "الحوض", j: "الحوض والوركين.", r: [12, 66, 78, 32] }
  ] },
  "tech5_25.webp": { parts: [
    { n: "بطن عادي", j: "بطن عادي: غاز في القولون بس، مش متوسّع.", r: [2, 2, 46, 96] },
    { n: "بطن متوسّع", j: "نفس البطن بحلقات متوسّعة بالغاز: انسداد.", r: [52, 2, 46, 96] }
  ] },
  "tech5_29.webp": { parts: [
    { n: "المريض واقف", j: "المريض واقف وظهره على الباكي الرأسي.", r: [10, 10, 32, 80] },
    { n: "الباكي الرأسي", j: "الباكي الرأسي شايل الفيلم.", r: [14, 4, 14, 84] },
    { n: "الأنبوبة الأفقية", j: "الشعاع أفقي، فبيبان مستويات الهواء والسائل.", r: [56, 22, 26, 22] },
    { n: "الحامل", j: "الأنبوبة على حامل بيتحرك في الارتفاع.", r: [78, 2, 20, 92] }
  ] },
  "tech5_33.webp": { parts: [
    { n: "الرئتين", j: "الرئتين.", r: [14, 8, 28, 52] },
    { n: "القلب", j: "القلب.", r: [46, 34, 14, 30] },
    { n: "الحجاب الحاجز", j: "الفيلم الصدري الواقف أحسن إسقاط لهواء تحت الحجاب.", r: [14, 58, 74, 10] },
    { n: "تحت الحجاب", j: "تحت الحجاب: هنا بيبان الهواء الحر لو فيه ثقب.", r: [24, 66, 52, 18] }
  ] },
  "tech6_3.webp": { parts: [
    { n: "العمود القطني", j: "العمود القطني.", r: [42, 2, 16, 58] },
    { n: "غاز الأمعاء", j: "غاز جوّه الأمعاء، وده طبيعي لو مش متوسّع.", r: [16, 20, 28, 32] },
    { n: "الحوض", j: "الحوض والارتفاق، وده حد الفيلم السفلي.", r: [10, 60, 80, 36] }
  ] },
  "tech6_2.webp": { parts: [
    { n: "جودة الصورة", j: "جودة الصورة بتنقسم لحاجتين: الوضوح والحدّة.", r: [33, 22, 34, 10] },
    { n: "الوضوح", j: "الوضوح = الكثافة + التباين.", r: [26, 42, 20, 10] },
    { n: "الكثافة", j: "الكثافة: من الفاتح للغامق.", r: [21, 62, 15, 10] },
    { n: "التباين", j: "التباين: الفرق الظاهر بين الكثافات.", r: [38, 62, 17, 10] },
    { n: "الحدّة", j: "الحدّة = التفاصيل + التشويه.", r: [57, 42, 22, 10] },
    { n: "التفاصيل", j: "التفاصيل: أصغر حاجة باينة في الصورة.", r: [50, 62, 16, 10] },
    { n: "التشويه", j: "التشويه: تغيّر في الحجم أو الشكل.", r: [66, 62, 16, 10] },
    { n: "الحجم والشكل", j: "نوعين: تشويه حجم (تكبير) وتشويه شكل (طول أو قصر).", r: [58, 82, 32, 10] }
  ] },
  "tech6_10.webp": { parts: [
    { n: "مستويات هواء وسائل", j: "مستويات هواء وسائل متعددة: علامة انسداد أمعاء.", r: [10, 12, 80, 50] },
    { n: "الحوض", j: "الفيلم الواقف بيشمل الحوض والارتفاق.", r: [10, 66, 80, 30] }
  ] },
  "tech6_15.webp": { parts: [
    { n: "مستويات الهواء والسائل", j: "في الوضع الواقف المعدة دايماً فيها مستوى، والقولون ممكن يبان فيه واحد أو اتنين.", r: [10, 8, 80, 45] },
    { n: "العمود القطني", j: "العمود القطني.", r: [44, 2, 14, 55] },
    { n: "الحوض", j: "الحوض.", r: [12, 66, 76, 30] }
  ] },
  "tech6_22.webp": { parts: [
    { n: "تكلسات متفرقة", j: "تكلسات صغيرة متفرقة: حصوات أو أجسام غريبة، والكيه-يو-بي بيحدد مكانها.", r: [20, 10, 60, 50] },
    { n: "العمود القطني", j: "العمود القطني.", r: [44, 2, 14, 55] },
    { n: "الحوض", j: "الحوض.", r: [12, 66, 76, 30] }
  ] },
  "tech6_26.webp": { parts: [
    { n: "تكلس في الحوض", j: "تكلس دايرة في الحوض: حصوة مثانة أو تكلس ورم دموي.", r: [44, 60, 16, 14] },
    { n: "الوركين", j: "مفاصل الورك.", r: [8, 4, 84, 32] },
    { n: "الارتفاق", j: "ارتفاق العانة، وده حد الفيلم السفلي.", r: [44, 74, 12, 18] }
  ] },
  "tech7_2.webp": { parts: [
    { n: "الفيلم", j: "فيلم صدري، والطبيب بيقارن الكثافات الخمسة فيه.", r: [52, 4, 38, 44] },
    { n: "الطبيب", j: "الطبيب بيقرأ الصورة، والترتيب من الأسطع للاغمق: معدن، عظم، نسيج رخو، دهن، غاز.", r: [10, 20, 50, 78] }
  ] },
  "tech7_11.webp": { parts: [
    { n: "الغاز", j: "الغاز أغمق كثافة، زي غاز القولون.", r: [30, 4, 40, 20] },
    { n: "العظم", j: "العظم أقل سطوعاً من المعدن وأكتر من الأنسجة الرخوة.", r: [10, 36, 80, 32] },
    { n: "الأنسجة الرخوة", j: "الأنسجة الرخوة (ماء) في النص بين العظم والدهن.", r: [20, 70, 60, 26] }
  ] },
  "tech7_13.webp": { parts: [
    { n: "الأشعة البسيطة", j: "أشعة بسيطة: شعاع عريض مؤيّن، والصورة حسب كثافة الجسم.", r: [2, 4, 18, 92] },
    { n: "السي تي", j: "سي تي: مقاطع بالمحور.", r: [20, 4, 20, 92] },
    { n: "الرنين المغناطيسي", j: "إم آر آي: بدون أشعة مؤيّنة.", r: [42, 2, 20, 94] },
    { n: "السونار", j: "السونار: موجات صوتية، من غير أشعة.", r: [64, 4, 18, 92] },
    { n: "الأشعة التداخلية", j: "أشعة تداخلية: قسطرة وتصوير الأوعية.", r: [84, 2, 14, 94] }
  ] },
  "tech8_3.webp": { parts: [
    { n: "الرئتين", j: "الرئتين: المنطقة السوداء = غاز.", r: [12, 8, 30, 50] },
    { n: "القلب", j: "القلب: كثافة نسيج رخو.", r: [44, 36, 16, 30] },
    { n: "الأضلاع", j: "الأضلاع: كثافة عظم.", r: [10, 10, 80, 46] },
    { n: "الحجاب الحاجز", j: "الحجاب الحاجز.", r: [12, 58, 76, 10] }
  ] },
  "tech8_6.webp": { parts: [
    { n: "المعدة", j: "فقاعة الهواء في المعدة تحت الحجاب.", r: [56, 66, 22, 18] },
    { n: "الرئتين", j: "الرئتين.", r: [12, 8, 30, 50] },
    { n: "القلب", j: "القلب.", r: [44, 36, 16, 30] }
  ] },
  "tech8_11.webp": { parts: [
    { n: "البؤرة", j: "البؤرة (الفوكال سبوت) في القمة.", r: [44, 0, 12, 10] },
    { n: "الجسم", j: "الجسم اللي بيتصور.", r: [24, 42, 52, 10] },
    { n: "الظل", j: "ظل الجسم على الفيلم أوسع من الجسم: ده الـ unsharpness الهندسي.", r: [14, 52, 72, 36] },
    { n: "الفيلم", j: "الفيلم في القاعدة.", r: [2, 88, 96, 12] }
  ] },
  "tech9_17.webp": { parts: [
    { n: "خطوط سايلة", j: "خطوط كأنها محلول سايل: مطوّر على رولرات الكروس أوفر.", r: [50, 4, 50, 58] },
    { n: "خطوط أفقية", j: "الخطوط الأفقية = hesitation marks، لما الفيلم يقف لحظة في البروسيسور.", r: [50, 30, 50, 30] },
    { n: "الكابشن", j: "بيشرح سببين: محلول نازل على الفيلم، والفيلم وقف في البروسيسور.", r: [0, 62, 100, 38] }
  ] },
  "tech9_11.webp": { parts: [
    { n: "بقع الأرتيفاكت", j: "بقع ورشّ من المعالجة الكيميائية بتمنع رؤية التشريح.", r: [0, 0, 26, 60] },
    { n: "العمود القطني", j: "التشريح لسه باين في النص، لكن البقع بتداري التفاصيل.", r: [42, 4, 16, 56] },
    { n: "بقع يمين", j: "نفس البقع على الناحية التانية.", r: [74, 0, 26, 60] }
  ] },
  "tech9_12.webp": { parts: [
    { n: "خطوط أفقية", j: "خطوط أفقية = hesitation marks من وقفة الفيلم.", r: [0, 58, 100, 20] },
    { n: "مفصل صناعي", j: "مفصل ورك صناعي، والخطوط باينة على طول الفيلم.", r: [62, 26, 20, 60] }
  ] },
  "tech9_28.webp": { parts: [
    { n: "علامات على الفيلم", j: "الأسهم بتشاور على عيوب: خطوط وبقع على الفيلم نفسه.", r: [30, 20, 52, 60] },
    { n: "الأصابع", j: "صورة أصابع، والعيوب باينة على طول العظام.", r: [2, 20, 96, 70] }
  ] },
  "tech9_31.webp": { parts: [
    { n: "لون بني", j: "اللون البني = dichroic stain من ثيوسلفات فاضلة (hypo retention).", r: [2, 2, 96, 20] },
    { n: "الرئتين", j: "الرئتين، والعيوب بتمنع التقييم الكامل.", r: [12, 20, 32, 50] }
  ] },
  "tech9_32.webp": { parts: [
    { n: "السهم", j: "السهم بيشاور على علامة صغيرة على حافة عظمة الكعب، من أمثلة الأرتيفاكتس.", r: [60, 78, 40, 22] },
    { n: "الكعب", j: "عظمة الكعب، والعلامة اللي السهم عليها هي العيب في الفيلم.", r: [18, 20, 50, 62] }
  ] },
  "tech10_37.webp": { parts: [
    { n: "قمة الرئة", j: "قمة الرئة أعلى القفص، تحت الترقوة.", r: [20, 4, 30, 10] },
    { n: "القصبة الهوائية", j: "القصبة في النص، وميلها البسيط لليمين طبيعي.", r: [44, 4, 12, 18] },
    { n: "الحد الأيمن", j: "الحد الأيمن للقلب: الوريد الأجوف العلوي فوق والأذين الأيمن تحت.", r: [34, 28, 14, 16] },
    { n: "القوس الأبهري", j: "القوس الأبهري بيعمل نتوء على الناحية الشمال.", r: [50, 20, 16, 8] },
    { n: "القلب", j: "القلب: الحد الشمال للبطين الأيسر، والقمة تحت.", r: [46, 40, 22, 18] },
    { n: "الحجاب الأيمن", j: "الحجاب الأيمن أعلى من الشمال بـ 1-1.5 سم.", r: [16, 64, 32, 10] },
    { n: "الزاوية الضلعية", j: "الزاوية الضلعية الحجابية لازم تكون حادة.", r: [16, 72, 22, 10] },
    { n: "غاز المعدة", j: "فقاعة غاز تحت الحجاب الشمال.", r: [50, 82, 22, 8] }
  ] },
  "tech10_43.webp": { parts: [
    { n: "قمة الرئة", j: "قمة الرئة أعلى الفيلم الجانبي.", r: [28, 6, 32, 10] },
    { n: "القص", j: "القص في المقدمة.", r: [64, 22, 16, 14] },
    { n: "الفقارات", j: "الفقارات الصدرية ورا، والكثافة بتقل من فوق لتحت.", r: [14, 40, 24, 22] },
    { n: "منطقة الهيلر", j: "الدايرة المتقطعة على الهيلر: الجذع الرئوي والقصبات.", r: [38, 28, 22, 16] },
    { n: "القلب", j: "القلب في المقدمة تحت القص.", r: [60, 44, 20, 18] },
    { n: "الحجاب", j: "الحجاب: اليمين بيكمل لحد الصدر قدام، والشمال بيقف عند حد القلب.", r: [18, 72, 32, 10] },
    { n: "الزوايا", j: "الزوايا الضلعية الحجابية ورا.", r: [16, 84, 32, 10] }
  ] },
  "tech10_12.webp": { parts: [
    { n: "فيلم فاتح", j: "قليل الفوتونات: أجسام الفقرات مش باينة من ورا القلب.", r: [0, 0, 34, 62] },
    { n: "فيلم وسط", j: "الفقرات بتبان بالعافية.", r: [26, 10, 32, 66] },
    { n: "فيلم مناسب", j: "الاختراق الكافي: أجسام الفقرات بتبان من ورا القلب.", r: [48, 22, 52, 78] }
  ] },
  "tech10_28.webp": { parts: [
    { n: "الوريد الأجوف العلوي", j: "الحد الأيمن فوق = الوريد الأجوف العلوي.", r: [34, 10, 14, 22] },
    { n: "الأذين الأيمن", j: "الحد الأيمن تحت = الأذين الأيمن.", r: [18, 46, 18, 18] },
    { n: "البطين الأيمن", j: "البطين الأيمن في المقدمة، ومش بيعمل حد في الصورة الأمامية.", r: [34, 50, 28, 28] },
    { n: "الحد الشمال", j: "الحد الشمال = البطين الأيسر.", r: [60, 46, 14, 22] },
    { n: "القوس الأبهري", j: "القوس الأبهري أعلى الحد الشمال.", r: [52, 16, 20, 10] },
    { n: "الجذع الرئوي", j: "الجذع الرئوي تحت القوس.", r: [52, 26, 20, 8] },
    { n: "الزائدة الأذينية", j: "الزائدة الأذينية الشمال تحت الجذع الرئوي.", r: [52, 34, 20, 8] },
    { n: "قمة القلب", j: "قمة القلب = البطين الأيسر.", r: [56, 64, 24, 10] }
  ] },
  "tech10_30.webp": { parts: [
    { n: "النهايات الإنسية", j: "النهاية الإنسية للترقوة يمين وشمال، والمسافة للشوكة لازم تكون متساوية.", r: [4, 26, 22, 28] },
    { n: "الخط", j: "الخط بين النهايتين بيبين المسافتين.", r: [20, 28, 60, 20] },
    { n: "الشوكة", j: "الشوكة في النص؛ لو قرّبت من ترقوة يبقى فيه دوران والرئة في الناحية دي تبان أغمق.", r: [42, 18, 16, 62] }
  ] },
  "tech11_27.webp": { parts: [
    { n: "التجويف الأنفي", j: "التجويف الأنفي فوق، بيسخّن ويرطّب الهوا.", r: [20, 8, 22, 12] },
    { n: "البلعوم", j: "البلعوم أنبوبة عضلية مشتركة بين التنفس والهضم.", r: [40, 16, 18, 14] },
    { n: "الحنجرة", j: "الحنجرة من C4 لـ C6، صندوق الصوت.", r: [40, 28, 18, 10] },
    { n: "القصبة", j: "القصبة حلقات غضروفية على شكل C من C6 لحد الكارينا.", r: [40, 34, 16, 16] },
    { n: "الرئة اليمين", j: "الرئة اليمين 3 فصوص.", r: [16, 44, 22, 26] },
    { n: "الفص الأوسط", j: "الفص الأوسط موجود في اليمين بس.", r: [16, 64, 22, 10] },
    { n: "الرئة الشمال", j: "الشمال فصين بس.", r: [60, 44, 22, 26] },
    { n: "القلب", j: "القلب في المنصف الأوسط.", r: [44, 64, 20, 14] }
  ] },
  "tech11_4.webp": { parts: [
    { n: "التجويف الأنفي", j: "الجزء العلوي: الأنف والتجويف الأنفي.", r: [40, 6, 20, 12] },
    { n: "الحنجرة", j: "الحنجرة بين البلعوم والقصبة.", r: [44, 26, 12, 8] },
    { n: "القصبة", j: "القصبة بحلقات C، وبتنقسم لشعبتين.", r: [44, 32, 12, 18] },
    { n: "الشجرة الشعبية", j: "الشجرة الشعبية جوه الرئة.", r: [40, 46, 20, 22] },
    { n: "الرئة", j: "الرئتين: تبادل الأكسجين وثاني أكسيد الكربون.", r: [22, 44, 22, 26] },
    { n: "الحجاب الحاجز", j: "الحجاب بيفصل الصدر عن البطن، وبينقبض في الشهيق.", r: [26, 78, 46, 16] }
  ] },
  "tech11_11.webp": { parts: [
    { n: "التجويف الأنفي", j: "البلعوم الأنفي: هوا بس.", r: [10, 8, 50, 20] },
    { n: "سقف الحلق", j: "سقف الحلق بيفصل الأنف عن الفم.", r: [28, 30, 34, 10] },
    { n: "الفم واللسان", j: "البلعوم الفموي: هوا وأكل.", r: [14, 40, 40, 26] },
    { n: "لسان المزمار", j: "لسان المزمار بيقفل الحنجرة وقت البلع.", r: [40, 54, 14, 10] },
    { n: "الحنجرة", j: "الحنجرة C4-C6.", r: [44, 62, 16, 14] },
    { n: "القصبة", j: "حلقات القصبة تحت الحنجرة.", r: [50, 76, 16, 20] },
    { n: "الفقارات", j: "الفقارات العنقية ورا.", r: [78, 8, 18, 84] }
  ] },
  "tech11_24.webp": { parts: [
    { n: "شهيق", j: "الشهيق: الحجاب بينقبض وينزل، الصدر يتوسع والهوا يدخل.", r: [0, 0, 50, 14] },
    { n: "زفير", j: "الزفير: الحجاب يرتخي ويطلع، والهوا يخرج.", r: [52, 0, 48, 14] },
    { n: "الحجاب في الشهيق", j: "الحجاب نزل واتسطح.", r: [8, 70, 34, 16] },
    { n: "الحجاب في الزفير", j: "الحجاب طلع لشكله المقوّس.", r: [58, 70, 34, 14] },
    { n: "الضلوع", j: "الضلوع بتتحرك مع التنفس.", r: [0, 20, 12, 50] }
  ] },
  "tech12_20.webp": { parts: [
    { n: "الخط المركزي", j: "الخط المركزي لازم يعدي في نص المسافة بين الترقوتين.", r: [46, 8, 10, 52] },
    { n: "النهاية الإنسية", j: "المسافة بين النهاية الإنسية للترقوة والخط المركزي مش متساوية = دوران.", r: [22, 14, 24, 16] },
    { n: "الكابشن", j: "الكابشن: الفيلم مش متمركز والمسافات غير متساوية.", r: [24, 80, 52, 12] }
  ] },
  "tech12_17.webp": { parts: [
    { n: "الضلوع الخلفية", j: "الضلوع الخلفية: لازم 10 باينة في الشهيق الكامل.", r: [4, 16, 30, 66] },
    { n: "الضلوع الأمامية", j: "الضلوع الأمامية: 6 كفاية للشهيق الكامل.", r: [58, 22, 28, 58] },
    { n: "العدّ", j: "الأرقام هي عدّ الضلوع على الفيلم.", r: [6, 6, 24, 20] }
  ] },
  "tech12_4.webp": { parts: [
    { n: "التجويف الأنفي", j: "التجويف الأنفي أول الطريق.", r: [40, 6, 20, 12] },
    { n: "التجويف الفموي", j: "التجويف الفموي تحت الأنف.", r: [40, 20, 18, 10] },
    { n: "الحنجرة", j: "الحنجرة بين البلعوم والقصبة.", r: [44, 26, 12, 8] },
    { n: "القصبة", j: "القصبة وبتنقسم لشعبتين.", r: [44, 32, 12, 18] },
    { n: "الرئتين", j: "الرئتين، وحواليهم الغشاء الجنبي.", r: [22, 44, 22, 26] },
    { n: "الحجاب الحاجز", j: "الحجاب الحاجز تحت الرئتين.", r: [26, 78, 46, 16] }
  ] },
  "tech12_14.webp": { parts: [
    { n: "الرئة اليمين", j: "التفاصيل في الرئة ضعيفة، فالتقييم صعب.", r: [6, 14, 40, 52] },
    { n: "منطقة فاتحة", j: "منطقة فاتحة من غير تفاصيل تشريحية، بتمنع تقييم الجزء ده.", r: [0, 66, 42, 34] }
  ] },
  "tech12_22.webp": { parts: [
    { n: "فقدان حد القلب", j: "فقدان حد القلب الأيمن = علامة على كونسوليديشين ملاصق للقلب.", r: [44, 66, 32, 10] },
    { n: "الكونسوليديشين", j: "منطقة بيضا في الفص الأوسط الأيمن.", r: [28, 78, 32, 10] },
    { n: "الرئة الشمال", j: "الرئة الشمال للمقارنة.", r: [58, 28, 26, 32] }
  ] },
  "tech12_23.webp": { parts: [
    { n: "لوح الكتف", j: "لوح الكتف لازم يتزحزح برا الرئة؛ لو غطيها يبقى خطأ وضعية.", r: [2, 24, 26, 16] },
    { n: "الترقوة", j: "الترقوة، والمفروض الترقوتين في مستوى واحد.", r: [56, 12, 28, 12] },
    { n: "الضلع", j: "الضلوع.", r: [60, 32, 26, 12] },
    { n: "الفقارة", j: "الفقارات الصدرية لازم تبان من ورا القلب.", r: [38, 48, 26, 14] }
  ] },
  "tech13_29.webp": { parts: [
    { n: "المعالم من الجانب", j: "من الجانب: صماخ الأذن، الزاوية، الجلابيلا.", r: [2, 20, 46, 56] },
    { n: "المعالم من قدام", j: "من قدام: الجلابيلا والنازيون والحجاج.", r: [50, 20, 44, 56] },
    { n: "القائمة", j: "سبعة معالم أساسية لوضعية الجمجمة.", r: [2, 72, 44, 26] }
  ] },
  "tech13_30.webp": { parts: [
    { n: "الرسم الجانبي", j: "جانبي: القمة، الإينيون، صماخ الأذن، الزاوية الخارجية للعين.", r: [4, 10, 44, 50] },
    { n: "الرسم الأمامي", j: "أمامي: تحت الحجاج، النازيون، الجلابيلا.", r: [50, 10, 44, 50] },
    { n: "المفتاح", j: "المفتاح بيسمّي كل رقم.", r: [4, 66, 46, 30] }
  ] },
  "tech13_36.webp": { parts: [
    { n: "خط الجلابيلا", j: "GML: من الجلابيلا لصماخ الأذن.", r: [8, 18, 46, 10] },
    { n: "خط الحجاج الصماخي", j: "OML: من الزاوية الخارجية للعين لمركز صماخ الأذن، وهو خط الأساس الأصلي.", r: [8, 32, 46, 8] },
    { n: "خط ريد", j: "IOML = خط ريد القديم: من الحد السفلي للحجاج لصماخ الأذن.", r: [6, 42, 44, 10] },
    { n: "صماخ الأذن", j: "EAM: النقطة اللي الخطوط بتتجمع عندها.", r: [58, 42, 26, 12] },
    { n: "الإينيون", j: "الإينيون: البروز القذالي الخارجي.", r: [84, 38, 14, 12] }
  ] },
  "tech13_39.webp": { parts: [
    { n: "من غير وسادة", j: "من غير وسادة الرقبة مش مفرودة كفاية.", r: [2, 8, 46, 62] },
    { n: "بوسادة", j: "بالوسادة الراس بيتعدل وخط الأساس يستقيم.", r: [52, 8, 46, 62] },
    { n: "الخط الأحمر", j: "الخط الأحمر = خط الأساس، لازم يبقى عمودي على الفيلم.", r: [14, 18, 32, 22] }
  ] },
  "tech13_40.webp": { parts: [
    { n: "من غير سند", j: "الخط بين العينين مايل، يبقى الراس مش مستوي.", r: [2, 6, 46, 72] },
    { n: "بسند", j: "بسند صغير تحت الراس الخط بقى عمودي على الفيلم.", r: [52, 6, 46, 72] },
    { n: "الخط الأحمر", j: "الخط الأحمر = خط ما بين العينين.", r: [16, 20, 28, 24] }
  ] },
  "tech13_41.webp": { parts: [
    { n: "من غير وسادة", j: "الرقبة مش مفرودة كفاية فالخط مايل.", r: [2, 4, 46, 74] },
    { n: "بوسادة تحت الرقبة", j: "الوسادة بتفرش الرقبة والخط يستقيم.", r: [52, 4, 46, 74] },
    { n: "الخط الأحمر", j: "الخط الأحمر = اتجاه الشعاع بالنسبة لخط الأساس.", r: [10, 2, 26, 18] }
  ] },
  "tech13_42.webp": { parts: [
    { n: "على مسند", j: "الراس على مسند، والخط بين العينين عمودي.", r: [2, 4, 44, 84] },
    { n: "على الترابيزة", j: "الراس على الترابيزة مباشرة.", r: [52, 4, 46, 84] },
    { n: "الخط الأحمر", j: "خط ما بين العينين لازم يبقى عمودي على الفيلم.", r: [26, 18, 14, 32] }
  ] },
  "tech14_4.webp": { parts: [
    { n: "الوضع", j: "الوضع: الراس لاترال حقيقي، والشعاع بيتظبط على مستوى خط الأساس.", r: [0, 6, 34, 88] },
    { n: "الفيلم", j: "الفيلم اللاترال: الجمجمة كلها من غير ميل أو دوران.", r: [36, 4, 62, 86] },
    { n: "الكابشن", j: "الكابشن بيوصف حالة: استئصال جراحي للعظم الجبهي.", r: [36, 88, 62, 10] }
  ] },
  "tech14_11.webp": { parts: [
    { n: "الثقبة العظمى", j: "الثقبة العظمى في النص = دليل على وضعية سليمة.", r: [38, 54, 26, 12] },
    { n: "الهرم الصخري", j: "الهرم الصخري للعظم الصدغي.", r: [20, 50, 28, 12] },
    { n: "ظهر السرج", j: "ظهر السرج التركي بيتسقط جوه الثقبة العظمى في التاون.", r: [42, 64, 28, 10] },
    { n: "العظم القذالي", j: "العظم القذالي.", r: [10, 28, 30, 12] },
    { n: "العظم الجداري", j: "العظم الجداري.", r: [52, 18, 28, 12] }
  ] },
  "tech14_16.webp": { parts: [
    { n: "الحاجز الأنفي", j: "الحاجز الأنفي في النص.", r: [26, 12, 20, 10] },
    { n: "الجيب الوتدي", j: "الجيب الوتدي في النص.", r: [40, 34, 18, 10] },
    { n: "الثقبة البيضية", j: "الثقبة البيضية والمدورة.", r: [22, 32, 20, 10] },
    { n: "الهرم الصخري", j: "الهرم الصخري.", r: [22, 50, 22, 10] },
    { n: "الثقبة العظمى", j: "الثقبة العظمى في النص تحت.", r: [40, 60, 24, 10] },
    { n: "النتوء الخشائي", j: "النتوء الخشائي.", r: [12, 64, 22, 10] },
    { n: "الفك السفلي", j: "الفك السفلي.", r: [58, 30, 26, 10] },
    { n: "الكابشن", j: "SMV: الشعاع عمودي على خط IOML.", r: [20, 88, 60, 10] }
  ] },
  "tech14_20.webp": { parts: [
    { n: "فيلم أول", j: "SMV سليم: المسافة من حد الجمجمة للمفصل الفكي متساوية.", r: [0, 4, 48, 92] },
    { n: "فيلم تاني", j: "SMV مايل: المسافات مش متساوية = tilt.", r: [52, 4, 48, 92] }
  ] },
  "tech14_21.webp": { parts: [
    { n: "فيلم أول", j: "SMV بتمدد أقل للرقبة.", r: [0, 6, 46, 88] },
    { n: "فيلم تاني", j: "SMV بتمدد أكتر، فالقاعدة بتفتح.", r: [52, 6, 48, 88] }
  ] },
  "tech14_37.webp": { parts: [
    { n: "الجيب الجبهي", j: "الجيب الجبهي فوق.", r: [40, 14, 30, 10] },
    { n: "الخلايا الغربالية", j: "الخلايا الغربالية في النص.", r: [16, 24, 26, 10] },
    { n: "الجيب الفكي", j: "الجيب الفكي: أكبر جيب، وحدوده لازم تبان.", r: [52, 42, 30, 12] },
    { n: "الوجنة", j: "عظم الوجنة.", r: [6, 46, 24, 12] },
    { n: "الهرم الصخري", j: "الهرم الصخري: لازم يبان تحت الجيب الفكي في الووترز.", r: [56, 62, 28, 10] },
    { n: "الكابشن", j: "ووترز: OML بزاوية 37 درجة مع الفيلم.", r: [14, 88, 72, 10] }
  ] },
  "tech14_40.webp": { parts: [
    { n: "الحاجز الأنفي", j: "الحاجز الأنفي العظمي في النص.", r: [44, 10, 16, 34] },
    { n: "الجيب الفكي", j: "الجيب الفكي من الناحية.", r: [68, 24, 28, 12] },
    { n: "الجيب الوتدي", j: "الجيب الوتدي في النص.", r: [10, 44, 30, 12] },
    { n: "القوس الوجنية", j: "القوس الوجنية.", r: [4, 52, 24, 12] },
    { n: "الفك السفلي", j: "الفك السفلي.", r: [68, 38, 28, 12] }
  ] },
  "tech15_4.webp": { parts: [
    { n: "الجيب الجبهي", j: "الجيب الجبهي فوق الحجاج، في العظم الجبهي.", r: [39, 9, 12, 14] },
    { n: "الخلايا الغربالية", j: "الخلايا الغربالية خلايا صغيرة كتير بين العين والأنف.", r: [45, 19, 15, 15] },
    { n: "الجيب الوتدي", j: "الجيب الوتدي جوّه جسم العظم الوتدي، وراء الغربالية.", r: [54, 24, 13, 14] },
    { n: "الجيب الفكي", j: "الجيب الفكي أكبر الجيوب، تحت العين وفوق الأسنان.", r: [40, 41, 16, 12] },
    { n: "الكيس الدمعي", j: "الكيس الدمعي جانب الأنف، مش جيب هوائي.", r: [40, 23, 6, 8] },
    { n: "القرينة العلوية", j: "القرينة العلوية: لفة عظمية في سقف الأنف.", r: [45, 33, 14, 7] },
    { n: "القرينة الوسطى", j: "القرينة الوسطى، تحتها بيفتح الجيب الفكي والغربالية.", r: [45, 40, 14, 7] },
    { n: "القرينة السفلية", j: "القرينة السفلية أكبر قرينة، عظمة لوحدها.", r: [44, 46, 14, 7] },
    { n: "التجويف الفموي", j: "التجويف الفموي، وسقفه الحنك الصلب.", r: [30, 58, 16, 14] }
  ] },
  "tech15_7.webp": { parts: [
    { n: "الجيب الجبهي", j: "الجيب الجبهي: أكبر الجيوب اختلافًا من واحد للتاني.", r: [1, 13, 40, 11] },
    { n: "الاختلاف", j: "شكله وحجمه مختلف في كل إنسان، زي البصمة.", r: [2, 29, 86, 11] },
    { n: "بيغيب في 5%", j: "بيغيب خالص في 5% من الناس.", r: [2, 54, 80, 9] },
    { n: "شكل L", j: "شكله تقريبًا زي حرف L.", r: [2, 66, 55, 9] }
  ] },
  "tech15_9.webp": { parts: [
    { n: "الوضع", j: "الراس لاترال، والجنب المهتم قريب من الفيلم.", r: [59, 20, 34, 28] },
    { n: "الفيلم", j: "الفيلم: الجيوب متراكبة، والوتدي باين لوحده.", r: [59, 53, 34, 42] },
    { n: "الـ CP", j: "الـ CP على الوجنة، في نص المسافة بين الزاوية الخارجية للعين وصماخ الأذن.", r: [1, 80, 56, 9] }
  ] },
  "tech15_12.webp": { parts: [
    { n: "الوضع", j: "الأنف والجبهة على الترابيزة والذقن مرفوع لفوق.", r: [59, 20, 34, 29] },
    { n: "الفيلم", j: "كالدويل: الجيب الجبهي والخلايا الغربالية الأمامية.", r: [56, 53, 40, 42] },
    { n: "الـ CP", j: "الـ CP بيخرج من النازيون.", r: [1, 80, 56, 9] }
  ] },
  "tech15_14.webp": { parts: [
    { n: "الوضع", j: "الرقبة مفرودة والراس مستندة على قمتها.", r: [52, 20, 44, 31] },
    { n: "الفيلم", j: "الهرم الصخري والقناة السمعية الداخلية من الناحيتين.", r: [62, 53, 32, 42] },
    { n: "الـ CP", j: "الـ CP في نص المسافة بين زاويتي الفك، 4 سم تحت الارتفاق.", r: [1, 84, 56, 9] }
  ] },
  "tech16_27.webp": { parts: [
    { n: "الإسقاط", j: "إسقاط PA للجمجمة، الشعاع عمودي 0 درجة.", r: [8, 5, 42, 12] },
    { n: "الفيلم", j: "القحف كله باين، والأهرامات الصخرية مالية الحجاج = مفيش دوران.", r: [1, 13, 45, 75] },
    { n: "الوضع واقف", j: "الجبهة والأنف لمسين الفيلم، والـ OML عمودي عليه.", r: [50, 3, 48, 54] },
    { n: "من ناحية تانية", j: "نفس الوضع: الذقن مضموم والـ MSP على نص الباكي.", r: [50, 61, 48, 35] }
  ] },
  "tech16_8.webp": { parts: [
    { n: "العظم الجبهي", j: "العظم الجبهي قدام، وبيشيل الجيب الجبهي.", r: [10, 8, 22, 18] },
    { n: "العظم الجداري", j: "العظم الجداري: أكبر عظمين في القحف.", r: [45, 5, 26, 20] },
    { n: "العظم الوتدي", j: "الجناح الكبير للعظم الوتدي.", r: [32, 38, 11, 14] },
    { n: "العظم الصدغي", j: "العظم الصدغي: فيه صماخ الأذن والناتئ الخشائي.", r: [57, 48, 17, 22] },
    { n: "العظم القذالي", j: "العظم القذالي وراء، وفيه الثقبة العظمى.", r: [81, 45, 15, 22] },
    { n: "الدرز الإكليلي", j: "الدرز الإكليلي بين الجبهي والجداري.", r: [41, 12, 9, 26] },
    { n: "الناتئ الخشائي", j: "الناتئ الخشائي وراء الأذن.", r: [61, 71, 12, 10] },
    { n: "الناتئ الإبري", j: "الناتئ الإبري رفيع ونازل من الصدغي.", r: [54, 79, 11, 10] }
  ] },
  "tech16_4.webp": { parts: [
    { n: "عظام القحف", j: "8 عظام قحفية بتعمل صندوق بيحمي المخ.", r: [24, 14, 32, 26] },
    { n: "عظام الوش", j: "14 عظمة وش: بتدي الشكل وتحمي بداية التنفس والهضم.", r: [18, 58, 28, 28] },
    { n: "الفك السفلي", j: "الفك السفلي: العظمة الوحيدة المتحركة في الوش.", r: [20, 78, 18, 14] }
  ] },
  "tech16_11.webp": { parts: [
    { n: "الغلابيلا", j: "الغلابيلا: النتوء الناعم بين الحاجبين.", r: [72, 33, 20, 10] },
    { n: "الأخدود فوق الحجاج", j: "الأخدود فوق الحجاج، فوق العين.", r: [3, 33, 32, 14] },
    { n: "الأكانثيون", j: "الأكانثيون: قاعدة الحاجز الأنفي، والـ CR بيخرج منه في ووترز.", r: [74, 58, 20, 10] },
    { n: "نقطة الذقن", j: "نقطة الذقن: أعلى نقطة في منتصف الذقن.", r: [74, 75, 22, 10] }
  ] },
  "tech16_12.webp": { parts: [
    { n: "القمة", j: "القمة: أعلى نقطة في القحف.", r: [78, 4, 18, 10] },
    { n: "النازيون", j: "النازيون: التقاطع بين العظم الأنفي والجبهي.", r: [22, 35, 22, 10] },
    { n: "الغلابيلا", j: "الغلابيلا: النتوء بين الحاجبين.", r: [3, 35, 20, 9] },
    { n: "الأكانثيون", j: "الأكانثيون: قاعدة الأنف فوق الشفة.", r: [3, 55, 24, 9] },
    { n: "الإنيون", j: "الإنيون: النتوء القذالي الخارجي.", r: [74, 60, 22, 10] },
    { n: "الغونيون", j: "الغونيون: زاوية الفك السفلي، بتتلمس بسهولة.", r: [70, 70, 26, 10] },
    { n: "نقطة الذقن", j: "نقطة الذقن: أعلى نتوء الذقن.", r: [3, 70, 24, 9] }
  ] },
  "tech16_14.webp": { parts: [
    { n: "المستوى الناصف", j: "المستوى الناصف لازم يبقى عمودي على منتصف الباكي.", r: [28, 3, 30, 10] },
    { n: "خط ما بين الحدقتين", j: "خط ما بين الحدقتين: بيوازي الفيلم عشان مفيش ميل للراس.", r: [6, 44, 28, 10] }
  ] },
  "tech17_7.webp": { parts: [
    { n: "الانحناء العنقي", j: "العنقي مقعّر (لوردوز)، بيتكوّن لما الطفل يشيل راسه ويقعد.", r: [1, 14, 24, 12] },
    { n: "الانحناء الصدري", j: "الصدري محدّب للخلف (كايفوز)، موجود من الولادة.", r: [1, 36, 24, 12] },
    { n: "الانحناء القطني", j: "القطني مقعّر، بيتكوّن لما الطفل يمشي.", r: [1, 55, 24, 12] },
    { n: "الانحناء العجزي", j: "العجزي محدّب، من الولادة.", r: [1, 78, 24, 12] },
    { n: "الكايفوز", j: "الكايفوز: تحدّب صدري زايد.", r: [30, 49, 26, 10] },
    { n: "اللوردوز", j: "اللوردوز: تقعّر قطني زايد.", r: [30, 71, 26, 10] }
  ] },
  "tech17_9.webp": { parts: [
    { n: "عمود طبيعي", j: "العمود الطبيعي بانحناءاته.", r: [18, 50, 20, 14] },
    { n: "كايفوز", j: "الكايفوز: تحدّب زايد في الصدري.", r: [52, 50, 20, 14] },
    { n: "لوردوز", j: "اللوردوز: تقعّر قطني زايد، بيبان في الحمل والسمنة.", r: [82, 40, 16, 22] }
  ] },
  "tech17_4.webp": { parts: [
    { n: "العنقية (7)", j: "7 فقرات عنقية، أولها الأطلس والمحور.", r: [2, 17, 24, 10] },
    { n: "الصدرية (12)", j: "12 فقرة صدرية، كل واحدة ليها زوج ضلوع.", r: [2, 40, 24, 10] },
    { n: "القطنية (5)", j: "5 فقرات قطنية، أجسامها أكبر وأتخن.", r: [2, 68, 24, 10] },
    { n: "العجز", j: "العجز: 5 فقرات ملتحمة، جدار الحوض الخلفي.", r: [3, 85, 20, 8] },
    { n: "العصعص", j: "العصعص: 3 لـ 5 فقرات ملتحمة، بقية الذيل.", r: [3, 92, 20, 7] },
    { n: "الأقراص", j: "الأقراص: غضروف ليفي بين الفقرات بيستقبل الضغط.", r: [50, 46, 20, 10] },
    { n: "الانحناء الصدري", j: "الصدري محدّب للخلف.", r: [84, 38, 14, 10] },
    { n: "الانحناء القطني", j: "القطني مقعّر.", r: [84, 67, 14, 10] }
  ] },
  "tech17_16.webp": { parts: [
    { n: "الأطلس C1", j: "الأطلس: من غير جسم، قوسين بس.", r: [28, 6, 44, 12] },
    { n: "السن", j: "السن بتاع C2 هو محور دوران الراس.", r: [36, 15, 26, 9] },
    { n: "الأقراص", j: "أقراص غضروفية بين كل فقرتين.", r: [8, 40, 26, 16] },
    { n: "الناتئ الشوكي", j: "الناتئ الشوكي للخلف، وبيتلمس في الرقبة.", r: [58, 46, 34, 16] }
  ] },
  "tech17_17.webp": { parts: [
    { n: "القوس الأمامي", j: "القوس الأمامي لـ C1.", r: [38, 8, 24, 13] },
    { n: "السن", j: "السن بتاع C2 واقف في النص، بيثبته الرباط المستعرض.", r: [42, 14, 16, 17] },
    { n: "الوجهان العلويان", j: "الوجهان العلويان الكبيران بيستقبلوا اللقمتين القذاليتين.", r: [21, 18, 19, 22] },
    { n: "النتوء العرضي", j: "النتوء العرضي فيه ثقبة عرضية للشريان الفقري.", r: [2, 38, 16, 12] },
    { n: "النتوء الخلفي", j: "النتوء الخلفي: بقية الناتئ الشوكي.", r: [38, 84, 24, 11] }
  ] },
  "tech17_19.webp": { parts: [
    { n: "الكتلة الجانبية", j: "الكتلة الجانبية لـ C1 على الجنبين.", r: [14, 24, 20, 22] },
    { n: "السن وجسم C2", j: "السن وجسم C2 باينين في نص الفم المفتوح.", r: [36, 22, 28, 26] }
  ] },
  "tech17_21.webp": { parts: [
    { n: "المفصل الضلعي المستعرض", j: "المفصل الضلعي المستعرض: الضلع مع الناتئ المستعرض.", r: [8, 8, 24, 9] },
    { n: "المفصل الضلعي الفقري", j: "المفصل الضلعي الفقري: راس الضلع مع جسم الفقرة.", r: [55, 3, 26, 9] },
    { n: "T1-T4", j: "T1 لـ T4 بتشبه الفقرات العنقية.", r: [78, 20, 20, 9] },
    { n: "T5-T8", j: "T5 لـ T8 هي الفقرات الصدرية النموذجية.", r: [80, 49, 18, 9] },
    { n: "T9-T12", j: "T9 لـ T12 بتشبه القطنية.", r: [80, 71, 18, 9] },
    { n: "T11-T12", j: "T11 وT12 مفيش عندهم مفصل ضلعي مستعرض.", r: [3, 87, 28, 9] }
  ] },
  "tech18_27.webp": { parts: [
    { n: "السن", j: "السن بتاع C2، هو العلامة اللي بتتأكد منها في اللاترال.", r: [26, 15, 22, 7] },
    { n: "الثقوب العصبية", j: "الثقب العصبي: بيخرج منه العصب الشوكي.", r: [5, 32, 26, 9] },
    { n: "المفاصل المفصلية", j: "المفاصل المفصلية بين النواتئ المفصلية العلوية والسفلية.", r: [56, 31, 34, 11] },
    { n: "النواتئ الشوكية", j: "النواتئ الشوكية للخلف.", r: [62, 42, 30, 10] },
    { n: "الضلع الأول", j: "الضلع الأول يمين، علامة للمنطقة الصدرية العليا.", r: [8, 83, 28, 9] }
  ] },
  "tech18_5.webp": { parts: [
    { n: "النتوء القذالي", j: "النتوء القذالي خلف القحف.", r: [62, 5, 30, 7] },
    { n: "الغضروف الدرقي", j: "الغضروف الدرقي قدام C5.", r: [8, 19, 28, 7] },
    { n: "الشوكة القصية", j: "الشوكة القصية قدام T4-T5.", r: [8, 28, 28, 7] },
    { n: "الحافة الضلعية السفلية", j: "الحافة الضلعية السفلية قدام L2-L3.", r: [8, 51, 30, 7] },
    { n: "الحرف الحرقفي", j: "الحرف الحرقفي قدام L4-L5.", r: [8, 66, 28, 7] },
    { n: "الشوكة الحرقفية الأمامية", j: "ASIS قدام S1-S2.", r: [3, 72, 32, 7] }
  ] },
  "tech18_4.webp": { parts: [
    { n: "اللقمتان القذاليتان", j: "اللقمتان القذاليتان على الوجهين العلويين لـ C1.", r: [28, 9, 44, 11] },
    { n: "الكتلة الجانبية", j: "الكتلة الجانبية لـ C1.", r: [16, 25, 22, 15] },
    { n: "السن", j: "السن في النص بين الكتلتين.", r: [41, 25, 18, 13] },
    { n: "جسم C2", j: "جسم C2 تحت السن.", r: [39, 43, 22, 11] },
    { n: "الناتئ الشوكي", j: "الناتئ الشوكي لـ C2 وC3 في آخر الفيلم.", r: [38, 70, 24, 12] }
  ] },
  "tech18_14.webp": { parts: [
    { n: "اللقمتان القذاليتان", j: "اللقمتان القذاليتان على الوجهين العلويين لـ C1.", r: [28, 9, 44, 11] },
    { n: "الكتلة الجانبية", j: "الكتلة الجانبية لـ C1.", r: [16, 25, 22, 15] },
    { n: "السن", j: "السن في النص بين الكتلتين.", r: [41, 25, 18, 13] },
    { n: "جسم C2", j: "جسم C2 تحت السن.", r: [39, 43, 22, 11] },
    { n: "الناتئ الشوكي", j: "الناتئ الشوكي لـ C2 وC3 في آخر الفيلم.", r: [38, 70, 24, 12] }
  ] },
  "tech18_26.webp": { parts: [
    { n: "القوس الأمامي لـ C1", j: "القوس الأمامي لـ C1.", r: [60, 8, 34, 8] },
    { n: "السن", j: "السن: محور دوران الراس بين C1 وC2.", r: [52, 14, 26, 8] },
    { n: "القوس الخلفي لـ C1", j: "القوس الخلفي لـ C1.", r: [16, 13, 34, 8] },
    { n: "الثقوب العصبية", j: "الثقوب العصبية بتبان في الأوبليك، مش في اللاترال الحقيقي.", r: [8, 26, 32, 20] },
    { n: "الضلع الأول", j: "الضلع الأول، علامة للانتقال للصدرية.", r: [70, 78, 28, 9] }
  ] },
  "tech19_5.webp": { parts: [
    { n: "العنقية", j: "العنقية: 7 فقرات، أصغرهم وأكترهم حركة.", r: [8, 4, 14, 13] },
    { n: "الصدرية", j: "الصدرية: 12 فقرة، كل واحدة ليها زوج ضلوع.", r: [9, 19, 13, 26] },
    { n: "القطنية", j: "القطنية: 5 فقرات، أجسامها الأكبر.", r: [9, 52, 13, 14] },
    { n: "العجز", j: "العجز بين عظمتي الحوض، وبيكمّل القناة الفقرية.", r: [8, 69, 22, 15] },
    { n: "الأقراص", j: "الأقراص: غضروف ليفي بين كل فقرتين.", r: [40, 30, 16, 22] }
  ] },
  "tech19_6.webp": { parts: [
    { n: "النتوء القذالي", j: "النتوء القذالي خلف القحف.", r: [62, 5, 30, 7] },
    { n: "الغضروف الدرقي", j: "الغضروف الدرقي قدام C5.", r: [8, 19, 28, 7] },
    { n: "الشوكة القصية", j: "الشوكة القصية قدام T4-T5.", r: [8, 28, 28, 7] },
    { n: "الحافة الضلعية السفلية", j: "الحافة الضلعية السفلية قدام L2-L3.", r: [8, 51, 30, 7] },
    { n: "الحرف الحرقفي", j: "الحرف الحرقفي قدام L4-L5.", r: [8, 66, 28, 7] },
    { n: "الشوكة الحرقفية الأمامية", j: "ASIS قدام S1-S2.", r: [3, 72, 32, 7] }
  ] },
  "tech19_21.webp": { parts: [
    { n: "الجنف", j: "جنف: انحناء جانبي زايد، بيتصوّر PA واقف.", r: [38, 38, 30, 30] },
    { n: "العمود", j: "PA واقف بيوريك الانحناء كله من غير تشويه.", r: [43, 12, 22, 55] }
  ] },
  "tech19_32.webp": { parts: [
    { n: "جسم الفقرة", j: "جسم الفقرة قدام، وهو اللي بيشيل الوزن.", r: [66, 59, 28, 8] },
    { n: "مسافة القرص", j: "مسافة القرص بين كل جسمين.", r: [50, 51, 32, 8] },
    { n: "الناتئ الشوكي", j: "الناتئ الشوكي للخلف.", r: [3, 49, 26, 8] },
    { n: "الناتئ المستعرض", j: "الناتئ المستعرض على الجنب.", r: [66, 70, 28, 8] },
    { n: "العنيقة", j: "العنيقة بين الجسم والناتئ المستعرض.", r: [56, 74, 24, 8] }
  ] },
  "tech19_46.webp": { parts: [
    { n: "العجز والعصعص", j: "العجز والعصعص لاترال: 90 kV و50 mAs، والـ CR عمودي 4 بوصة وراء الـ ASIS.", r: [14, 35, 50, 50] }
  ] },
  "tech2_13.webp": { parts: [
    { n: "الباكيت", j: "الباكيت: فيلم داخل غلاف بلاستيك وورق أسود ورقاقة رصاص.", r: [24, 7, 26, 32] },
    { n: "المينا", j: "المينا: أصلب نسيج في الجسم، وهي اللي بتبان بيضا في الفيلم.", r: [61, 13, 32, 10] },
    { n: "العاج", j: "العاج تحت المينا، أقل كثافة منها.", r: [64, 26, 28, 16] },
    { n: "اللب", j: "اللب: أعصاب وأوعية دموية في نص السن.", r: [67, 24, 16, 34] },
    { n: "الجذر", j: "الجذر والقناة اللبية جوّاه.", r: [62, 62, 26, 30] }
  ] },
  "tech2_14.webp": { parts: [
    { n: "النقطة", j: "نقطة بارزة في كورنر الباكيت: بتتحدد باللمس، والوش المحدّب ناحية الشعاع.", r: [42, 28, 14, 14] },
    { n: "الإصبع", j: "الإصبع بيحس بالنقطة قبل ما الباكيت يدخل الفم.", r: [56, 30, 42, 60] },
    { n: "الباكيت", j: "الباكيت من غير ما ينثني، والحافة اللي فيها النقطة.", r: [2, 10, 52, 80] }
  ] },
  "tech2_21.webp": { parts: [
    { n: "التاج", j: "تيجان الأسنان القدامية السفلى.", r: [18, 10, 62, 30] },
    { n: "الجذور", j: "الجذور والقناة اللبية باينة في البريابيكال.", r: [24, 38, 52, 32] },
    { n: "العظم السنخي", j: "العظم حوالين الجذور، وكثافته أقل من السن.", r: [8, 58, 84, 32] }
  ] },
  "tech3_32.webp": { parts: [
    { n: "الخط الوجني الأذني", j: "خط وهمي من الزاوية الخارجية للعين لصماخ الأذن (OML).", r: [8, 53, 50, 8] },
    { n: "الزاوية الخارجية للعين", j: "نقطة بداية الخط.", r: [6, 50, 10, 12] },
    { n: "صماخ الأذن", j: "نقطة نهاية الخط عند فتحة الأذن.", r: [52, 50, 9, 13] }
  ] },
  "tech4_24.webp": { parts: [
    { n: "الفيلم", j: "الباكيت في الحامل، موازي للسن في تقنية الباراليلينج.", r: [20, 8, 12, 62] },
    { n: "السن", j: "محور السن موازي للفيلم.", r: [29, 25, 13, 42] },
    { n: "أنبوب الأشعة", j: "الأنبوب عمودي على السن والفيلم مع بعض.", r: [64, 18, 34, 58] },
    { n: "الحامل", j: "حامل الفيلم بمقبض بره الفم بيثبّت الوضع ويمنع القطع المخروطي.", r: [1, 45, 25, 50] }
  ] },
  "np7g_imaging.webp": { parts: [
    { n: "Camera head", j: "The head holds a NaI(Tl) crystal and photomultiplier tubes, and moves over the patient.", r: [15, 5, 38, 15] },
    { n: "Patient", j: "The patient lies still, and the injected tracer is what emits gamma.", r: [8, 19, 30, 18] },
    { n: "Screen", j: "The image is functional: the distribution of tracer in the organ, here a lung study.", r: [72, 11, 27, 27] },
    { n: "Table", j: "The table holds the patient under the head.", r: [18, 34, 62, 20] }
  ] },
  "np7g_hybrid.webp": { parts: [
    { n: "Hybrid scanner", j: "SPECT/CT: a gamma camera and a CT in one machine, so function and anatomy are seen together.", r: [16, 7, 62, 62] },
    { n: "Gamma camera", j: "The gamma camera images the tracer distribution, and it is the coloured part.", r: [26, 17, 26, 27] },
    { n: "CT", j: "The CT gives the anatomical map the functional image is laid over.", r: [30, 12, 34, 11] },
    { n: "Patient", j: "The patient lies on the table, which moves them into the scanner.", r: [15, 25, 35, 13] }
  ] },
  "np7g_dualhead.webp": { parts: [
    { n: "Upper head", j: "The two heads face each other at 180 degrees, so they collect two projections at once.", r: [28, 8, 42, 13] },
    { n: "Lower head", j: "The lower head takes the opposite projection, and the scan is faster than with one head.", r: [28, 48, 42, 13] },
    { n: "Rotation", j: "The camera rotates around the patient collecting projections from different angles.", r: [70, 33, 27, 17] },
    { n: "Patient", j: "The patient lies between the heads, with the distance between them set.", r: [18, 28, 42, 13] }
  ] },
  "np7g_positioning.webp": { parts: [
    { n: "Technologist", j: "The technologist sets the camera head over the organ to be imaged.", r: [9, 7, 26, 42] },
    { n: "Camera head", j: "The head moves and tilts until it is over the organ being imaged.", r: [30, 3, 42, 16] },
    { n: "Patient", j: "The patient lies still, because movement spoils the image.", r: [38, 29, 42, 15] }
  ] },
  "np7g_marking.webp": { parts: [
    { n: "Skin marker", j: "A mark on the skin showing where something is, such as a palpable lump or a painful point.", r: [44, 27, 18, 9] },
    { n: "Lead marker", j: "A small lead marker that makes a clear shadow on the image, tying the skin mark to the picture.", r: [19, 29, 17, 9] },
    { n: "Camera head", j: "The camera head sits over the area being imaged.", r: [24, 3, 42, 11] },
    { n: "Arm", j: "The limb being imaged, with both markers placed on its surface.", r: [14, 39, 72, 30] }
  ] },
  "np7g_injection.webp": { parts: [
    { n: "Injection", j: "The radiotracer is injected into a vein.", r: [54, 11, 21, 31] },
    { n: "Vein", j: "The route is intravenous, then a wait of minutes to hours depending on the study until it collects in the organ.", r: [28, 44, 47, 11] },
    { n: "Vial", j: "The vial holds the radioactive preparation, and it must be sterile.", r: [77, 63, 22, 32] }
  ] },
  "np8_3.webp": { parts: [
    { n: "Brain", j: "Brain: technetium-99m Ceretec, the example tracer for this organ in the table.", r: [3, 10, 94, 11] },
    { n: "Thyroid", j: "Thyroid: pertechnetate, the tracer measured in a thyroid uptake study.", r: [3, 21, 94, 11] },
    { n: "Lung (ventilation)", j: "Lung: xenon-133 gas, which measures ventilation.", r: [3, 32, 94, 11] },
    { n: "Lung (perfusion)", j: "Lung: technetium-99m MAA, which measures perfusion, the blood reaching the lung.", r: [3, 43, 94, 11] },
    { n: "Liver", j: "Liver: technetium-99m tin colloid, which collects in the liver after intravenous injection.", r: [3, 54, 94, 11] },
    { n: "Spleen", j: "Spleen: technetium-99m damaged red cells, which gather in the spleen.", r: [3, 65, 94, 11] },
    { n: "Pancreas", j: "Pancreas: selenium-75 selenomethionine, the example tracer for this organ.", r: [3, 76, 94, 11] },
    { n: "Kidney", j: "Kidney: technetium-99m DMSA, the example tracer for this organ.", r: [3, 87, 94, 11] }
  ] },
  "np8g_panels.webp": { parts: [
    { n: "Single head", j: "A single-head camera rotates around the patient collecting projections.", r: [4, 6, 42, 34] },
    { n: "NaI crystal", j: "Thallium-activated sodium iodide crystal, 25-40 cm across and about 1 cm thick.", r: [54, 6, 42, 34] },
    { n: "Oscilloscope", j: "The screen shows a flash at the point in the crystal where the interaction happened.", r: [4, 52, 42, 36] },
    { n: "Two heads", j: "The two-head version takes two projections at once, so the scan is faster.", r: [54, 52, 42, 36] }
  ] },
  "np9g_gantry.webp": { parts: [
    { n: "Gantry", j: "The gantry carries the heads and rotates them around the patient.", r: [28, 9, 47, 72] },
    { n: "Upper head", j: "Each head has a crystal, photomultiplier tubes and a collimator, and takes one projection from one angle.", r: [37, 24, 36, 12] },
    { n: "Lower head", j: "The second head takes the opposite angle.", r: [37, 44, 36, 12] },
    { n: "Table", j: "The table moves the patient into the gantry opening.", r: [55, 34, 40, 13] }
  ] },
  "np9g_console.webp": { parts: [
    { n: "Camera", j: "The camera, gantry and heads, collects the projections from every angle.", r: [8, 8, 37, 62] },
    { n: "Console", j: "The console takes the projections, reconstructs the slices and displays them.", r: [54, 14, 44, 52] },
    { n: "Screen", j: "The screen shows the slice after reconstruction.", r: [59, 19, 21, 19] }
  ] },
  "np9_15.webp": { parts: [
    { n: "Vertical long axis", j: "A slice along the vertical long axis of the heart, with colour showing tracer concentration.", r: [55, 4, 42, 20] },
    { n: "Horizontal long axis", j: "A slice along the horizontal long axis of the same scan.", r: [55, 36, 42, 20] },
    { n: "Short axis", j: "A short-axis slice, the one used to compare the wall in a myocardial perfusion scan.", r: [55, 68, 42, 20] },
    { n: "Cold area", j: "The lecture says areas that are not perfused appear colder on a myocardial perfusion scan.", r: [14, 12, 20, 22] }
  ] },
  "np9g_brainscan.webp": { parts: [
    { n: "Slice", j: "A reconstructed brain slice; hot areas are where tracer concentration is highest.", r: [10, 9, 68, 82] },
    { n: "Colour scale", j: "The scale ties colour to concentration so the image can be read.", r: [82, 14, 13, 62] }
  ] },
  "np9_17.webp": { parts: [
    { n: "Three slices", j: "Three brain slices from the same scan, each at a different level.", r: [3, 6, 94, 88] },
    { n: "Hot area", j: "A hot area in the posterior region, as the lecture shows on the brain slice.", r: [66, 14, 30, 46] }
  ] },
  "np9_18.webp": { parts: [
    { n: "Anterior view", j: "A whole-body bone scan from the front; dark areas are higher tracer accumulation.", r: [8, 4, 42, 92] },
    { n: "Posterior view", j: "The same scan from behind, complementing the anterior view.", r: [50, 4, 44, 92] },
    { n: "Areas of uptake", j: "The lecture says a bone scan assesses bone growth, and bone tumours show as dark areas.", r: [26, 20, 30, 22] }
  ] },
  "np10g_room.webp": { parts: [
    { n: "Scanner", j: "A PET scanner: a detector ring around the patient, with shielding beside it.", r: [8, 13, 47, 57] },
    { n: "Patient table", j: "The table moves the patient into the ring.", r: [33, 54, 42, 22] },
    { n: "Console", j: "The console builds the three-dimensional image from the coincidence photons.", r: [63, 19, 32, 32] }
  ] },
  "np10_10.webp": { parts: [
    { n: "a", j: "The positron is emitted from a proton-rich nucleus and travels a short distance in tissue before annihilation.", r: [2, 2, 30, 32] },
    { n: "b", j: "Annihilation produces two 511 keV photons in opposite directions, and coincidence detection records them.", r: [33, 2, 33, 32] },
    { n: "c", j: "FDG: glucose labelled with fluorine-18.", r: [69, 2, 29, 32] },
    { n: "d", j: "The detector ring around the patient.", r: [2, 39, 30, 32] },
    { n: "e", j: "The sinogram: the raw data plotted on two axes.", r: [33, 39, 33, 32] },
    { n: "f", j: "The final image after reconstruction.", r: [69, 39, 29, 32] }
  ] },
  "np12_18.webp": { parts: [
    { n: "External exposure", j: "The source is outside the body, and the body receives dose only while the source can reach it.", r: [1, 9, 49, 15] },
    { n: "Internal exposure", j: "The source enters by breathing, eating, drinking or a wound, and continues until it decays or is cleared.", r: [50, 9, 49, 15] },
    { n: "Person", j: "The same person in both cases; the difference is where the source is.", r: [33, 27, 34, 45] },
    { n: "External source", j: "A source outside the body sending radiation towards the person.", r: [24, 40, 16, 14] }
  ] },
  "np12g_bench.webp": { parts: [
    { n: "Lead pot", j: "The lead pot holds the source and shields its radiation.", r: [22, 12, 20, 25] },
    { n: "Vials", j: "The vials sit in a rack, out of the lead pot only while in use.", r: [50, 21, 20, 17] },
    { n: "Bench", j: "The bench is reserved for radioactive material and marked with a RADIOACTIVE sheet.", r: [3, 45, 94, 22] },
    { n: "Activity label", j: "The label on the bench says radioactive material is present there.", r: [38, 60, 24, 8] }
  ] },
  "np12g_pig.webp": { parts: [
    { n: "Lead pot", j: "The lead pot shields the radiation while the material is moved.", r: [34, 22, 26, 35] },
    { n: "Vial", j: "The small vial the dose is carried in.", r: [48, 12, 13, 18] },
    { n: "Handling tools", j: "Handling is done with tools, not bare hands, which is part of the time, distance and shielding rule.", r: [10, 2, 40, 22] }
  ] },
  "ct1n_01.webp": { parts: [
    { n: "Rotating gantry", j: "A circular frame holding the tube and detectors, with the opening in the middle.", r: [22, 10, 42, 62] },
    { n: "Table", j: "The patient table moves precisely along the long axis.", r: [38, 55, 46, 30] },
    { n: "Contrast injector", j: "The intravenous contrast injector used for contrast studies.", r: [1, 30, 12, 34] },
    { n: "Drip stand", j: "The drip stand beside the table.", r: [76, 20, 12, 30] }
  ] },
  "ct2n_05.webp": { parts: [
    { n: "3D reconstruction", j: "A three-dimensional reconstruction from the slice data, here of bone and vessels.", r: [2, 2, 32, 46] },
    { n: "Coronal slice", j: "A coronal slice by MPR from the same data, which is reordering the slices in any direction.", r: [2, 50, 32, 46] },
    { n: "Spine", j: "Spine slices on a different window.", r: [34, 2, 32, 46] },
    { n: "Plain radiograph", j: "A plain radiograph for comparison, and it is not tomographic.", r: [66, 2, 32, 46] },
    { n: "Axial slices", j: "Axial slices of abdomen and pelvis on a soft tissue window.", r: [34, 50, 32, 46] }
  ] },
  "ct2n_07.webp": { parts: [
    { n: "First slice", j: "An axial brain slice on a soft tissue window, with the skull white because it is denser.", r: [2, 8, 47, 84] },
    { n: "Second slice", j: "Another slice at a different level of the same study.", r: [51, 8, 47, 84] },
    { n: "Skull vault", j: "The bones of the skull vault, the densest structure in the image.", r: [10, 10, 34, 18] }
  ] },
  "ct2n_08.webp": { parts: [
    { n: "Hip joint", j: "The hip joint in a coronal slice, with bone white and dense.", r: [8, 30, 30, 45] },
    { n: "Prosthesis", j: "A metal prosthesis of very high density, which throws streak artifact around it.", r: [24, 30, 18, 45] },
    { n: "Streaks", j: "Those lines are metal artifact, and they distort the tissue around the implant.", r: [40, 20, 20, 55] }
  ] },
  "ct3n_01.webp": { parts: [
    { n: "Slip ring", j: "Concentric metal tracks that carry power to the rotating part without a cable twisting.", r: [10, 12, 42, 48] },
    { n: "Brushes", j: "Conducting brushes that touch the rings and carry power and data.", r: [22, 30, 20, 22] },
    { n: "Gantry aperture", j: "The gantry opening, the bore, that the patient passes through.", r: [56, 40, 42, 52] }
  ] },
  "bio1g_mitosis.webp": { parts: [
    { n: "Prophase", j: "The nuclear membrane and endoplasmic reticulum disappear, the chromosomes shorten and thicken, centrosomes move to opposite poles, the nucleolus disappears and spindle fibres form from the poles to the centre.", r: [3, 12, 22, 58] },
    { n: "Metaphase", j: "The chromosomes shorten and thicken further, sister chromatids stay joined at the centromeres, and they line up side by side on the equatorial plane, attached to spindle fibres.", r: [28, 12, 22, 58] },
    { n: "Anaphase", j: "Contraction and relaxation of the spindle breaks the centromeres, and the sister chromatids separate and move to opposite poles.", r: [53, 12, 22, 58] },
    { n: "Telophase", j: "The chromosomes become chromatin again, the spindle fibres disappear, the nucleolus and nuclear membrane return, RNA and protein synthesis restart, then cytokinesis finishes the division.", r: [77, 12, 21, 58] }
  ] }
};
