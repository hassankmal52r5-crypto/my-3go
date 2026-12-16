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
    { n: "The vestibular surface", j: "The vestibular (buccal) surface is the one toward the cheek and the lips.", r: [58, 20, 40, 22] },
    { n: "The occlusal surface", j: "The occlusal surface is the chewing surface, the one that meets the opposing tooth.", r: [58, 42, 40, 20] },
    { n: "The lingual surface", j: "The lingual surface faces the tongue; in the upper jaw it is called the palatal surface.", r: [58, 62, 40, 20] }
  ] },
  "tech1_16.webp": { parts: [
    { n: "The crown", j: "The crown: the part that shows above the gum, covered with enamel.", r: [6, 6, 44, 46] },
    { n: "The root", j: "The root: the part below the gum line; it fixes the tooth in the bone and is covered with cementum.", r: [10, 56, 40, 40] },
    { n: "The enamel", j: "The enamel: the outer protective layer, and the hardest tissue in the body.", r: [10, 12, 22, 12] },
    { n: "The dentin", j: "The dentin lies under the enamel along both the crown and the root.", r: [22, 22, 16, 22] },
    { n: "The pulp", j: "The pulp: the inner layer, which holds the nerves and blood vessels.", r: [24, 34, 12, 14] },
    { n: "The cementum", j: "The cementum covers the root.", r: [14, 62, 12, 12] }
  ] },
  "tech1_8.webp": { parts: [
    { n: "The maxilla", j: "The maxilla with its teeth in the panoramic view.", r: [10, 16, 80, 30] },
    { n: "The mandible", j: "The mandible with its teeth.", r: [10, 48, 80, 32] },
    { n: "The temporomandibular joint", j: "The temporomandibular joint, seen at both ends of the panoramic view.", r: [2, 18, 8, 16] }
  ] },
  "tech1_18.webp": { parts: [
    { n: "Vestibular", j: "The vestibular surface faces the cheek.", r: [38, 8, 24, 16] },
    { n: "Lingual", j: "The lingual surface faces the tongue.", r: [56, 8, 22, 16] },
    { n: "Mesial", j: "The mesial surface is the one toward the midline of the mouth.", r: [2, 26, 26, 14] },
    { n: "Distal", j: "The distal surface is the one away from the midline.", r: [70, 34, 28, 14] }
  ] },
  "tech1_19.webp": { parts: [
    { n: "Labial", j: "The labial surface faces the lip.", r: [10, 12, 28, 16] },
    { n: "Palatal", j: "The palatal surface faces the roof of the mouth.", r: [62, 16, 28, 16] },
    { n: "Occlusal", j: "The occlusal surface is the chewing surface.", r: [2, 64, 26, 16] },
    { n: "Incisal", j: "The incisal surface is the cutting edge of the front teeth.", r: [72, 70, 26, 16] }
  ] },
  "tech1_26.webp": { parts: [
    { n: "The maxilla", j: "The maxilla: 10 deciduous teeth, and 20 in the whole mouth.", r: [8, 18, 84, 30] },
    { n: "The mandible", j: "The mandible: 10 deciduous teeth as well.", r: [8, 50, 84, 28] },
    { n: "Letter notation", j: "Deciduous teeth are numbered with letters: a and b for the incisors, c for the canine, d and e for the molars.", r: [4, 22, 32, 22] },
    { n: "The key", j: "In each half of the jaw: incisors (2), canine (1), molars (2).", r: [4, 86, 92, 12] }
  ] },
  "tech1_27.webp": { parts: [
    { n: "The maxilla", j: "The maxilla: 16 permanent teeth.", r: [8, 14, 84, 30] },
    { n: "The mandible", j: "The mandible: 16 permanent teeth.", r: [8, 58, 84, 28] },
    { n: "Numbering 1 to 8", j: "Each quadrant is numbered from 1 (the central incisor) to 8 (the wisdom tooth).", r: [4, 16, 30, 24] },
    { n: "The key", j: "In each quadrant: incisors (2), canine (1), molars (3).", r: [4, 86, 92, 12] }
  ] },
  "tech2_9.webp": { parts: [
    { n: "The outer wrapper", j: "The outer plastic or paper wrapper protects the film from saliva.", r: [2, 4, 50, 18] },
    { n: "The black paper", j: "The black paper protects the emulsion from light.", r: [8, 20, 42, 16] },
    { n: "The film", j: "The film itself, the part that is sensitive.", r: [12, 32, 36, 12] },
    { n: "The lead foil", j: "The lead foil stops the backscattered radiation that would fog the film.", r: [8, 48, 44, 18] },
    { n: "The wrapper from behind", j: "The same wrapper seen from the other side.", r: [8, 68, 44, 20] }
  ] },
  "tech2_5.webp": { parts: [
    { n: "The tube head", j: "The tube head produces the beam and aims it at the tooth.", r: [40, 26, 24, 20] },
    { n: "The articulated arm", j: "The articulated arm lets the head be moved in every direction.", r: [56, 8, 40, 40] },
    { n: "The patient", j: "The patient is seated, with the mouth close to the tube head.", r: [6, 20, 32, 60] }
  ] },
  "tech2_11.webp": { parts: [
    { n: "Film sizes", j: "The sizes: 0 for small children and the incisors, 1 for the incisors and children's bitewings, 2 for adults, 4 for occlusal.", r: [0, 0, 100, 100] }
  ] },
  "tech3_19.webp": { parts: [
    { n: "The long axis of the tooth", j: "The long axis of the tooth.", r: [68, 22, 32, 32] },
    { n: "The film", j: "The film is tilted, not parallel to the tooth.", r: [2, 50, 36, 48] },
    { n: "The central ray", j: "The beam is aimed perpendicular to the bisector between the tooth axis and the film.", r: [12, 2, 62, 28] },
    { n: "The angle", j: "The angle is estimated by eye, and that is what makes the image uncertain.", r: [20, 60, 22, 20] }
  ] },
  "tech3_20.webp": { parts: [
    { n: "A: the long axis of the tooth", j: "A: the long axis of the tooth.", r: [36, 2, 16, 24] },
    { n: "B: the film", j: "B: the film, tilted away from the tooth.", r: [2, 54, 30, 36] },
    { n: "C: the bisector angle", j: "C: the angle between the tooth axis and the film, of which the beam takes half.", r: [10, 16, 18, 28] },
    { n: "D: the central ray", j: "D: the beam is perpendicular to the bisector and passes through the root apex.", r: [52, 30, 26, 14] },
    { n: "The tube head", j: "The tube head is what sets the direction of the beam.", r: [64, 6, 36, 34] }
  ] },
  "tech3_8.webp": { parts: [
    { n: "The bite block", j: "The bite block: the patient bites on it, and it holds the film.", r: [2, 2, 26, 34] },
    { n: "The arm", j: "The arm joins the block to the ring and sets the angle.", r: [10, 26, 44, 16] },
    { n: "The aiming ring", j: "The ring touches the patient's face, so it sets the beam distance.", r: [2, 36, 44, 32] },
    { n: "Different sets", j: "Sets in colours and sizes for incisors and molars, and all of them are heat-sterilised before use.", r: [50, 0, 50, 100] }
  ] },
  "tech3_28.webp": { parts: [
    { n: "The tube head", j: "The tube head is above, and the beam comes down perpendicular.", r: [6, 2, 88, 10] },
    { n: "The beam", j: "The beam is perpendicular to the teeth and the film, so the crown and the crestal bone show.", r: [12, 12, 76, 46] },
    { n: "The teeth", j: "The teeth: the bitewing shows the crowns of the upper and lower premolars and molars.", r: [10, 58, 80, 30] },
    { n: "The film", j: "The film is close and parallel to the teeth, and centred behind the teeth being examined.", r: [6, 88, 90, 10] }
  ] },
  "tech3_30.webp": { parts: [
    { n: "Positive angle", j: "Positive angle: the tube points downwards, for the upper teeth.", r: [64, 8, 36, 32] },
    { n: "Negative angle", j: "Negative angle: the tube points upwards, for the lower teeth.", r: [64, 60, 36, 34] },
    { n: "Rotating the head", j: "It moves the position indicating device (PID), which changes the vertical angle.", r: [84, 34, 14, 26] },
    { n: "The patient", j: "The patient stays still; what moves is the tube head.", r: [2, 10, 34, 72] }
  ] },
  "tech4_22.webp": { parts: [
    { n: "Placement on the patient", j: "The film is in a holder, and the ring touches the face.", r: [0, 0, 52, 52] },
    { n: "Position of the film", j: "The film is in the roof of the palate, parallel to the tooth and away from the lingual surface.", r: [0, 50, 50, 50] },
    { n: "The radiograph", j: "The landmarks: trabecular bone, the lamina dura, the periodontal ligament space, and the root canal.", r: [52, 52, 48, 48] }
  ] },
  "tech4_23.webp": { parts: [
    { n: "Placement on the patient", j: "The same technique for the mandible, with the film in the floor of the mouth.", r: [0, 0, 52, 50] },
    { n: "Position of the film", j: "The film is parallel to the tooth, and the block makes the tooth and the film parallel.", r: [0, 50, 50, 50] },
    { n: "The radiograph", j: "The landmarks: the floor of the maxillary sinus, the interdental septum, the pulp chambers, and the metallic restorations.", r: [52, 55, 48, 45] }
  ] },
  "tech4_4.webp": { parts: [
    { n: "The aiming ring", j: "The ring touches the face, so it sets the beam distance and the angle.", r: [0, 2, 54, 42] },
    { n: "The bite blocks", j: "Bite blocks in colours for incisors, premolars and molars.", r: [58, 2, 42, 50] },
    { n: "The arms", j: "The arms join the ring to the block and keep the angle fixed.", r: [0, 48, 100, 50] }
  ] },
  "tech4_26.webp": { parts: [
    { n: "The film", j: "The film is perpendicular to the beam and parallel to the tooth axis.", r: [20, 6, 10, 84] },
    { n: "The tooth", j: "The tooth is parallel to the film, and that is what reduces distortion.", r: [26, 22, 16, 66] },
    { n: "The holder", j: "The holder holds the film and keeps the lingual surface away from it.", r: [2, 8, 24, 90] },
    { n: "The beam distance", j: "The long distance between the focal spot and the film reduces magnification.", r: [36, 22, 30, 16] },
    { n: "The tube head", j: "The tube head is at the end of the indicator, and the beam is perpendicular to the film.", r: [62, 8, 38, 84] }
  ] },
  "tech4_27.webp": { parts: [
    { n: "The bite block", j: "The patient bites on the block, which holds the film in place.", r: [42, 40, 12, 16] },
    { n: "The aiming ring", j: "The ring touches the face, and that is what sets the beam distance and the angle.", r: [56, 26, 20, 36] },
    { n: "The arm", j: "The arm joins the ring to the tube.", r: [74, 42, 26, 10] },
    { n: "The headrest", j: "The patient's head is supported on the chair.", r: [2, 20, 34, 70] }
  ] },
  "tech4_38.webp": { parts: [
    { n: "The maxilla", j: "Periapicals of the maxilla: 8 films.", r: [2, 4, 94, 28] },
    { n: "The bitewings", j: "4 bitewings in the middle, which show the crowns of the premolars and molars.", r: [6, 32, 90, 26] },
    { n: "The mandible", j: "8 periapicals of the mandible.", r: [4, 60, 92, 34] }
  ] },
  "tech5_35.webp": { parts: [
    { n: "Dilated bowel", j: "Loops of small bowel dilated with gas: a sign of obstruction or ileus.", r: [20, 8, 66, 74] },
    { n: "The pelvis", j: "The film reaches down to the symphysis.", r: [30, 78, 40, 20] }
  ] },
  "tech5_34.webp": { parts: [
    { n: "The right kidney", j: "Both kidneys are seen on either side of the spine.", r: [22, 14, 16, 22] },
    { n: "The left kidney", j: "Both kidneys are seen on either side of the spine.", r: [60, 12, 18, 24] },
    { n: "The lumbar spine", j: "The lumbar spine in the middle of the image.", r: [42, 2, 16, 66] },
    { n: "The pelvis", j: "The pelvis and the symphysis, which is the lower edge of the film.", r: [8, 66, 84, 32] }
  ] },
  "tech5_20.webp": { parts: [
    { n: "A calculus", j: "A small calcification in the kidney: a stone, and the KUB is what shows it.", r: [60, 36, 12, 12] },
    { n: "The lumbar spine", j: "The lumbar spine.", r: [42, 2, 16, 64] },
    { n: "The pelvis", j: "The pelvis and the hips.", r: [12, 66, 78, 32] }
  ] },
  "tech5_25.webp": { parts: [
    { n: "A normal abdomen", j: "A normal abdomen: gas in the colon only, not dilated.", r: [2, 2, 46, 96] },
    { n: "A dilated abdomen", j: "The same abdomen with gas-dilated loops: obstruction.", r: [52, 2, 46, 96] }
  ] },
  "tech5_29.webp": { parts: [
    { n: "The patient standing", j: "The patient stands with his back to the vertical Bucky.", r: [10, 10, 32, 80] },
    { n: "The vertical Bucky", j: "The vertical Bucky carries the film.", r: [14, 4, 14, 84] },
    { n: "The horizontal tube", j: "The beam is horizontal, so air-fluid levels show.", r: [56, 22, 26, 22] },
    { n: "The stand", j: "The tube is on a stand that moves up and down.", r: [78, 2, 20, 92] }
  ] },
  "tech5_33.webp": { parts: [
    { n: "The lungs", j: "The lungs.", r: [14, 8, 28, 52] },
    { n: "The heart", j: "The heart.", r: [46, 34, 14, 30] },
    { n: "The diaphragm", j: "The standing chest film is the best projection for air under the diaphragm.", r: [14, 58, 74, 10] },
    { n: "Under the diaphragm", j: "Under the diaphragm: free air shows here if there is a perforation.", r: [24, 66, 52, 18] }
  ] },
  "tech6_3.webp": { parts: [
    { n: "The lumbar spine", j: "The lumbar spine.", r: [42, 2, 16, 58] },
    { n: "Bowel gas", j: "Gas inside the bowel, which is normal as long as it is not dilated.", r: [16, 20, 28, 32] },
    { n: "The pelvis", j: "The pelvis and the symphysis, which is the lower edge of the film.", r: [10, 60, 80, 36] }
  ] },
  "tech6_2.webp": { parts: [
    { n: "Image quality", j: "Image quality splits into two things: visibility and sharpness.", r: [33, 22, 34, 10] },
    { n: "Visibility", j: "Visibility = density + contrast.", r: [26, 42, 20, 10] },
    { n: "Density", j: "Density: from light to dark.", r: [21, 62, 15, 10] },
    { n: "Contrast", j: "Contrast: the visible difference between densities.", r: [38, 62, 17, 10] },
    { n: "Sharpness", j: "Sharpness = detail + distortion.", r: [57, 42, 22, 10] },
    { n: "Detail", j: "Detail: the smallest thing that shows in the image.", r: [50, 62, 16, 10] },
    { n: "Distortion", j: "Distortion: a change in size or shape.", r: [66, 62, 16, 10] },
    { n: "Size and shape", j: "Two kinds: size distortion (magnification) and shape distortion (elongation or shortening).", r: [58, 82, 32, 10] }
  ] },
  "tech6_10.webp": { parts: [
    { n: "Air-fluid levels", j: "Multiple air-fluid levels: a sign of bowel obstruction.", r: [10, 12, 80, 50] },
    { n: "The pelvis", j: "The standing film includes the pelvis and the symphysis.", r: [10, 66, 80, 30] }
  ] },
  "tech6_15.webp": { parts: [
    { n: "Air-fluid levels", j: "Standing, the stomach always holds a level, and the colon may show one or two.", r: [10, 8, 80, 45] },
    { n: "The lumbar spine", j: "The lumbar spine.", r: [44, 2, 14, 55] },
    { n: "The pelvis", j: "The pelvis.", r: [12, 66, 76, 30] }
  ] },
  "tech6_22.webp": { parts: [
    { n: "Scattered calcifications", j: "Small scattered calcifications: stones or foreign bodies, and the KUB locates them.", r: [20, 10, 60, 50] },
    { n: "The lumbar spine", j: "The lumbar spine.", r: [44, 2, 14, 55] },
    { n: "The pelvis", j: "The pelvis.", r: [12, 66, 76, 30] }
  ] },
  "tech6_26.webp": { parts: [
    { n: "Calcification in the pelvis", j: "A round calcification in the pelvis: a bladder stone or calcification of a haematoma.", r: [44, 60, 16, 14] },
    { n: "The hips", j: "The hip joints.", r: [8, 4, 84, 32] },
    { n: "The symphysis", j: "The pubic symphysis, which is the lower edge of the film.", r: [44, 74, 12, 18] }
  ] },
  "tech7_2.webp": { parts: [
    { n: "The film", j: "A chest film, and the doctor compares the five densities in it.", r: [52, 4, 38, 44] },
    { n: "The doctor", j: "The doctor reads the image, and the order from lightest to darkest is: metal, bone, soft tissue, fat, gas.", r: [10, 20, 50, 78] }
  ] },
  "tech7_11.webp": { parts: [
    { n: "Gas", j: "Gas is the darkest density, like colonic gas.", r: [30, 4, 40, 20] },
    { n: "Bone", j: "Bone is less bright than metal and more than soft tissue.", r: [10, 36, 80, 32] },
    { n: "Soft tissue", j: "Soft tissue (water) sits in the middle, between bone and fat.", r: [20, 70, 60, 26] }
  ] },
  "tech7_13.webp": { parts: [
    { n: "Plain radiography", j: "Plain radiography: a broad ionising beam, and the image follows the density of the body.", r: [2, 4, 18, 92] },
    { n: "CT", j: "CT: axial sections.", r: [20, 4, 20, 92] },
    { n: "MRI", j: "MRI: no ionising radiation.", r: [42, 2, 20, 94] },
    { n: "Ultrasound", j: "Ultrasound: sound waves, with no radiation.", r: [64, 4, 18, 92] },
    { n: "Interventional radiology", j: "Interventional radiology: catheters and angiography.", r: [84, 2, 14, 94] }
  ] },
  "tech8_3.webp": { parts: [
    { n: "The lungs", j: "The lungs: the black area = gas.", r: [12, 8, 30, 50] },
    { n: "The heart", j: "The heart: soft-tissue density.", r: [44, 36, 16, 30] },
    { n: "The ribs", j: "The ribs: bone density.", r: [10, 10, 80, 46] },
    { n: "The diaphragm", j: "The diaphragm.", r: [12, 58, 76, 10] }
  ] },
  "tech8_6.webp": { parts: [
    { n: "The stomach", j: "The air bubble in the stomach, under the diaphragm.", r: [56, 66, 22, 18] },
    { n: "The lungs", j: "The lungs.", r: [12, 8, 30, 50] },
    { n: "The heart", j: "The heart.", r: [44, 36, 16, 30] }
  ] },
  "tech8_11.webp": { parts: [
    { n: "The focal spot", j: "The focal spot at the top.", r: [44, 0, 12, 10] },
    { n: "The object", j: "The object being imaged.", r: [24, 42, 52, 10] },
    { n: "The shadow", j: "The shadow of the object on the film is wider than the object: that is geometric unsharpness.", r: [14, 52, 72, 36] },
    { n: "The film", j: "The film at the base.", r: [2, 88, 96, 12] }
  ] },
  "tech9_17.webp": { parts: [
    { n: "Drip lines", j: "Lines that look like a run of solution: developer on the crossover rollers.", r: [50, 4, 50, 58] },
    { n: "Horizontal lines", j: "Horizontal lines = hesitation marks, when the film stops for a moment in the processor.", r: [50, 30, 50, 30] },
    { n: "The caption", j: "It gives two causes: solution running down the film, and the film stopping in the processor.", r: [0, 62, 100, 38] }
  ] },
  "tech9_11.webp": { parts: [
    { n: "Artifact marks", j: "Spots and splashes from chemical processing that block out the anatomy.", r: [0, 0, 26, 60] },
    { n: "The lumbar spine", j: "The anatomy still shows in the middle, but the marks hide the detail.", r: [42, 4, 16, 56] },
    { n: "Marks on the right", j: "The same marks on the other side.", r: [74, 0, 26, 60] }
  ] },
  "tech9_12.webp": { parts: [
    { n: "Horizontal lines", j: "Horizontal lines = hesitation marks from the film stopping.", r: [0, 58, 100, 20] },
    { n: "A prosthetic joint", j: "A hip prosthesis, and the lines run along the whole film.", r: [62, 26, 20, 60] }
  ] },
  "tech9_28.webp": { parts: [
    { n: "Marks on the film", j: "The arrows point to faults: lines and spots on the film itself.", r: [30, 20, 52, 60] },
    { n: "The fingers", j: "An image of fingers, and the faults run along the bones.", r: [2, 20, 96, 70] }
  ] },
  "tech9_31.webp": { parts: [
    { n: "A brown tone", j: "The brown tone = dichroic stain from retained thiosulphate (hypo retention).", r: [2, 2, 96, 20] },
    { n: "The lungs", j: "The lungs, and the faults prevent full assessment.", r: [12, 20, 32, 50] }
  ] },
  "tech9_32.webp": { parts: [
    { n: "The arrow", j: "The arrow points to a small mark on the edge of the calcaneus, one of the examples of artefacts.", r: [60, 78, 40, 22] },
    { n: "The calcaneus", j: "The calcaneus, and the mark the arrow points at is the fault in the film.", r: [18, 20, 50, 62] }
  ] },
  "tech10_37.webp": { parts: [
    { n: "The lung apex", j: "The lung apex at the top of the cage, under the clavicle.", r: [20, 4, 30, 10] },
    { n: "The trachea", j: "The trachea in the middle, and its slight tilt to the right is normal.", r: [44, 4, 12, 18] },
    { n: "The right border", j: "The right border of the heart: the superior vena cava above and the right atrium below.", r: [34, 28, 14, 16] },
    { n: "The aortic arch", j: "The aortic arch makes a knob on the left side.", r: [50, 20, 16, 8] },
    { n: "The heart", j: "The heart: the left border of the left ventricle, and the apex below.", r: [46, 40, 22, 18] },
    { n: "The right hemidiaphragm", j: "The right hemidiaphragm is 1 to 1.5 cm higher than the left.", r: [16, 64, 32, 10] },
    { n: "The costophrenic angle", j: "The costophrenic angle must be sharp.", r: [16, 72, 22, 10] },
    { n: "Gastric gas", j: "A bubble of gas under the left hemidiaphragm.", r: [50, 82, 22, 8] }
  ] },
  "tech10_43.webp": { parts: [
    { n: "The lung apex", j: "The lung apex at the top of the lateral film.", r: [28, 6, 32, 10] },
    { n: "The sternum", j: "The sternum in front.", r: [64, 22, 16, 14] },
    { n: "The vertebrae", j: "The thoracic vertebrae behind, and the density falls from top to bottom.", r: [14, 40, 24, 22] },
    { n: "The hilar region", j: "The dotted circle on the hilum: the pulmonary trunk and the bronchi.", r: [38, 28, 22, 16] },
    { n: "The heart", j: "The heart in front, under the sternum.", r: [60, 44, 20, 18] },
    { n: "The diaphragm", j: "The diaphragm: the right continues to the front of the chest, and the left stops at the border of the heart.", r: [18, 72, 32, 10] },
    { n: "The angles", j: "The costophrenic angles behind.", r: [16, 84, 32, 10] }
  ] },
  "tech10_12.webp": { parts: [
    { n: "A light film", j: "Too few photons: the vertebral bodies do not show through the heart.", r: [0, 0, 34, 62] },
    { n: "A middling film", j: "The vertebrae barely show.", r: [26, 10, 32, 66] },
    { n: "An adequate film", j: "Enough penetration: the vertebral bodies show through the heart.", r: [48, 22, 52, 78] }
  ] },
  "tech10_28.webp": { parts: [
    { n: "The superior vena cava", j: "The right border above = the superior vena cava.", r: [34, 10, 14, 22] },
    { n: "The right atrium", j: "The right border below = the right atrium.", r: [18, 46, 18, 18] },
    { n: "The right ventricle", j: "The right ventricle lies in front and forms no border on the frontal image.", r: [34, 50, 28, 28] },
    { n: "The left border", j: "The left border = the left ventricle.", r: [60, 46, 14, 22] },
    { n: "The aortic arch", j: "The aortic arch at the top of the left border.", r: [52, 16, 20, 10] },
    { n: "The pulmonary trunk", j: "The pulmonary trunk under the arch.", r: [52, 26, 20, 8] },
    { n: "The atrial appendage", j: "The left atrial appendage under the pulmonary trunk.", r: [52, 34, 20, 8] },
    { n: "The cardiac apex", j: "The cardiac apex = the left ventricle.", r: [56, 64, 24, 10] }
  ] },
  "tech10_30.webp": { parts: [
    { n: "The medial ends", j: "The medial end of each clavicle, right and left, and the distance to the spinous process must be equal.", r: [4, 26, 22, 28] },
    { n: "The line", j: "The line between the two ends shows the two distances.", r: [20, 28, 60, 20] },
    { n: "The spinous process", j: "The spinous process in the middle; if it comes close to one clavicle there is rotation, and the lung on that side shows darker.", r: [42, 18, 16, 62] }
  ] },
  "tech11_27.webp": { parts: [
    { n: "The nasal cavity", j: "The nasal cavity above, which warms and moistens the air.", r: [20, 8, 22, 12] },
    { n: "The pharynx", j: "The pharynx, a muscular tube shared by breathing and digestion.", r: [40, 16, 18, 14] },
    { n: "The larynx", j: "The larynx from C4 to C6, the voice box.", r: [40, 28, 18, 10] },
    { n: "The trachea", j: "The trachea, C-shaped cartilage rings from C6 to the carina.", r: [40, 34, 16, 16] },
    { n: "The right lung", j: "The right lung has 3 lobes.", r: [16, 44, 22, 26] },
    { n: "The middle lobe", j: "The middle lobe exists in the right lung only.", r: [16, 64, 22, 10] },
    { n: "The left lung", j: "The left has two lobes only.", r: [60, 44, 22, 26] },
    { n: "The heart", j: "The heart in the middle mediastinum.", r: [44, 64, 20, 14] }
  ] },
  "tech11_4.webp": { parts: [
    { n: "The nasal cavity", j: "The upper part: the nose and the nasal cavity.", r: [40, 6, 20, 12] },
    { n: "The larynx", j: "The larynx between the pharynx and the trachea.", r: [44, 26, 12, 8] },
    { n: "The trachea", j: "The trachea with C rings, and it divides into two bronchi.", r: [44, 32, 12, 18] },
    { n: "The bronchial tree", j: "The bronchial tree inside the lung.", r: [40, 46, 20, 22] },
    { n: "The lung", j: "The lungs: exchange of oxygen and carbon dioxide.", r: [22, 44, 22, 26] },
    { n: "The diaphragm", j: "The diaphragm separates the chest from the abdomen, and it contracts on inspiration.", r: [26, 78, 46, 16] }
  ] },
  "tech11_11.webp": { parts: [
    { n: "The nasal cavity", j: "The nasopharynx: air only.", r: [10, 8, 50, 20] },
    { n: "The palate", j: "The palate separates the nose from the mouth.", r: [28, 30, 34, 10] },
    { n: "The mouth and tongue", j: "The oropharynx: air and food.", r: [14, 40, 40, 26] },
    { n: "The epiglottis", j: "The epiglottis closes the larynx during swallowing.", r: [40, 54, 14, 10] },
    { n: "The larynx", j: "The larynx, C4 to C6.", r: [44, 62, 16, 14] },
    { n: "The trachea", j: "The tracheal rings below the larynx.", r: [50, 76, 16, 20] },
    { n: "The vertebrae", j: "The cervical vertebrae behind.", r: [78, 8, 18, 84] }
  ] },
  "tech11_24.webp": { parts: [
    { n: "Inspiration", j: "Inspiration: the diaphragm contracts and descends, the chest expands and air enters.", r: [0, 0, 50, 14] },
    { n: "Expiration", j: "Expiration: the diaphragm relaxes and rises, and air leaves.", r: [52, 0, 48, 14] },
    { n: "The diaphragm on inspiration", j: "The diaphragm has descended and flattened.", r: [8, 70, 34, 16] },
    { n: "The diaphragm on expiration", j: "The diaphragm has risen back to its domed shape.", r: [58, 70, 34, 14] },
    { n: "The ribs", j: "The ribs move with breathing.", r: [0, 20, 12, 50] }
  ] },
  "tech12_20.webp": { parts: [
    { n: "The midline", j: "The midline must pass through the middle of the distance between the two clavicles.", r: [46, 8, 10, 52] },
    { n: "The medial end", j: "The distance between the medial end of the clavicle and the midline is unequal = rotation.", r: [22, 14, 24, 16] },
    { n: "The caption", j: "The caption: the film is not centred and the distances are unequal.", r: [24, 80, 52, 12] }
  ] },
  "tech12_17.webp": { parts: [
    { n: "The posterior ribs", j: "The posterior ribs: 10 must show on full inspiration.", r: [4, 16, 30, 66] },
    { n: "The anterior ribs", j: "The anterior ribs: 6 is enough for full inspiration.", r: [58, 22, 28, 58] },
    { n: "The count", j: "The numbers are the count of the ribs on the film.", r: [6, 6, 24, 20] }
  ] },
  "tech12_4.webp": { parts: [
    { n: "The nasal cavity", j: "The nasal cavity is the first of the airway.", r: [40, 6, 20, 12] },
    { n: "The oral cavity", j: "The oral cavity below the nose.", r: [40, 20, 18, 10] },
    { n: "The larynx", j: "The larynx between the pharynx and the trachea.", r: [44, 26, 12, 8] },
    { n: "The trachea", j: "The trachea, which divides into two bronchi.", r: [44, 32, 12, 18] },
    { n: "The lungs", j: "The lungs, with the pleura around them.", r: [22, 44, 22, 26] },
    { n: "The diaphragm", j: "The diaphragm below the lungs.", r: [26, 78, 46, 16] }
  ] },
  "tech12_14.webp": { parts: [
    { n: "The right lung", j: "The detail in the lung is poor, so assessment is difficult.", r: [6, 14, 40, 52] },
    { n: "A light area", j: "A light area with no anatomical detail, which prevents assessment of this part.", r: [0, 66, 42, 34] }
  ] },
  "tech12_22.webp": { parts: [
    { n: "Loss of the heart border", j: "Loss of the right heart border = a sign of consolidation next to the heart.", r: [44, 66, 32, 10] },
    { n: "The consolidation", j: "A white area in the right middle lobe.", r: [28, 78, 32, 10] },
    { n: "The left lung", j: "The left lung for comparison.", r: [58, 28, 26, 32] }
  ] },
  "tech12_23.webp": { parts: [
    { n: "The scapula", j: "The scapula must be moved out of the lung; if it covers it, that is a positioning fault.", r: [2, 24, 26, 16] },
    { n: "The clavicle", j: "The clavicle, and the two clavicles should be at one level.", r: [56, 12, 28, 12] },
    { n: "The rib", j: "The ribs.", r: [60, 32, 26, 12] },
    { n: "The vertebra", j: "The thoracic vertebrae must show through the heart.", r: [38, 48, 26, 14] }
  ] },
  "tech13_29.webp": { parts: [
    { n: "Landmarks from the side", j: "From the side: the ear canal, the angle, the glabella.", r: [2, 20, 46, 56] },
    { n: "Landmarks from the front", j: "From the front: the glabella, the nasion and the orbit.", r: [50, 20, 44, 56] },
    { n: "The list", j: "Seven basic landmarks for skull positioning.", r: [2, 72, 44, 26] }
  ] },
  "tech13_30.webp": { parts: [
    { n: "The lateral diagram", j: "Lateral: the vertex, the inion, the ear canal, the outer canthus.", r: [4, 10, 44, 50] },
    { n: "The frontal diagram", j: "Frontal: the infraorbital point, the nasion, the glabella.", r: [50, 10, 44, 50] },
    { n: "The key", j: "The key names each number.", r: [4, 66, 46, 30] }
  ] },
  "tech13_36.webp": { parts: [
    { n: "The glabellomeatal line", j: "GML: from the glabella to the ear canal.", r: [8, 18, 46, 10] },
    { n: "The orbitomeatal line", j: "OML: from the outer canthus to the centre of the ear canal, and it is the original baseline.", r: [8, 32, 46, 8] },
    { n: "Reid's line", j: "IOML = the old Reid's line: from the lower orbital margin to the ear canal.", r: [6, 42, 44, 10] },
    { n: "The ear canal", j: "EAM: the point where the lines meet.", r: [58, 42, 26, 12] },
    { n: "The inion", j: "The inion: the external occipital protuberance.", r: [84, 38, 14, 12] }
  ] },
  "tech13_39.webp": { parts: [
    { n: "Without a pad", j: "Without a pad the neck is not extended enough.", r: [2, 8, 46, 62] },
    { n: "With a pad", j: "With the pad the head is set right and the baseline straightens.", r: [52, 8, 46, 62] },
    { n: "The red line", j: "The red line = the baseline, which must be perpendicular to the film.", r: [14, 18, 32, 22] }
  ] },
  "tech13_40.webp": { parts: [
    { n: "Without support", j: "The interpupillary line is tilted, so the head is not level.", r: [2, 6, 46, 72] },
    { n: "With support", j: "With a small support under the head the line is now perpendicular to the film.", r: [52, 6, 46, 72] },
    { n: "The red line", j: "The red line = the interpupillary line.", r: [16, 20, 28, 24] }
  ] },
  "tech13_41.webp": { parts: [
    { n: "Without a pad", j: "The neck is not extended enough, so the line is tilted.", r: [2, 4, 46, 74] },
    { n: "With a pad under the neck", j: "The pad extends the neck and the line straightens.", r: [52, 4, 46, 74] },
    { n: "The red line", j: "The red line = the direction of the beam relative to the baseline.", r: [10, 2, 26, 18] }
  ] },
  "tech13_42.webp": { parts: [
    { n: "On a support", j: "The head is on a support, and the interpupillary line is perpendicular.", r: [2, 4, 44, 84] },
    { n: "On the table", j: "The head lies directly on the table.", r: [52, 4, 46, 84] },
    { n: "The red line", j: "The interpupillary line must be perpendicular to the film.", r: [26, 18, 14, 32] }
  ] },
  "tech14_4.webp": { parts: [
    { n: "Positioning", j: "Positioning: the head in a true lateral, and the beam is set at the level of the baseline.", r: [0, 6, 34, 88] },
    { n: "The film", j: "The lateral film: the whole skull, with no tilt or rotation.", r: [36, 4, 62, 86] },
    { n: "The caption", j: "The caption describes a case: surgical excision of the frontal bone.", r: [36, 88, 62, 10] }
  ] },
  "tech14_11.webp": { parts: [
    { n: "The foramen magnum", j: "The foramen magnum in the middle = proof of correct positioning.", r: [38, 54, 26, 12] },
    { n: "The petrous pyramid", j: "The petrous pyramid of the temporal bone.", r: [20, 50, 28, 12] },
    { n: "The dorsum sellae", j: "The dorsum sellae is projected inside the foramen magnum in the Towne view.", r: [42, 64, 28, 10] },
    { n: "The occipital bone", j: "The occipital bone.", r: [10, 28, 30, 12] },
    { n: "The parietal bone", j: "The parietal bone.", r: [52, 18, 28, 12] }
  ] },
  "tech14_16.webp": { parts: [
    { n: "The nasal septum", j: "The nasal septum in the middle.", r: [26, 12, 20, 10] },
    { n: "The sphenoid sinus", j: "The sphenoid sinus in the middle.", r: [40, 34, 18, 10] },
    { n: "The foramen ovale", j: "The foramen ovale and the foramen rotundum.", r: [22, 32, 20, 10] },
    { n: "The petrous pyramid", j: "The petrous pyramid.", r: [22, 50, 22, 10] },
    { n: "The foramen magnum", j: "The foramen magnum in the middle, below.", r: [40, 60, 24, 10] },
    { n: "The mastoid process", j: "The mastoid process.", r: [12, 64, 22, 10] },
    { n: "The mandible", j: "The mandible.", r: [58, 30, 26, 10] },
    { n: "The caption", j: "SMV: the beam is perpendicular to the IOML.", r: [20, 88, 60, 10] }
  ] },
  "tech14_20.webp": { parts: [
    { n: "The first film", j: "A correct SMV: the distance from the skull edge to the temporomandibular joint is equal on both sides.", r: [0, 4, 48, 92] },
    { n: "The second film", j: "A tilted SMV: the distances are unequal = tilt.", r: [52, 4, 48, 92] }
  ] },
  "tech14_21.webp": { parts: [
    { n: "The first film", j: "SMV with less neck extension.", r: [0, 6, 46, 88] },
    { n: "The second film", j: "SMV with more extension, so the base of the skull opens out.", r: [52, 6, 48, 88] }
  ] },
  "tech14_37.webp": { parts: [
    { n: "The frontal sinus", j: "The frontal sinus above.", r: [40, 14, 30, 10] },
    { n: "The ethmoid air cells", j: "The ethmoid air cells in the middle.", r: [16, 24, 26, 10] },
    { n: "The maxillary sinus", j: "The maxillary sinus: the largest sinus, and its borders must show.", r: [52, 42, 30, 12] },
    { n: "The zygoma", j: "The zygomatic bone.", r: [6, 46, 24, 12] },
    { n: "The petrous pyramid", j: "The petrous pyramid: it must show under the maxillary sinus in the Waters view.", r: [56, 62, 28, 10] },
    { n: "The caption", j: "Waters: the OML at 37 degrees to the film.", r: [14, 88, 72, 10] }
  ] },
  "tech14_40.webp": { parts: [
    { n: "The nasal septum", j: "The bony nasal septum in the middle.", r: [44, 10, 16, 34] },
    { n: "The maxillary sinus", j: "The maxillary sinus from the side.", r: [68, 24, 28, 12] },
    { n: "The sphenoid sinus", j: "The sphenoid sinus in the middle.", r: [10, 44, 30, 12] },
    { n: "The zygomatic arch", j: "The zygomatic arch.", r: [4, 52, 24, 12] },
    { n: "The mandible", j: "The mandible.", r: [68, 38, 28, 12] }
  ] },
  "tech15_4.webp": { parts: [
    { n: "The frontal sinus", j: "The frontal sinus above the orbit, in the frontal bone.", r: [39, 9, 12, 14] },
    { n: "The ethmoid air cells", j: "The ethmoid air cells are many small cells between the eye and the nose.", r: [45, 19, 15, 15] },
    { n: "The sphenoid sinus", j: "The sphenoid sinus inside the body of the sphenoid bone, behind the ethmoids.", r: [54, 24, 13, 14] },
    { n: "The maxillary sinus", j: "The maxillary sinus is the largest sinus, under the eye and above the teeth.", r: [40, 41, 16, 12] },
    { n: "The lacrimal sac", j: "The lacrimal sac beside the nose; it is not an air sinus.", r: [40, 23, 6, 8] },
    { n: "The superior concha", j: "The superior concha: a bony scroll in the roof of the nose.", r: [45, 33, 14, 7] },
    { n: "The middle concha", j: "The middle concha, under which the maxillary and ethmoid sinuses open.", r: [45, 40, 14, 7] },
    { n: "The inferior concha", j: "The inferior concha is the largest concha and a bone of its own.", r: [44, 46, 14, 7] },
    { n: "The oral cavity", j: "The oral cavity, whose roof is the hard palate.", r: [30, 58, 16, 14] }
  ] },
  "tech15_7.webp": { parts: [
    { n: "The frontal sinus", j: "The frontal sinus: the sinus that varies most from one person to another.", r: [1, 13, 40, 11] },
    { n: "The variation", j: "Its shape and size differ in every person, like a fingerprint.", r: [2, 29, 86, 11] },
    { n: "Absent in 5%", j: "It is absent altogether in 5% of people.", r: [2, 54, 80, 9] },
    { n: "The L shape", j: "Its shape is roughly like the letter L.", r: [2, 66, 55, 9] }
  ] },
  "tech15_9.webp": { parts: [
    { n: "Positioning", j: "The head is lateral, and the side of interest is close to the film.", r: [59, 20, 34, 28] },
    { n: "The film", j: "The film: the sinuses overlap, and the sphenoid shows on its own.", r: [59, 53, 34, 42] },
    { n: "The central ray", j: "The central ray on the zygoma, at the midpoint between the outer canthus and the ear canal.", r: [1, 80, 56, 9] }
  ] },
  "tech15_12.webp": { parts: [
    { n: "Positioning", j: "The nose and forehead are on the table and the chin is raised.", r: [59, 20, 34, 29] },
    { n: "The film", j: "Caldwell: the frontal sinus and the anterior ethmoid cells.", r: [56, 53, 40, 42] },
    { n: "The central ray", j: "The central ray exits at the nasion.", r: [1, 80, 56, 9] }
  ] },
  "tech15_14.webp": { parts: [
    { n: "Positioning", j: "The neck is extended and the head rests on its vertex.", r: [52, 20, 44, 31] },
    { n: "The film", j: "The petrous pyramid and the internal auditory canal on both sides.", r: [62, 53, 32, 42] },
    { n: "The central ray", j: "The central ray at the midpoint between the angles of the jaw, 4 cm below the symphysis.", r: [1, 84, 56, 9] }
  ] },
  "tech16_27.webp": { parts: [
    { n: "The projection", j: "A PA projection of the skull, the beam perpendicular at 0 degrees.", r: [8, 5, 42, 12] },
    { n: "The film", j: "The whole vault shows, and the petrous pyramids fill the orbits = no rotation.", r: [1, 13, 45, 75] },
    { n: "Standing position", j: "The forehead and nose touch the film, and the OML is perpendicular to it.", r: [50, 3, 48, 54] },
    { n: "From the other side", j: "The same position: the chin tucked in and the MSP on the middle of the Bucky.", r: [50, 61, 48, 35] }
  ] },
  "tech16_8.webp": { parts: [
    { n: "The frontal bone", j: "The frontal bone in front, and it carries the frontal sinus.", r: [10, 8, 22, 18] },
    { n: "The parietal bone", j: "The parietal bone: the two largest bones of the vault.", r: [45, 5, 26, 20] },
    { n: "The sphenoid bone", j: "The greater wing of the sphenoid bone.", r: [32, 38, 11, 14] },
    { n: "The temporal bone", j: "The temporal bone: it holds the ear canal and the mastoid process.", r: [57, 48, 17, 22] },
    { n: "The occipital bone", j: "The occipital bone behind, and it holds the foramen magnum.", r: [81, 45, 15, 22] },
    { n: "The coronal suture", j: "The coronal suture between the frontal and parietal bones.", r: [41, 12, 9, 26] },
    { n: "The mastoid process", j: "The mastoid process behind the ear.", r: [61, 71, 12, 10] },
    { n: "The styloid process", j: "The styloid process is slender and hangs down from the temporal bone.", r: [54, 79, 11, 10] }
  ] },
  "tech16_4.webp": { parts: [
    { n: "The bones of the vault", j: "8 cranial bones make the box that protects the brain.", r: [24, 14, 32, 26] },
    { n: "The bones of the face", j: "14 facial bones: they give the shape and protect the start of breathing and digestion.", r: [18, 58, 28, 28] },
    { n: "The mandible", j: "The mandible: the only movable bone of the face.", r: [20, 78, 18, 14] }
  ] },
  "tech16_11.webp": { parts: [
    { n: "The glabella", j: "The glabella: the smooth prominence between the eyebrows.", r: [72, 33, 20, 10] },
    { n: "The supraorbital notch", j: "The supraorbital notch, above the eye.", r: [3, 33, 32, 14] },
    { n: "The acanthion", j: "The acanthion: the base of the nasal septum, and the central ray exits here in the Waters view.", r: [74, 58, 20, 10] },
    { n: "The menton", j: "The menton: the highest point in the middle of the chin.", r: [74, 75, 22, 10] }
  ] },
  "tech16_12.webp": { parts: [
    { n: "The vertex", j: "The vertex: the highest point of the vault.", r: [78, 4, 18, 10] },
    { n: "The nasion", j: "The nasion: the junction between the nasal and frontal bones.", r: [22, 35, 22, 10] },
    { n: "The glabella", j: "The glabella: the prominence between the eyebrows.", r: [3, 35, 20, 9] },
    { n: "The acanthion", j: "The acanthion: the base of the nose, above the lip.", r: [3, 55, 24, 9] },
    { n: "The inion", j: "The inion: the external occipital protuberance.", r: [74, 60, 22, 10] },
    { n: "The gonion", j: "The gonion: the angle of the mandible, easily felt.", r: [70, 70, 26, 10] },
    { n: "The menton", j: "The menton: the highest prominence of the chin.", r: [3, 70, 24, 9] }
  ] },
  "tech16_14.webp": { parts: [
    { n: "The midsagittal plane", j: "The midsagittal plane must be perpendicular to the middle of the Bucky.", r: [28, 3, 30, 10] },
    { n: "The interpupillary line", j: "The interpupillary line is parallel to the film so the head is not tilted.", r: [6, 44, 28, 10] }
  ] },
  "tech17_7.webp": { parts: [
    { n: "The cervical curve", j: "The cervical curve is concave (lordosis); it forms when the child lifts the head and sits up.", r: [1, 14, 24, 12] },
    { n: "The thoracic curve", j: "The thoracic curve is convex backwards (kyphosis), and is present from birth.", r: [1, 36, 24, 12] },
    { n: "The lumbar curve", j: "The lumbar curve is concave, and forms when the child walks.", r: [1, 55, 24, 12] },
    { n: "The sacral curve", j: "The sacral curve is convex, from birth.", r: [1, 78, 24, 12] },
    { n: "Kyphosis", j: "Kyphosis: an increased thoracic convexity.", r: [30, 49, 26, 10] },
    { n: "Lordosis", j: "Lordosis: an increased lumbar concavity.", r: [30, 71, 26, 10] }
  ] },
  "tech17_9.webp": { parts: [
    { n: "A normal spine", j: "The normal spine with its curves.", r: [18, 50, 20, 14] },
    { n: "Kyphosis", j: "Kyphosis: increased convexity in the thoracic region.", r: [52, 50, 20, 14] },
    { n: "Lordosis", j: "Lordosis: increased lumbar concavity, which shows in pregnancy and obesity.", r: [82, 40, 16, 22] }
  ] },
  "tech17_4.webp": { parts: [
    { n: "Cervical (7)", j: "7 cervical vertebrae, the first of them the atlas and the axis.", r: [2, 17, 24, 10] },
    { n: "Thoracic (12)", j: "12 thoracic vertebrae, each with a pair of ribs.", r: [2, 40, 24, 10] },
    { n: "Lumbar (5)", j: "5 lumbar vertebrae, with the largest and thickest bodies.", r: [2, 68, 24, 10] },
    { n: "The sacrum", j: "The sacrum: 5 fused vertebrae, the back wall of the pelvis.", r: [3, 85, 20, 8] },
    { n: "The coccyx", j: "The coccyx: 3 to 5 fused vertebrae, the remains of the tail.", r: [3, 92, 20, 7] },
    { n: "The discs", j: "The discs: fibrocartilage between the vertebrae that takes the pressure.", r: [50, 46, 20, 10] },
    { n: "The thoracic curve", j: "The thoracic curve is convex backwards.", r: [84, 38, 14, 10] },
    { n: "The lumbar curve", j: "The lumbar curve is concave.", r: [84, 67, 14, 10] }
  ] },
  "tech17_16.webp": { parts: [
    { n: "The atlas, C1", j: "The atlas: no body, two arches only.", r: [28, 6, 44, 12] },
    { n: "The dens", j: "The dens of C2 is the pivot on which the head turns.", r: [36, 15, 26, 9] },
    { n: "The discs", j: "Cartilaginous discs between every two vertebrae.", r: [8, 40, 26, 16] },
    { n: "The spinous process", j: "The spinous process behind, and it can be felt in the neck.", r: [58, 46, 34, 16] }
  ] },
  "tech17_17.webp": { parts: [
    { n: "The anterior arch", j: "The anterior arch of C1.", r: [38, 8, 24, 13] },
    { n: "The dens", j: "The dens of C2 stands in the middle, held by the transverse ligament.", r: [42, 14, 16, 17] },
    { n: "The two superior facets", j: "The two large superior facets receive the occipital condyles.", r: [21, 18, 19, 22] },
    { n: "The transverse process", j: "The transverse process holds a transverse foramen for the vertebral artery.", r: [2, 38, 16, 12] },
    { n: "The posterior tubercle", j: "The posterior tubercle: the remains of the spinous process.", r: [38, 84, 24, 11] }
  ] },
  "tech17_19.webp": { parts: [
    { n: "The lateral mass", j: "The lateral mass of C1 on both sides.", r: [14, 24, 20, 22] },
    { n: "The dens and the body of C2", j: "The dens and the body of C2 show in the middle of the open mouth.", r: [36, 22, 28, 26] }
  ] },
  "tech17_21.webp": { parts: [
    { n: "The costotransverse joint", j: "The costotransverse joint: the rib with the transverse process.", r: [8, 8, 24, 9] },
    { n: "The costovertebral joint", j: "The costovertebral joint: the head of the rib with the body of the vertebra.", r: [55, 3, 26, 9] },
    { n: "T1 to T4", j: "T1 to T4 resemble the cervical vertebrae.", r: [78, 20, 20, 9] },
    { n: "T5 to T8", j: "T5 to T8 are the typical thoracic vertebrae.", r: [80, 49, 18, 9] },
    { n: "T9 to T12", j: "T9 to T12 resemble the lumbar vertebrae.", r: [80, 71, 18, 9] },
    { n: "T11 and T12", j: "T11 and T12 have no costotransverse joint.", r: [3, 87, 28, 9] }
  ] },
  "tech18_27.webp": { parts: [
    { n: "The dens", j: "The dens of C2, the landmark you check in the lateral view.", r: [26, 15, 22, 7] },
    { n: "The intervertebral foramina", j: "The intervertebral foramen: the spinal nerve leaves through it.", r: [5, 32, 26, 9] },
    { n: "The facet joints", j: "The facet joints between the superior and inferior articular processes.", r: [56, 31, 34, 11] },
    { n: "The spinous processes", j: "The spinous processes behind.", r: [62, 42, 30, 10] },
    { n: "The first rib", j: "The first rib on the right, a landmark for the upper thoracic region.", r: [8, 83, 28, 9] }
  ] },
  "tech18_5.webp": { parts: [
    { n: "The occipital protuberance", j: "The occipital protuberance at the back of the skull.", r: [62, 5, 30, 7] },
    { n: "The thyroid cartilage", j: "The thyroid cartilage in front of C5.", r: [8, 19, 28, 7] },
    { n: "The sternal angle", j: "The sternal angle in front of T4-T5.", r: [8, 28, 28, 7] },
    { n: "The lower costal margin", j: "The lower costal margin in front of L2-L3.", r: [8, 51, 30, 7] },
    { n: "The iliac crest", j: "The iliac crest in front of L4-L5.", r: [8, 66, 28, 7] },
    { n: "The anterior superior iliac spine", j: "The ASIS in front of S1-S2.", r: [3, 72, 32, 7] }
  ] },
  "tech18_4.webp": { parts: [
    { n: "The occipital condyles", j: "The occipital condyles sit on the two superior facets of C1.", r: [28, 9, 44, 11] },
    { n: "The lateral mass", j: "The lateral mass of C1.", r: [16, 25, 22, 15] },
    { n: "The dens", j: "The dens in the middle between the two masses.", r: [41, 25, 18, 13] },
    { n: "The body of C2", j: "The body of C2 below the dens.", r: [39, 43, 22, 11] },
    { n: "The spinous process", j: "The spinous process of C2 and C3 at the end of the film.", r: [38, 70, 24, 12] }
  ] },
  "tech18_14.webp": { parts: [
    { n: "The occipital condyles", j: "The occipital condyles sit on the two superior facets of C1.", r: [28, 9, 44, 11] },
    { n: "The lateral mass", j: "The lateral mass of C1.", r: [16, 25, 22, 15] },
    { n: "The dens", j: "The dens in the middle between the two masses.", r: [41, 25, 18, 13] },
    { n: "The body of C2", j: "The body of C2 below the dens.", r: [39, 43, 22, 11] },
    { n: "The spinous process", j: "The spinous process of C2 and C3 at the end of the film.", r: [38, 70, 24, 12] }
  ] },
  "tech18_26.webp": { parts: [
    { n: "The anterior arch of C1", j: "The anterior arch of C1.", r: [60, 8, 34, 8] },
    { n: "The dens", j: "The dens: the pivot of the head between C1 and C2.", r: [52, 14, 26, 8] },
    { n: "The posterior arch of C1", j: "The posterior arch of C1.", r: [16, 13, 34, 8] },
    { n: "The intervertebral foramina", j: "The intervertebral foramina show in the oblique, not in a true lateral.", r: [8, 26, 32, 20] },
    { n: "The first rib", j: "The first rib, a landmark for the change to the thoracic spine.", r: [70, 78, 28, 9] }
  ] },
  "tech19_5.webp": { parts: [
    { n: "Cervical", j: "Cervical: 7 vertebrae, the smallest and the most mobile.", r: [8, 4, 14, 13] },
    { n: "Thoracic", j: "Thoracic: 12 vertebrae, each with a pair of ribs.", r: [9, 19, 13, 26] },
    { n: "Lumbar", j: "Lumbar: 5 vertebrae, with the largest bodies.", r: [9, 52, 13, 14] },
    { n: "The sacrum", j: "The sacrum sits between the two hip bones and completes the vertebral canal.", r: [8, 69, 22, 15] },
    { n: "The discs", j: "The discs: fibrocartilage between every two vertebrae.", r: [40, 30, 16, 22] }
  ] },
  "tech19_6.webp": { parts: [
    { n: "The occipital protuberance", j: "The occipital protuberance at the back of the skull.", r: [50, 3, 13, 6] },
    { n: "The thyroid cartilage", j: "The thyroid cartilage in front of C5.", r: [38, 11, 13, 6] },
    { n: "The sternal angle", j: "The sternal angle in front of T4-T5.", r: [32, 25, 13, 6] },
    { n: "The lower costal margin", j: "The lower costal margin in front of L2-L3.", r: [35, 36, 13, 6] },
    { n: "The iliac crest", j: "The iliac crest in front of L4-L5.", r: [38, 42, 13, 5] },
    { n: "The anterior superior iliac spine", j: "The ASIS in front of S1-S2.", r: [33, 46, 13, 5] }
  ] },
  "tech19_21.webp": { parts: [
    { n: "Scoliosis", j: "Scoliosis: increased lateral curvature, imaged PA standing.", r: [38, 38, 30, 30] },
    { n: "The spine", j: "A standing PA shows the whole curve without distortion.", r: [43, 12, 22, 55] }
  ] },
  "tech19_32.webp": { parts: [
    { n: "The vertebral body", j: "The vertebral body in front, and it is what carries the weight.", r: [66, 59, 28, 8] },
    { n: "The disc space", j: "The disc space between every two bodies.", r: [50, 51, 32, 8] },
    { n: "The spinous process", j: "The spinous process behind.", r: [3, 49, 26, 8] },
    { n: "The transverse process", j: "The transverse process at the side.", r: [66, 70, 28, 8] },
    { n: "The pedicle", j: "The pedicle between the body and the transverse process.", r: [56, 74, 24, 8] }
  ] },
  "tech19_46.webp": { parts: [
    { n: "The sacrum and coccyx", j: "Sacrum and coccyx lateral: 90 kV and 50 mAs, and the central ray perpendicular 4 inches behind the ASIS.", r: [14, 35, 50, 50] }
  ] },
  "tech2_13.webp": { parts: [
    { n: "The packet", j: "The packet: a film inside a plastic wrapper, black paper and lead foil.", r: [24, 7, 26, 32] },
    { n: "The enamel", j: "The enamel: the hardest tissue in the body, and the part that shows white on the film.", r: [61, 13, 32, 10] },
    { n: "The dentin", j: "The dentin lies under the enamel and is less dense than it.", r: [64, 26, 28, 16] },
    { n: "The pulp", j: "The pulp: nerves and blood vessels in the middle of the tooth.", r: [67, 24, 16, 34] },
    { n: "The root", j: "The root, with the root canal inside it.", r: [62, 62, 26, 30] }
  ] },
  "tech2_14.webp": { parts: [
    { n: "The dot", j: "A raised dot in the corner of the packet: it is found by touch, and the convex side faces the beam.", r: [42, 28, 14, 14] },
    { n: "The finger", j: "The finger feels the dot before the packet goes into the mouth.", r: [56, 30, 42, 60] },
    { n: "The packet", j: "The packet, without being bent, and the edge that carries the dot.", r: [2, 10, 52, 80] }
  ] },
  "tech2_21.webp": { parts: [
    { n: "The crowns", j: "The crowns of the lower front teeth.", r: [18, 10, 62, 30] },
    { n: "The roots", j: "The roots and the root canal are visible in the periapical.", r: [24, 38, 52, 32] },
    { n: "The alveolar bone", j: "The bone around the roots, and its density is lower than the tooth's.", r: [8, 58, 84, 32] }
  ] },
  "tech3_32.webp": { parts: [
    { n: "The orbitomeatal line", j: "An imaginary line from the outer corner of the eye to the ear canal (OML).", r: [8, 53, 50, 8] },
    { n: "The outer corner of the eye", j: "The starting point of the line.", r: [6, 50, 10, 12] },
    { n: "The ear canal", j: "The end point of the line, at the opening of the ear.", r: [52, 50, 9, 13] }
  ] },
  "tech4_24.webp": { parts: [
    { n: "The film", j: "The packet is in the holder, parallel to the tooth in the paralleling technique.", r: [20, 8, 12, 62] },
    { n: "The tooth", j: "The tooth axis is parallel to the film.", r: [29, 25, 13, 42] },
    { n: "The X-ray tube", j: "The tube is perpendicular to the tooth and the film together.", r: [64, 18, 34, 58] },
    { n: "The holder", j: "The film holder with a handle outside the mouth fixes the position and prevents cone cutting.", r: [1, 45, 25, 50] }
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
  ] },
  /* MRI Physics, lecture 1: the three drawn figures, worded from that lecture */
  "mri1g_water.webp": { parts: [
    { n: "Water molecule", j: "Water is two hydrogen atoms and one oxygen atom.", r: [6, 26, 58, 56] },
    { n: "Hydrogen atom", j: "The hydrogen is the part that matters for MRI.", r: [8, 33, 12, 16] },
    { n: "Hydrogen atom", j: "The hydrogen is the part that matters for MRI.", r: [47, 32, 12, 16] },
    { n: "Oxygen atom", j: "Water is two hydrogen atoms and one oxygen atom.", r: [22, 47, 23, 30] },
    { n: "Hydrogen proton", j: "The hydrogen nucleus is a single proton with one positive charge, spinning on its axis, and a spinning charge acts like a tiny magnet.", r: [73, 13, 10, 13] }
  ] },
  "mri1g_align.webp": { parts: [
    { n: "B0 field", j: "The scanner's main magnetic field, which the protons' axes realign with.", r: [5, 16, 90, 9] },
    { n: "Parallel alignment", j: "Some protons align up, parallel to the field, while still spinning on their own axes.", r: [5, 31, 88, 7] },
    { n: "Anti-parallel alignment", j: "Slightly fewer align down, anti-parallel, while still spinning on their own axes.", r: [30, 63, 38, 8] },
    { n: "More spins parallel", j: "The figure marks the parallel state low energy, and it is the state more spins are in.", r: [38, 39, 32, 15] },
    { n: "Fewer spins anti-parallel", j: "The figure marks the anti-parallel state higher energy, and it holds fewer spins.", r: [33, 71, 36, 15] }
  ] },
  "mri1g_precess.webp": { parts: [
    { n: "B0 field", j: "The scanner's main magnetic field, the arrow on the left.", r: [10, 12, 10, 60] },
    { n: "Axis of the proton", j: "The dashed line is the proton's own axis, the line it spins about.", r: [48, 8, 3, 84] },
    { n: "Proton", j: "The hydrogen nucleus: a single proton with one positive charge, spinning on its axis.", r: [45, 49, 11, 12] },
    { n: "Precession", j: "The proton's axis turns around B0, and the rate at which the protons spin is the precessional frequency, which depends on the strength of the field.", r: [31, 17, 38, 14] }
  ] }
};

/* English hotspot parts for figures that had none (labels taken from the lecture figure itself) */
(function(){
 var T=window.TAPPARTS=window.TAPPARTS||{};
 var P={"bio1_25.webp":[{"n":"Nucleus","j":"Granular and fibrous; it holds most of the cell's genetic material.","r":[69,3,20,34]},{"n":"Mitochondrion","j":"An ellipsoidal organelle, 2-3 micrometres long and 0.5 wide.","r":[13,12,17,16]},{"n":"Golgi apparatus","j":"Membranous tubes and saccules close to the nucleus; it stores, secretes and packs the proteins the cell exports.","r":[59,53,20,20]},{"n":"Smooth endoplasmic reticulum","j":"A serial channel system between the cell membrane and the nuclear membrane.","r":[32,28,23,26]},{"n":"Rough endoplasmic reticulum","j":"The same channels with ribosomes attached, so they carry the protein made on them.","r":[8,44,21,22]}],"bio1_26.webp":[{"n":"Ribosomes","j":"Prokaryotic cells have ribosomes.","r":[45,18,22,15]},{"n":"Nucleoid","j":"Their DNA is scattered within the cytoplasm, with no nucleus.","r":[34,47,26,17]},{"n":"Cell membrane","j":"Prokaryotic cells are surrounded by a cellular membrane.","r":[0,62,8,20]},{"n":"Cytoplasm","j":"Vital functions occur in the cytoplasm and membrane.","r":[50,62,26,20]}],"bio1g_cycle.webp":[{"n":"G1","j":"Gap 1: just after cytokinesis, the longest stage, with RNA synthesis and tissue growth.","r":[58,37,20,10]},{"n":"S","j":"S phase: DNA synthesis.","r":[28,50,20,10]},{"n":"G2","j":"Early G2 is one of the two most radiosensitive stages of the cycle.","r":[22,27,10,8]},{"n":"M (mitosis)","j":"Radiosensitivity is fourfold greater during mitosis than during interphase.","r":[35,13,13,9]},{"n":"G0","j":"Radioresistance is high in S, late G1 and G0.","r":[87,19,11,8]},{"n":"Interphase","j":"The preparation phase for re-division, and the longest phase of the cycle.","r":[36,84,22,7]}],"bio2_4.webp":[{"n":"Mitochondrion","j":"An ellipsoidal organelle, 2-3 micrometres long and 0.5 wide.","r":[14,14,16,15]},{"n":"Vacuole","j":"A vacuole, labelled in the figure.","r":[34,3,12,14]},{"n":"Nuclear pore","j":"A nuclear pore, labelled in the figure.","r":[72,3,10,10]},{"n":"Golgi apparatus","j":"Membranous tubes and saccules close to the nucleus; it stores, secretes and packs the proteins the cell exports.","r":[60,55,18,18]},{"n":"Endoplasmic reticulum","j":"A complex serial channel system inside the cytoplasm.","r":[9,45,40,26]}],"bio2_5.webp":[{"n":"Ribosomes","j":"Prokaryotic cells have ribosomes.","r":[45,20,22,14]},{"n":"Nucleoid","j":"Their DNA is scattered within the cytoplasm, with no nucleus.","r":[33,50,26,16]},{"n":"Cell membrane","j":"Prokaryotic cells are surrounded by a cellular membrane.","r":[0,64,8,18]},{"n":"Cytoplasm","j":"Vital functions occur in the cytoplasm and membrane.","r":[52,62,24,20]}],"bio3_18.webp":[{"n":"Gap 1 (G1)","j":"Cells grow, carry out normal functions, and replicate their organelles.","r":[40,22,30,12]},{"n":"Synthesis (S)","j":"DNA synthesis.","r":[46,65,24,10]},{"n":"Gap 2 (G2)","j":"Additional growth.","r":[22,66,22,10]},{"n":"Mitosis (M)","j":"Cell division.","r":[24,45,14,10]},{"n":"Cytokinesis","j":"Cytokinesis, the division of the cell after mitosis.","r":[9,29,17,7]},{"n":"Interphase","j":"Interphase, the part of the cycle outside mitosis.","r":[30,2,40,7]}],"bio3n_01.webp":[{"n":"250 kV X-ray: relative LET 3","j":"The lecture's LET table gives this radiation's relative LET in keV per micrometre.","r":[0,13,100,9]},{"n":"Cobalt 60 and 3 MV X-ray: 0.3","j":"The lecture's LET table gives this radiation's relative LET in keV per micrometre.","r":[0,23,100,18]},{"n":"Beta 10 kV 2.3 and beta 1 MV 0.25","j":"The lecture's LET table gives this radiation's relative LET in keV per micrometre.","r":[0,42,100,18]},{"n":"Neutron 2.5 MV 20 and 19 MV 7","j":"The lecture's LET table gives this radiation's relative LET in keV per micrometre.","r":[0,61,100,18]},{"n":"Proton 2 MV 16 and alpha 5 MV 100","j":"The lecture's LET table gives this radiation's relative LET in keV per micrometre.","r":[0,80,100,19]}],"bio3n_02.webp":[{"n":"Photons and electrons: weighting factor 1","j":"The lecture's table of radiation weighting factors (quality factor).","r":[0,12,100,18]},{"n":"Neutrons below 2 MV: 5 to 20","j":"The lecture's table of radiation weighting factors (quality factor).","r":[0,31,100,40]},{"n":"Neutrons above 2 MV: 5 to 10","j":"The lecture's table of radiation weighting factors (quality factor).","r":[0,71,100,17]},{"n":"Protons and alpha particles: 5 and 20","j":"The lecture's table of radiation weighting factors (quality factor).","r":[0,87,100,12]}],"bio3n_03.webp":[{"n":"Gonads: tissue weighting factor 0.20","j":"The lecture's table of tissue weighting factors.","r":[0,13,100,13]},{"n":"Lung, bone marrow, stomach and colon: 0.12","j":"The lecture's table of tissue weighting factors.","r":[0,26,100,13]},{"n":"Thyroid, liver, oesophagus, breast and bladder: 0.05","j":"The lecture's table of tissue weighting factors.","r":[0,39,100,13]},{"n":"Bone surface and skin: 0.01","j":"The lecture's table of tissue weighting factors.","r":[0,52,100,26]},{"n":"Other organs 0.05, total 1","j":"The lecture's table of tissue weighting factors.","r":[0,78,100,20]}],"bio3n_06.webp":[{"n":"The most sensitive: lymphocyte and the cells listed with it","j":"The lecture's table puts the lymphocyte first: immature hematopoietic cells, intestinal epithelium, spermatogonia and ovarian follicle cells follow.","r":[0,3,100,24]},{"n":"Sensitive: bladder and oesophagus epithelium","j":"Sensitive cells in the table: bladder and oesophagus epithelium, gastric mucosa, epidermal epithelium and optic lens epithelium.","r":[0,28,100,16]},{"n":"Moderately sensitive: endothelium and growing bone","j":"Moderately sensitive cells: endothelium, growing bone and cartilage, fibroblast, glial cells, and the mammary, lung, renal, hepatic, pancreas, thyroid and adrenal epithelia.","r":[0,45,100,34]},{"n":"Less sensitive: mature erythrocyte and muscle cell","j":"Least sensitive in the table: mature erythrocyte, muscle cell, mature connective tissue, mature bone and cartilage, and the ganglion cell.","r":[0,81,100,18]}],"np11_5.webp":[{"n":"Serious mental retardation: 0.8% to 40%","j":"After 1 Gy at 8-15 weeks post-ovulation the risk of serious mental retardation rises from 0.8% to 40%.","r":[0,29,100,10]},{"n":"IQ: loss of 25-30 percentage points","j":"The same exposure costs 25 to 30 percentage points of IQ.","r":[0,39,100,10]},{"n":"School performance: 50th to 10th percentile","j":"School performance falls from the 50th percentile to the 10th.","r":[0,49,100,18]},{"n":"Unprovoked seizure: 25 times","j":"Unprovoked seizure without serious mental retardation rises 25 times at ages 2 years and over.","r":[0,67,100,20]}],"np1_13.webp":[{"n":"Proton","j":"Charge +1, mass 1.007276 u, 1.6726 x 10-27 kg, 938.272 MeV, relative mass 1,836.","r":[0,20,100,26]},{"n":"Neutron","j":"No charge, mass 1.008665 u, 1.6749 x 10-27 kg, 939.573 MeV, relative mass 1,839.","r":[0,46,100,26]},{"n":"Electron","j":"Charge -1, mass 0.000548 u, 9.1093 x 10-31 kg, 0.511 MeV, relative mass 1.","r":[0,72,100,28]}],"np3_18.webp":[{"n":"Activity: becquerel and curie","j":"1 Bq = 2.7 x 10-11 Ci; the number of disintegrations of radioactive material per second.","r":[0,24,100,24]},{"n":"Absorbed dose: gray and rad","j":"1 Gy = 100 rad; the energy absorbed from radiation per unit mass of absorber.","r":[0,48,100,24]},{"n":"Exposure: coulombs per kilogram and roentgen","j":"1 C/kg = 3.9 x 10(3) R; the amount of charge liberated by ionizing radiation per unit mass of air.","r":[0,72,100,24]},{"n":"Dose equivalent: sievert and rem","j":"1 Sv = 100 rem; absorbed dose times the quality factor.","r":[0,86,100,14]}],"np3_7.webp":[{"n":"1 Gy = 1 J/kg = 100 rad","j":"One joule per kilogram is 10(7) erg per 10(3) g, which is 10(4) erg/g, which is 100 rad.","r":[0,0,100,100]}],"ct3_6.webp":[{"n":"Slip ring","j":"The slip ring, marked in the figure.","r":[34,28,9,20]},{"n":"Brush","j":"The brush, marked in the figure.","r":[52,38,10,22]}],"np3_20.webp":[{"n":"Mean dose equals activity times S","j":"The mean absorbed dose D equals the accumulated activity A times the S factor.","r":[0,0,100,100]}],"np3g_ladder.webp":[{"n":"Exposure","j":"Measured in coulomb per kilogram.","r":[14,4,74,16]},{"n":"Absorbed dose","j":"Gray (Gy) and rad.","r":[14,26,74,16]},{"n":"Equivalent dose","j":"Sievert (Sv) and rem: absorbed dose times the radiation weighting factor.","r":[14,50,74,18]},{"n":"Effective dose","j":"Sievert: the sum of tissue weighting factor times equivalent dose.","r":[14,75,74,16]}],"np4_3.webp":[{"n":"N over N0 equals exp of minus lambda t","j":"The number left after time t falls exponentially.","r":[0,0,100,100]}],"np4_12.webp":[{"n":"Activity equals lambda N","j":"A(t) equals lambda N, which equals ln2 over the half-life times N.","r":[0,0,100,100]}],"np5_5.webp":[{"n":"Germanium-68 to gallium-68 to zinc-68","j":"Ge-68, 275 days, gives Ga-68; Ga-68 decays by positron, electron capture and gamma, half-life 1.14 hours, to Zn-68.","r":[0,8,100,18]},{"n":"Rubidium-81 to krypton-81m to krypton-81","j":"Rb-81, 4.7 hours, gives Kr-81m, which decays by gamma, 13 seconds, to Kr-81.","r":[0,28,100,15]},{"n":"Strontium-82 to rubidium-82 to krypton-82","j":"Sr-82, 25 days, gives Rb-82, half-life 75 seconds, to Kr-82.","r":[0,45,100,14]},{"n":"Molybdenum-99 to technetium-99m to technetium-99","j":"Mo-99, 67 hours, gives Tc-99m, which decays by gamma, 6 hours, to Tc-99.","r":[0,61,100,15]},{"n":"Tin-113 to indium-113m to indium-113","j":"Sn-113, 118 days, gives In-113m, half-life 1.7 hours, to In-113.","r":[0,78,100,18]}],"np8_14.webp":[{"n":"A single-headed gamma camera","j":"One head, as the figure labels it.","r":[0,1,25,48]},{"n":"Another single-headed gamma camera","j":"A second single-head camera, labelled in the figure.","r":[25,1,25,48]},{"n":"The NaI crystal of a gamma camera","j":"The NaI crystal, shown on its own.","r":[50,1,25,48]},{"n":"The cathode ray oscilloscope (CRO)","j":"The CRO of a gamma camera.","r":[75,1,25,48]},{"n":"The image processing system","j":"The image processing system of a gamma camera.","r":[0,52,25,46]},{"n":"A dual-headed gamma camera","j":"Two heads, labelled in the figure.","r":[25,52,25,46]},{"n":"Another view of a dual-headed camera","j":"A second view of the dual-head camera.","r":[50,52,25,46]},{"n":"The acquisition and processing console","j":"The console of a dual-headed gamma camera.","r":[75,52,25,46]}],"np5_6.webp":[{"n":"Mo-99 to Tc-99m: parent 2.78 d, daughter 6 hr","j":"Daughter gamma 140 keV (90%).","r":[0,29,100,12]},{"n":"Rb-81 to Kr-81m: 4.7 hr, 13 sec","j":"Daughter gamma 190 keV (65%).","r":[0,41,100,12]},{"n":"Sr-113 to In-113m: 115 d, 1.7 min","j":"Daughter gamma 393 keV (64%).","r":[0,53,100,12]},{"n":"Ge-68 to Ga-68: 280 d, 68 min","j":"Daughter gamma 511 keV (176%).","r":[0,65,100,12]},{"n":"Zn-62 to Cu-62: 9.3 hr, 9.8 min","j":"Daughter gamma 511 keV (196%).","r":[0,77,100,11]},{"n":"Sr-82 to Rb-82: 25 d, 1.3 min","j":"Daughter gamma 511 keV (192%).","r":[0,88,100,11]}],"np6_9.webp":[{"n":"Y-89 plus a 40 MeV proton","j":"The reaction gives Zr-89 plus a neutron.","r":[0,5,100,30]},{"n":"The other channels","j":"Zr-88 with two neutrons, Y-88 with a proton and a neutron, Sr-88 with two protons, Zr-87 with three neutrons, Y-87 with a proton and two neutrons.","r":[30,35,70,60]}],"ct2_27.webp":[{"n":"Electron gun","j":"Labelled on the schematic.","r":[3,10,12,18]},{"n":"Focusing coils","j":"Labelled on the schematic.","r":[13,4,14,18]},{"n":"Data acquisition system","j":"Labelled on the schematic.","r":[67,1,26,15]},{"n":"Detector ring","j":"Labelled on the schematic.","r":[64,14,24,12]},{"n":"Target rings","j":"Labelled on the schematic.","r":[74,26,18,14]},{"n":"Electron beam","j":"Labelled on the schematic.","r":[22,74,10,18]},{"n":"Patient table","j":"Labelled on the schematic.","r":[46,77,17,17]}]};
 for(var k in P){ T[k]={parts:P[k]}; }
})();
/* ---- figures that are in FIGDATA but the app never renders ----
   For several lectures the picture list is drawn from placement maps inside the figs_gen files,
   so adding a key to PICS is not enough. This wraps picsFor and, at the end of a lecture's
   sections, appends any figure of that lecture whose key never appeared in the rendered html,
   so it is shown once, with no duplicate of a figure the lecture already draws.
   The wrapper is installed after the last picsFor override has run (DOMContentLoaded), because
   a later script replaces window.picsFor wholesale. */
(function(){
 var F=null;
 try{F=(typeof FIGDATA!=="undefined")?FIGDATA:window.FIGDATA}catch(e){F=window.FIGDATA}
 if(!F)return;
 var byLec={};
 Object.keys(F).forEach(function(k){
  var m=k.match(/^(bio|np|ct|photo|tech|mri)(\d+)/); if(!m)return;
  var lid=m[1]+m[2]; (byLec[lid]=byLec[lid]||[]).push(k);
 });
 /* One visual per slide, and it is the generated one: a raw slide photo is never appended by the
    two appenders below, and after a lecture renders the cleanup pass removes any raw photo card
    whose slide already has a generated drawing, plus any card drawn twice for the same key. */
 function ownFigs(lid){
  try{
   var d=(typeof DATA!=="undefined"&&DATA)?DATA[lid]:null;
   if(!d)return false;
   if(d.figs!=null&&String(d.figs).toLowerCase()==="own")return true;
   var ss=d.sections||[];
   for(var i=0;i<ss.length;i++){ if(ss[i]&&ss[i].figs&&ss[i].figs.length)return true; }
   return false;
  }catch(e){ return false; }
 }
 window.__ownFigs=ownFigs;
 function isRawPhoto(h){ return /Slide image|^\s*<div class="pic"[^>]*>.*?صورة سلايد/.test(h) && !/Generated diagram|رسمة توضيحية متولدة/.test(h); }
 function capOf(c){ var f=c.querySelector('.figcap'); return f?f.textContent:''; }
 function isGenCard(c){ return /Generated diagram|رسمة توضيحية متولدة/.test(capOf(c)); }
 function isPhotoCard(c){ return /^\s*Slide image/.test(capOf(c)) || /^\s*صورة سلايد/.test(capOf(c)); }
 function slideOf(c){
  var m=/stands in for slide\s*(\d+)/.exec(capOf(c)) || /مكان صورة سلايد\s*(\d+)/.exec(capOf(c)) || /slide\s*(\d+)/.exec(capOf(c));
  if(m)return +m[1];
  var im=c.querySelector('img[data-f]'); var k=im?im.getAttribute('data-f'):'';
  var n=/_([0-9]+)\.(webp|jpe?g|png)$/i.exec(k); return n?+n[1]:0;
 }
 function cleanup(){
  var app=document.getElementById("app"); if(!app)return;
  var cards=[].slice.call(app.querySelectorAll(".pic"));
  var genSlides={}, byKey={};
  cards.forEach(function(c){
   var im=c.querySelector("img[data-f]"); var k=im?im.getAttribute("data-f"):"";
   if(isGenCard(c)){ var s=slideOf(c); if(s)genSlides[s]=1; }
   if(!k)return;
   var prev=byKey[k];
   if(prev&&prev.parentNode){
    if(isGenCard(c)&&!isGenCard(prev)){ prev.parentNode.removeChild(prev); byKey[k]=c; }
    else if(c.parentNode){ c.parentNode.removeChild(c); }
    return;
   }
   byKey[k]=c;
  });
  cards.forEach(function(c){
   if(!c.parentNode||!isPhotoCard(c))return;
   var s=slideOf(c); if(s&&genSlides[s]&&c.parentNode) c.parentNode.removeChild(c);
  });
 }
 window.__figcleanup=cleanup;
 function ph(k){
  if(typeof picHtml==="function")return picHtml(k);
  return '<div class="pic" onclick="openPic(\''+k+'\')"><button class="vexp" type="button">Zoom</button><img alt="slide" data-f="'+k+'"><div class="figcap">Slide image</div></div>';
 }
 var seen={}, mine=[];
 function wrap(){
  var o=window.picsFor;
  if(typeof o!=="function")return;
  if(mine.indexOf(o)>=0)return;
  if(o.__tbl){mine.push(o);return}
  if(o.__fixfigs){mine.push(o);return}
  var nf=function(sid,i){
   var h=o.apply(this,arguments); if(typeof h!=="string")h="";
   if(ownFigs(sid))return h;
   var all=byLec[sid]; if(!all||!all.length)return h;
   if(!i)seen[sid]={};
   seen[sid]=seen[sid]||{};
   (h.match(/data-f="([^"]+)"/g)||[]).forEach(function(x){seen[sid][x.slice(8,-1)]=1});
   var n=1;
   try{n=(typeof DATA!=="undefined"&&DATA[sid]&&DATA[sid].sections&&DATA[sid].sections.length)||1}catch(e){n=1}
   if(i>=n-1){
    all.forEach(function(k){ if(seen[sid][k])return; seen[sid][k]=1; if(window.TBLKEYS&&window.TBLKEYS[k])return; var hh=ph(k); if(isRawPhoto(hh))return; h+=hh; });
   }
   return h;
  };
  nf.__fixfigs=1; mine.push(nf); window.picsFor=nf;
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",wrap);
 else wrap();
 window.addEventListener("load",wrap);
 setTimeout(wrap,300); setTimeout(wrap,1500); setInterval(wrap,250);
 /* Some lectures build their sections without ever calling picsFor, so the wrapper above never
    sees them. After a lecture has rendered, compare what the page actually drew inside #app with
    the figure data and add the ones still absent, once, marked so a second pass cannot repeat them. */
 function inject(lid){
  if(ownFigs(lid))return;
  var all=byLec[lid]; if(!all||!all.length)return;
  var app=document.getElementById("app"); if(!app)return;
  if(app.querySelector('[data-figfix="'+lid+'"]'))return;
  var secs=app.querySelectorAll('.sec'); if(!secs.length)return;
  var have={};
  Array.prototype.forEach.call(app.querySelectorAll('img[data-f]'),function(im){have[im.getAttribute('data-f')]=1});
  var miss=all.filter(function(k){ if(have[k]||(window.TBLKEYS&&window.TBLKEYS[k]))return false; return !isRawPhoto(ph(k)); });
  if(!miss.length)return;
  var box=document.createElement('div');
  box.setAttribute('data-figfix',lid);
  box.innerHTML=miss.map(ph).join('');
  secs[secs.length-1].appendChild(box);
  if(typeof initViewers==="function"){try{initViewers()}catch(e){}}
 }
 function hookGo(){
  if(typeof window.goLec==="function"&&!window.goLec.__fixinject){
   var g=window.goLec;
   var ng=function(lid,t){var r=g.apply(this,arguments); setTimeout(function(){inject(lid)},500); setTimeout(cleanup,700); setTimeout(cleanup,1600); return r;};
   ng.__fixinject=1; window.goLec=ng;
  }
  if(typeof window.render==="function"&&!window.render.__fixinject){
   var rd=window.render;
   var nr=function(){
    var r=rd.apply(this,arguments);
    var lid=(typeof window.cur!=="undefined")?window.cur:null;
    if(lid&&String(lid).indexOf(":")<0){setTimeout(function(){inject(lid)},300);setTimeout(cleanup,700);setTimeout(cleanup,1600);}
    return r;
   };
   nr.__fixinject=1; window.render=nr;
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hookGo);
 else hookGo();
 window.addEventListener("load",hookGo);
 setTimeout(hookGo,300); setTimeout(hookGo,1500); setInterval(hookGo,700);
})();

/* Photographs with no labels of their own: one whole-figure hotspot carrying the sentence of the
   section the photo sits in, word for word from that lecture file. Not a caption the lecture lacks. */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"ct1_14.webp":{"parts":[{"n":"From the section: Main components of a CT scanner","j":"Gantry and table: the gantry holds the tube and detectors; the patient lies on the table.","r":[0,0,100,100]}]},"ct1_24.webp":{"parts":[{"n":"From the section: Main components of a CT scanner","j":"Gantry and table: the gantry holds the tube and detectors; the patient lies on the table.","r":[0,0,100,100]}]},"ct2_4.webp":{"parts":[{"n":"From the section: From analog signals to digital data","j":"The challenge: detectors output continuous (analog) currents proportional to the transmitted x-ray intensity, but computers need discrete numbers.","r":[0,0,100,100]}]},"ct4_31.webp":{"parts":[{"n":"From the section: Clinical impact of helical CT","j":"Faster breath-holds mean chest, abdominal and pelvic scans with less respiratory motion and misregistration.","r":[0,0,100,100]}]},"np7_17.webp":{"parts":[{"n":"From the section: Radionuclide imaging, SPECT/PET and hybrids","j":"The image is produced from radioactive decay from an organ , usually as a function of time, giving functional information .","r":[0,0,100,100]}]},"np7_20.webp":{"parts":[{"n":"From the section: Radionuclide imaging, SPECT/PET and hybrids","j":"The image is produced from radioactive decay from an organ , usually as a function of time, giving functional information .","r":[0,0,100,100]}]},"np7_21.webp":{"parts":[{"n":"From the section: Radionuclide imaging, SPECT/PET and hybrids","j":"The image is produced from radioactive decay from an organ , usually as a function of time, giving functional information .","r":[0,0,100,100]}]},"np7_25.webp":{"parts":[{"n":"From the section: Patient preparation, safety, benefits and risks","j":"Preparation is minimal ; most tests need none.","r":[0,0,100,100]}]},"np7_30.webp":{"parts":[{"n":"From the section: Patient preparation, safety, benefits and risks","j":"Preparation is minimal ; most tests need none.","r":[0,0,100,100]}]},"np9_3.webp":{"parts":[{"n":"From the section: Acquisition parameters and multi-head cameras","j":"The camera rotates around the patient .","r":[0,0,100,100]}]},"np9_12.webp":{"parts":[{"n":"From the section: Acquisition parameters and multi-head cameras","j":"The camera rotates around the patient .","r":[0,0,100,100]}]},"np9_16.webp":{"parts":[{"n":"From the section: SPECT applications","j":"A transverse brain SPECT shows hot spots (slide: right posterior region).","r":[0,0,100,100]}]},"np10_2.webp":{"parts":[{"n":"From the section: What is PET?","j":"Positron emission tomography (PET) is a nuclear medicine technique producing a 3D image of functional processes .","r":[0,0,100,100]}]},"np12_25.webp":{"parts":[{"n":"From the section: Facility design, storage, waste and monitoring","j":"Source store : controlled area, protected from environmental conditions, only for radioactive material, enough shielding, fire resistant, secure.","r":[0,0,100,100]}]},"np12_27.webp":{"parts":[{"n":"From the section: Facility design, storage, waste and monitoring","j":"Source store : controlled area, protected from environmental conditions, only for radioactive material, enough shielding, fire resistant, secure.","r":[0,0,100,100]}]}};for(var k in P){T[k]=P[k];}})();

/* np1 decay-types chart: every name and line here comes from np1's own section np1_5
   ("Generic decay equation and decay types"), which classifies decay by the particle emitted. */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};
T["np1g_decay.webp"]={parts:[
 {"n":"\u03b1-decay","j":"Types of decay, distinguished by the particle emitted: (1) \u03b1-decay.","r":[2,41,19,37]},
 {"n":"Negatron (\u03b2-)","j":"(2) \u03b2-decay: negatron (\u03b2-), positron (\u03b2+), electron capture (EC).","r":[22,41,18,37]},
 {"n":"Positron (\u03b2+)","j":"(2) \u03b2-decay: negatron (\u03b2-), positron (\u03b2+), electron capture (EC).","r":[42,41,17,37]},
 {"n":"Electron capture (EC)","j":"(2) \u03b2-decay: negatron (\u03b2-), positron (\u03b2+), electron capture (EC).","r":[61,41,17,37]},
 {"n":"\u03b3-decay","j":"(3) \u03b3-decay.","r":[80,41,18,37]}
]};})();

/* Arabic for the drawn figures, part by part (4 figures, 30 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio1n_01.webp":{"parts":[{"n":"المستوى الذري","j":"العناصر هي وحدات بناء الجسم: O وC وH وN لوحدهم بيكوّنوا أكتر من 95% من كتلة الجسم، وبإضافة Na وK وP وCl وCa وMg وS بنعدّي 99.5%.","r":[2,6,19,85]},{"n":"المستوى الجزيئي","j":"مركبات الجسم خمس مجموعات: دهون، ماء، بروتينات، كربوهيدرات (جليكوجين) ومعادن. والماء لوحده بيوصل 60% من جسم البالغ.","r":[22,6,18,85]},{"n":"المستوى الخلوي","j":"أكتر من 10^18 خلية، محاطة بسائل خارج الخلية ومثبتة في شبكة مواد صلبة خارجها؛ وداخل الخلية بيحصل أغلب التمثيل الغذائي.","r":[41,6,18,85]},{"n":"مستوى الأنسجة والأجهزة","j":"المكوّنات الأساسية: نسيج دهني، عضلة هيكلية، عظم، أعضاء داخلية ومخ.","r":[60,6,18,85]},{"n":"الجسم كله","j":"خامس المستويات؛ والضرر الإشعاعي في مستوى أقل بيظهر في المستويات اللي فوقه.","r":[79,6,20,85]}]},"bio1n_02.webp":{"parts":[{"n":"النواة","j":"بتحمل أغلب المعلومات الوراثية في الكروموسومات، وبتتحكم في الخلية بتنظيم التعبير الجيني مع إن الجينات تفضل سليمة.","r":[33,7,20,29]},{"n":"النوية","j":"مركز النواة، وفيه بيتصنّع البروتين والريبوسومات.","r":[40,17,12,14]},{"n":"الشبكة الإندوبلازمية الملساء","j":"قنوات بين غشاء الخلية والغشاء النووي؛ بتدور التغذية في السيتوبلازم وبتصنّع الدهون والهرمونات الستيرويدية.","r":[17,28,20,28]},{"n":"الشبكة الإندوبلازمية الخشنة","j":"نفس القنوات وعليها ريبوسومات، فبتحمل البروتين اللي بيتصنّع عليها.","r":[54,12,19,26]},{"n":"جهاز جولجي","j":"أنابيب وأكياس قريبة من النواة؛ بيخزّن ويفرز ويغلّف البروتينات اللي الخلية بتصدّرها.","r":[58,44,21,25]},{"n":"الميتوكوندريا","j":"وحدة الطاقة في الخلية، طولها 2–3 ميكرومتر وعرضها 0.5؛ بتطلق الطاقة بكسر الروابط الكيميائية للمركبات العضوية.","r":[20,47,18,16]},{"n":"الليسوسوم","j":"كيس مستدير فيه إنزيمات هاضمة بتهضم وتتخلص من التراكيب الزايدة أو الضارة جوه الخلية.","r":[28,66,9,10]},{"n":"الجسم المركزي","j":"أنابيب بتكوّن خيوط المغزل وقت الانقسام، والمغزل هو اللي بيشد الكروماتيدات للقطبين.","r":[42,59,13,18]},{"n":"الريبوسومات","j":"65% RNA و35% بروتين؛ بتصنّع البروتين، موجودة على الشبكة الخشنة وحرة في السيتوبلازم.","r":[56,69,11,8]},{"n":"السيتوبلازم","j":"المادة شبه السائلة بين الغشاء والنواة، وفيها كل أحداث الخلية الحيوية.","r":[64,60,13,13]},{"n":"غشاء الخلية","j":"الغلاف اللي حوالين الخلية وبيفصل اللي جواها عن اللي براها.","r":[56,79,14,7]}]},"bio1n_03.webp":{"parts":[{"n":"الغلاف النووي","j":"الغلاف اللي حوالين النواة، فيه ثقوب وريبوسومات ملتصقة بيه.","r":[62,9,11,78]},{"n":"الغشاء الخارجي","j":"الغشاء الخارجي للغلاف النووي، وعليه ريبوسومات.","r":[64,13,7,7]},{"n":"الغشاء الداخلي","j":"الغشاء الداخلي الملاصق للنواة، وبينه وبين الخارجي مسافة صغيرة.","r":[66,21,7,8]},{"n":"الثقب النووي","j":"فتحات في الغلاف بتتحكم في اللي بيمر بين النواة والسيتوبلازم.","r":[16,58,10,10]},{"n":"ريبوسومات على الغلاف","j":"ريبوسومات على الغشاء النووي الخارجي، بتصنّع البروتين اللي بيتصدّر من الخلية.","r":[15,9,13,27]},{"n":"النوية","j":"مركز النواة: بتصنّع البروتين والريبوسومات، بتختفي في الطور التمهيدي وترجع في الطور الانتهائي.","r":[41,33,16,20]},{"n":"النيوكليوبلازم","j":"الوسط اللي بيملا النواة بين الكروماتين، وفيه بروتينات وأيونات.","r":[63,44,13,13]},{"n":"الكروماتين المتغاير","j":"الجزء الغامق المتكثف من الكروماتين زي ما هو مرسوم؛ والكروماتين DNA مع بروتين وبيتحول لكروموسومات وقت الانقسام.","r":[60,56,13,12]},{"n":"الكروماتين الحقيقي","j":"الجزء المفتوح المنتشر من الكروماتين، مرسوم كخيوط فاتحة.","r":[53,65,14,13]}]},"bio1n_04.webp":{"parts":[{"n":"الكروماتيد الشقيق (يسار)","j":"واحدة من نسختين متطابقتين للكروموسوم بعد التضاعف؛ بيفضلوا ملتحمين عند السنترومير لحد طور الانفصال.","r":[30,9,16,50]},{"n":"الكروماتيد الشقيق (يمين)","j":"النسخة التانية؛ والاتنين مع بعض بيكوّنوا الكروموسوم الواحد.","r":[55,9,15,50]},{"n":"السنترومير","j":"النقطة اللي بتمسك الكروماتيدين مع بعض، وعليها بتتعلق خيوط المغزل عشان تشدهم للقطبين.","r":[44,40,12,11]},{"n":"الذراع القصير (p)","j":"الجزء اللي فوق السنترومير؛ وطول الكروموسوم كله من 0.2 لـ 20 ميكرومتر زي ما هو مكتوب على الرسم.","r":[56,13,15,22]},{"n":"الذراع الطويل (q)","j":"الجزء اللي تحت السنترومير؛ والذراعين مع بعض بيدّوا الكروموسوم شكله.","r":[57,52,15,34]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (2 figures, 8 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio1n_05.webp":{"parts":[{"n":"1 · DNA","j":"شريطين ملتفين حوالين بعض: الـDNA نفسه، وأول مستوى من التغليف.","r":[2,4,14,79]},{"n":"2 · DNA مع بروتين","j":"الـDNA بيلتف حوالين بروتينات (هيستونات)، والاتنين مع بعض بيكوّنوا الكروماتين.","r":[19,4,15,79]},{"n":"3 · الكروماتين","j":"الخيط الملفوف: DNA مع بروتين، وهو الشكل اللي بياخده الكروموسوم في معظم دورة الخلية.","r":[38,4,17,79]},{"n":"4 · الكروماتيد","j":"الكروماتين بيتكثف أكتر وبيتضاعف، فيطلع كروماتيدين شقيقين ملتحمين مع بعض.","r":[59,4,16,79]},{"n":"5 · الكروموسوم","j":"الشكل المتكثف النهائي وقت الانقسام: كروماتيدين ملتحمين عند السنترومير.","r":[79,4,19,79]}]},"bio1n_06.webp":{"parts":[{"n":"القطب والجسم المركزي (يسار)","j":"الجسم المركزي بيتحرك للقطب وخيوط المغزل بتبدأ منه، زي ما بيحصل في الطور التمهيدي.","r":[17,24,20,47]},{"n":"القطب والجسم المركزي (يمين)","j":"القطب التاني؛ وكل كروماتيد بيروح لقطب، فالنتيجة خليتين كل واحدة فيها طقم كروموسومات كامل.","r":[62,24,20,47]},{"n":"الكروموسومات بتتحرك للقطبين","j":"في طور الانفصال المغزل بينقبض ويرتخي فيكسر السنترومير؛ والكروماتيدين الشقيقين بينفصلوا وبيتحركوا للقطبين.","r":[34,16,33,56]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (3 figures, 19 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio2n_01.webp":{"parts":[{"n":"أشعة جاما","j":"بتطلع من جوه النواة لما نواة غير مستقرة تتحلل؛ وأقصر طول موجي وأعلى تردد على الرسم.","r":[19,17,42,9]},{"n":"أشعة إكس","j":"من برّه النواة: الإلكترونات بتتباطأ في هدف من التنجستن أو الذهب. نفس طبيعة جاما، والفرق بس في طريقة الإنتاج.","r":[19,27,42,9]},{"n":"الأشعة فوق البنفسجية","j":"طولها الموجي أطول من إكس فطاقة فوتونها أقل، وبتقع برّه مجموعة الأشعة المؤينة.","r":[19,39,42,9]},{"n":"الضوء المرئي","j":"الطاقات اللي العين بتستجيب لها؛ وطاقة فوتونه صغيرة جدًا مقارنة بأشعة إكس.","r":[19,50,42,9]},{"n":"الأشعة تحت الحمراء (حرارة)","j":"طول موجي أطول وطاقة فوتون أقل؛ وبتتحس كحرارة.","r":[19,61,42,9]},{"n":"الميكروويف","j":"طاقة فوتون منخفضة جدًا، ومش قادر تأيّن الذرات.","r":[19,72,42,9]},{"n":"موجات الراديو","j":"أطول طول موجي وأقل طاقة فوتون، وبتمشي بنفس سرعة c بتاعة جاما.","r":[19,82,42,10]},{"n":"الأسهم التلاتة","j":"الطول الموجي بيقل بينما التردد وطاقة الفوتون بيزيدوا مع بعض: E = hv، والطول الموجي = 12.4 / E لما E بالـkeV والطول بالأنجستروم.","r":[70,10,28,66]}]},"bio2n_02.webp":{"parts":[{"n":"المحورين","j":"الخلايا على المحور الرأسي والجرعة على الأفقي. الرسم بيوضح المقايضة: جرعة أكبر معناها خلايا ناجية أقل وطفرات أكتر.","r":[0,5,7,93]},{"n":"الخلايا الناجية","j":"المنحنى النازل: عدد الخلايا اللي لسه عايشة بيقل كل ما الجرعة تزيد، لأن قدرة الخلية على الإصلاح محدودة.","r":[5,8,24,46]},{"n":"خلايا حية بس متحولة","j":"المنحنى الأصفر على شكل جرس: الجرعات الصغيرة بتسيب الخلايا عايشة، وقمته هي الجرعة اللي فيها أكبر عدد خلايا متحولة ولسه حية.","r":[24,30,42,52]},{"n":"الخلايا المتحولة","j":"المنحنى البنفسجي الصاعد: معدل الطفرات بيزيد مع الجرعة، خطي مع الجرعة بس مش خطي في الجرعات الصغيرة زي ما المحاضرة بتقول.","r":[54,8,41,60]}]},"bio2n_03.webp":{"parts":[{"n":"الإشعاع","j":"نقطة البداية: الإشعاع المؤين بيدخّل طاقة في المادة ويكسر الروابط على مساره.","r":[41,5,28,9]},{"n":"الـDNA","j":"أهم هدف: الـDNA اللي شايل معلومات الانقسام والنمو، فالضرر فيه بيأثر على الخلية كلها.","r":[43,25,24,9]},{"n":"تحول الخلية","j":"لو الخلية ما ماتتش، الضرر بيتحول لتغيير دايم في سلوكها.","r":[13,44,36,12]},{"n":"موت الخلية الانقسامي","j":"الطريق التاني: الخلية بتموت وقت الانقسام، والكسر المزدوج في الشريط هو السبب الشائع.","r":[60,44,37,12]},{"n":"ضرر جيني","j":"تغيير في الجينات بيتورّث للخلايا اللي بعدها.","r":[2,67,30,11]},{"n":"تحول خبيث","j":"الخلية بتفقد التحكم وتبدأ تنقسم بلا رادع: الخطوة اللي قبل السرطان.","r":[34,67,33,11]},{"n":"السرطان","j":"النتيجة النهائية لو التحول الخبيث كمّل. والمحاضرة بتقول إن أغلب الضرر بيتصلّح والتحول بيحصل أحيانًا بس.","r":[38,86,26,10]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (3 figures, 15 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio2n_04.webp":{"parts":[{"n":"التأثير المباشر (a)","j":"الفوتون بيأيّن ذرات الـDNA نفسه، بتفاعل كهروضوئي أو كومبتون، فيكسر شريط أو الاتنين؛ وده هو الغالب مع الإشعاع عالي الـLET.","r":[20,20,58,25]},{"n":"كسر في شريط واحد (b)","j":"شريط واحد اتكسر: الخلية عادةً بتصلّحه، فنادرًا ما بيموتها.","r":[3,50,47,33]},{"n":"كسر مزدوج (c)","j":"الشريطين اتكسروا في نفس المكان: ده اللي بيقتل الخلية في الغالب، لأن إصلاحه صعب.","r":[52,50,46,35]}]},"bio2n_05.webp":{"parts":[{"n":"الـDNA","j":"الهدف: المحاضرة بتقول إن ربع لـتلث الضرر مباشر، والباقي غير مباشر عن طريق الشقوق الحرة.","r":[7,3,21,93]},{"n":"موضع الضرر","j":"نقطة الضرر على الشريط: الشقوق الحرة بتحط على الـDNA وتكسره.","r":[15,40,12,17]},{"n":"OH•","j":"شقيقة الهيدروكسيل: متعادلة كهربيًا وفيها إلكترون غير مزدوج، ونشيطة جدًا، وعمرها 10 أس سالب 10 ثانية بس.","r":[43,37,14,9]},{"n":"H•","j":"شقيقة الهيدروجين: نفس العمر القصير، وعشان كده بتتحد مع الأكسجين وتكوّن HO2 اللي عمرها أطول.","r":[43,57,13,9]},{"n":"الماء H2O","j":"المصدر: جسم الإنسان حوالي 70% ماء، فأغلب الشقوق بتيجي من تحلل الماء الإشعاعي.","r":[58,43,21,24]},{"n":"الفوتون","j":"الفوتون بيدي طاقته للماء ويأيّنه: H2O إلى H2O+ مع e-، وسلسلة الشقوق الحرة بتبدأ من هنا.","r":[70,20,25,24]}]},"bio2n_06.webp":{"parts":[{"n":"الـDNA","j":"نفس الهدف: ضرر غير مباشر عن طريق نواتج تحلل الماء الإشعاعي.","r":[12,2,19,96]},{"n":"مواضع الضرر","j":"النجوم الصفراء على الشريط: نقاط الكسر اللي وصلتها الشقوق.","r":[11,13,14,67]},{"n":"الماء H2O","j":"المصدر: تحلل الماء الإشعاعي بيولّد كل النواتج اللي على الشمال.","r":[66,40,14,12]},{"n":"الإلكترون e-","j":"الإلكترون اللي بيتحرر لما الماء يتأين، وهو أول ناتج في السلسلة.","r":[40,41,11,10]},{"n":"H2O2","j":"فوق أكسيد الهيدروجين: بيتكوّن أكتر مع الإشعاع عالي الـLET زي الألفا، وعمره 10 أس سالب 5 ثانية، أطول من الشقوق البسيطة.","r":[42,12,17,12]},{"n":"شقيقة الأكسجين","j":"ناتج تاني من تحلل الماء الإشعاعي؛ وبيشارك في أكسدة الوسط حوالين الخلية.","r":[43,71,12,12]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (5 figures, 22 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio3n_04.webp":{"parts":[{"n":"قمة المنحنى","j":"أعلى RBE عند LET حوالي 100 keV لكل ميكرومتر: التأين هناك كفاية لقتل الخلية من غير هدر.","r":[38,13,23,18]},{"n":"الناحية اليسرى (LET منخفض)","j":"كل ما الـLET يزيد نفس الجرعة بتعمل ضرر أكتر، فالـRBE بيزيد. وRBE = جرعة أشعة إكس 250 كيلوفولت مقسومة على جرعة الاختبار لنفس التأثير.","r":[5,55,24,30]},{"n":"فوق 100 keV/ميكرومتر (إفراط في القتل)","j":"فوق 100 keV لكل ميكرومتر الـRBE بيقل: كثافة التأين بتبقى أكتر من اللي محتاجه لتعطيل الخلية، فالجرعة الزايدة بتضيع. وده تأثير الإفراط في القتل.","r":[64,40,29,38]},{"n":"الخط المتقطع عند 100 keV/ميكرومتر","j":"بيحدد الـLET اللي عنده أقصى فاعلية بيولوجية، وهو المرجع للرسم كله.","r":[48,12,7,72]}]},"bio3n_05.webp":{"parts":[{"n":"المرحلة الفيزيائية (10 أس سالب 15 ثانية)","j":"الفوتون الداخل بيدي طاقته للإلكترونات في حوالي 10 أس سالب 15 ثانية، أسرع مرحلة في السلسلة.","r":[7,2,85,16]},{"n":"المرحلة الكيميائية الأولى (10 أس سالب 10 ثانية)","j":"بيتكوّن إلكترون سريع أو بوزيترون بيأيّن الماء اللي حواليه في حوالي 10 أس سالب 10 ثانية.","r":[7,19,85,16]},{"n":"المرحلة الكيميائية التانية (10 أس سالب 5 ثانية)","j":"الشقوق الحرة بتتكوّن وبتتفاعل مع بعضها في حوالي 10 أس سالب 5 ثانية، زي H2O2 اللي عمره 10 أس سالب 5 ثانية.","r":[7,36,85,16]},{"n":"المرحلة البيولوجية (دقايق لسنين)","j":"الضرر البيولوجي بيظهر على مدى طويل: دقايق أو شهور أو سنين، على حسب الخلية والنسيج.","r":[7,52,85,16]},{"n":"كسر في الـDNA","j":"آخر السلسلة الكيميائية: الكسر في الـDNA هو الضرر اللي بيوصل للخلية.","r":[7,69,85,13]},{"n":"التأثير البيولوجي","j":"الناتج النهائي: موت الخلية أو تحولها، وده اللي بيتقاس عليه W_R وRBE.","r":[8,86,85,11]}]},"bio3n_07.webp":{"parts":[{"n":"وحدات وظيفية على التوالي","j":"الأعضاء التوالي زي النخاع الشوكي والمريء والمستقيم: وحداتها ورا بعضها في سلسلة.","r":[18,9,14,79]},{"n":"الإشعاع","j":"الإشعاع بيضرب وحدة واحدة، وفي العضو التوالي ده أخطر منه في العضو التوازي.","r":[4,31,16,34]},{"n":"وحدة متضررة","j":"ضرر حرج في وحدة واحدة كفاية لتعطيل العضو كله، لأن الوحدات على التوالي.","r":[18,42,14,17]},{"n":"النتيجة: العضو بيفشل","j":"السلسلة بتتكسر عند الوحدة المتضررة، فالعضو كله بيقف عن العمل.","r":[64,10,14,79]}]},"bio3n_08.webp":{"parts":[{"n":"وحدات سليمة","j":"الأعضاء التوازي زي الرئة والكبد وعضلة القلب: كل وحدة شغالة لوحدها.","r":[16,15,25,72]},{"n":"الإشعاع","j":"الإشعاع بيضرب عمود واحد، وتأثيره على العضو بيعتمد على كام وحدة فاضلة سليمة.","r":[4,24,17,29]},{"n":"وحدة متضررة","j":"الضرر الحرج في وحدة واحدة بيأثر عليها بس، والعضو بيكمّل بالباقي.","r":[20,15,10,71]},{"n":"العضو لسه شغال","j":"الوحدات التانية سليمة، فالعضو لسه بيأدي وظيفته. وعشان كده الأعضاء التوازي بتتحمل جرعة أكبر.","r":[59,11,33,80]}]},"bio4n_01.webp":{"parts":[{"n":"المرحلة البادرية","j":"أول حاجة بعد التعرض: غثيان وقيء وإجهاد، وشدتهم ومدتهم بتعتمد على الجرعة.","r":[20,17,19,71]},{"n":"المرحلة الكامنة","j":"الأعراض بتختفي والمريض بيحس إنه كويس، من ساعات لأسابيع؛ وطولها بيتناسب عكسيًا مع الجرعة.","r":[39,17,17,71]},{"n":"المرض الظاهر","j":"هنا بتظهر المتلازمة على حسب الجرعة: وعائية دماغية فوق 100 Gy، معوية 5–12 Gy، دموية 2.5–5 Gy.","r":[56,17,17,71]},{"n":"الشفاء أو الوفاة","j":"نهاية المتلازمة. ولو المرحلة الكامنة مش موجودة والمرض جه على طول، فالجرعة غالبًا كانت عالية جدًا.","r":[74,17,16,71]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (4 figures, 19 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio1g_mitosis.webp":{"parts":[{"n":"الطور التمهيدي","j":"الغشاء النووي والشبكة الإندوبلازمية بيختفوا، والكروموسومات بتقصر وتتخن، والجسيمات المركزية بتتحرك للأقطاب، والنوية بتختفي وخيوط المغزل بتتكوّن من الأقطاب للمركز.","r":[3,12,22,58]},{"n":"الطور الاستوائي","j":"الكروموسومات بتقصر وتتخن أكتر، والكروماتيدات الشقيقة بتفضل ملتحمة عند السنتروميرات، وبتصطف جنب بعض على المستوى الاستوائي ومتعلقة بخيوط المغزل.","r":[28,12,22,58]},{"n":"طور الانفصال","j":"انقباض وارتخاء المغزل بيكسر السنتروميرات، والكروماتيدات الشقيقة بتنفصل وبتتحرك لأقطاب متضادة.","r":[53,12,22,58]},{"n":"الطور الانتهائي","j":"الكروموسومات بترجع كروماتين، وخيوط المغزل بتختفي، والنوية والغشاء النووي بيرجعوا، وتصنيع RNA والبروتين بيبدأ من جديد، وبعدها انقسام السيتوبلازم بيكمّل الانقسام.","r":[77,12,21,58]}]},"bio1_25.webp":{"parts":[{"n":"النواة","j":"حبيبية وليفية؛ وبتحمل أغلب المادة الوراثية للخلية.","r":[69,3,20,34]},{"n":"الميتوكوندريا","j":"عضية بيضاوية، طولها 2–3 ميكرومتر وعرضها 0.5.","r":[13,12,17,16]},{"n":"جهاز جولجي","j":"أنابيب وأكياس غشائية قريبة من النواة؛ بيخزّن ويفرز ويغلّف البروتينات اللي الخلية بتصدّرها.","r":[59,53,20,20]},{"n":"الشبكة الإندوبلازمية الملساء","j":"نظام قنوات متسلسل بين غشاء الخلية والغشاء النووي.","r":[32,28,23,26]},{"n":"الشبكة الإندوبلازمية الخشنة","j":"نفس القنوات وعليها ريبوسومات، فبتحمل البروتين اللي بيتصنّع عليها.","r":[8,44,21,22]}]},"bio1_26.webp":{"parts":[{"n":"الريبوسومات","j":"الخلايا بدائية النواة فيها ريبوسومات.","r":[45,18,22,15]},{"n":"المنطقة النووية","j":"الـDNA بتاعها منتشر في السيتوبلازم، ومن غير نواة.","r":[34,47,26,17]},{"n":"غشاء الخلية","j":"الخلايا بدائية النواة محاطة بغشاء خلوي.","r":[0,62,8,20]},{"n":"السيتوبلازم","j":"الوظائف الحيوية بتحصل في السيتوبلازم والغشاء.","r":[50,62,26,20]}]},"bio1g_cycle.webp":{"parts":[{"n":"G1","j":"فجوة 1: بعد انقسام السيتوبلازم على طول، أطول مرحلة، وفيها تصنيع RNA ونمو الأنسجة.","r":[58,37,20,10]},{"n":"S","j":"طور S: تصنيع الـDNA.","r":[28,50,20,10]},{"n":"G2","j":"أول G2 واحدة من أكتر مرحلتين حساسية للإشعاع في الدورة.","r":[22,27,10,8]},{"n":"M (الانقسام)","j":"الحساسية للإشعاع أثناء الانقسام أربع أضعافها أثناء الطور البيني.","r":[35,13,13,9]},{"n":"G0","j":"المقاومة للإشعاع عالية في S وآخر G1 وG0.","r":[87,19,11,8]},{"n":"الطور البيني","j":"مرحلة التحضير لإعادة الانقسام، وأطول مرحلة في الدورة.","r":[36,84,22,7]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (3 figures, 15 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"bio2_4.webp":{"parts":[{"n":"الميتوكوندريا","j":"عضية بيضاوية، طولها 2–3 ميكرومتر وعرضها 0.5.","r":[14,14,16,15]},{"n":"الفجوة","j":"فجوة، مكتوبة على الرسم.","r":[34,3,12,14]},{"n":"الثقب النووي","j":"ثقب في الغشاء النووي، مكتوب على الرسم.","r":[72,3,10,10]},{"n":"جهاز جولجي","j":"أنابيب وأكياس غشائية قريبة من النواة؛ بيخزّن ويفرز ويغلّف البروتينات اللي الخلية بتصدّرها.","r":[60,55,18,18]},{"n":"الشبكة الإندوبلازمية","j":"نظام قنوات متسلسل معقّد جوه السيتوبلازم.","r":[9,45,40,26]}]},"bio2_5.webp":{"parts":[{"n":"الريبوسومات","j":"الخلايا بدائية النواة فيها ريبوسومات.","r":[45,20,22,14]},{"n":"المنطقة النووية","j":"الـDNA بتاعها منتشر في السيتوبلازم، ومن غير نواة.","r":[33,50,26,16]},{"n":"غشاء الخلية","j":"الخلايا بدائية النواة محاطة بغشاء خلوي.","r":[0,64,8,18]},{"n":"السيتوبلازم","j":"الوظائف الحيوية بتحصل في السيتوبلازم والغشاء.","r":[52,62,24,20]}]},"bio3_18.webp":{"parts":[{"n":"فجوة 1 (G1)","j":"الخلايا بتنمو وبتأدي وظائفها الطبيعية وبتضاعف عضوياتها.","r":[40,22,30,12]},{"n":"التصنيع (S)","j":"تصنيع الـDNA.","r":[46,65,24,10]},{"n":"فجوة 2 (G2)","j":"نمو إضافي.","r":[22,66,22,10]},{"n":"الانقسام (M)","j":"انقسام الخلية.","r":[24,45,14,10]},{"n":"انقسام السيتوبلازم","j":"انقسام السيتوبلازم، يعني تقسيم الخلية بعد الانقسام.","r":[9,29,17,7]},{"n":"الطور البيني","j":"الطور البيني، الجزء من الدورة اللي برّه الانقسام.","r":[30,2,40,7]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (5 figures, 29 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np1_7.webp":{"parts":[{"n":"موجات الراديو","j":"أطول طول موجي وأقل طاقة في الطيف، وغير مؤينة.","r":[18,2,64,13]},{"n":"الميكروويف","j":"أقصر من الراديو وأطول من تحت الحمراء، وغير مؤين برضه.","r":[18,16,64,13]},{"n":"تحت الحمراء","j":"إشعاع حراري طاقته أقل من الضوء المرئي، فمش قادر يأيّن الذرات.","r":[18,29,64,13]},{"n":"الضوء المرئي","j":"الجزء اللي العين بتشوفه؛ طاقته متوسطة، ومش بيأيّن الأنسجة.","r":[18,42,64,13]},{"n":"فوق البنفسجية","j":"طاقتها أعلى من المرئي؛ بتأيّن وبتضر الجلد وعدسة العين.","r":[18,56,64,13]},{"n":"أشعة إكس","j":"إشعاع مؤين قصير الطول الموجي، بيتولد برّه النواة في سحابة الإلكترونات.","r":[18,70,64,13]},{"n":"أشعة جاما","j":"أعلى طاقة وأقصر طول موجي، بتتولد في النواة، وهي الأشعة المستخدمة في تصوير الطب النووي.","r":[18,84,64,13]}]},"np1_9.webp":{"parts":[{"n":"مسافة 2d","j":"ضعف المسافة، فنفس الفوتونات بتتوزع على أربع أضعاف المساحة.","r":[6,80,84,10]},{"n":"مسافة d","j":"على مسافة d الإشعاع بيمر على مساحة A.","r":[6,68,36,10]},{"n":"مساحة 4A","j":"المساحة بقت أربع أضعاف، لأن 2 تربيع، فالشدة بتنزل للربع: الشدة بتتناسب عكسيًا مع مربع المسافة.","r":[82,20,14,61]},{"n":"مساحة A","j":"نفس الفوتونات على مساحة صغيرة، فالكثافة أعلى.","r":[40,36,7,28]},{"n":"المصدر","j":"مصدر نقطي بيشع بالتساوي في كل الاتجاهات.","r":[3,42,9,12]}]},"np1_16.webp":{"parts":[{"n":"الهيدروجين-1 (بروتيوم)","j":"بروتون واحد ومن غير نيوترون: أخف نظير للهيدروجين.","r":[2,1,30,36]},{"n":"الهيدروجين-2 (ديوتيريوم)","j":"بروتون ونيوترون؛ والكيمياء نفس كيمياء الهيدروجين، النواة بس هي اللي مختلفة.","r":[34,1,29,36]},{"n":"الهيدروجين-3 (تريتيوم)","j":"بروتون ونيوترونين؛ النيوترون الزايد بيخليه غير مستقر وبيلفظ بيتا.","r":[68,1,30,36]},{"n":"البروتون","j":"شحنة +1، وكتلته حوالي 1836 ضعف الإلكترون.","r":[24,43,12,8]},{"n":"النيوترون","j":"من غير شحنة، وكتلته قريبة من البروتون، حوالي 1839 كتلة إلكترون.","r":[45,43,13,8]}]},"np1_21.webp":{"parts":[{"n":"منحنى التحلل","j":"التحلل أسي: النشاط بيقل بنفس النسبة كل عمر نصفي، ومش في خط مستقيم.","r":[13,10,70,67]},{"n":"البداية عند 100%","j":"قبل أي تحلل: كل الأنوية موجودة والنشاط 100%.","r":[11,10,7,7]},{"n":"بعد عمر نصفي: 50%","j":"نص الأنوية بس اللي فاضل.","r":[28,44,7,7]},{"n":"بعد اتنين: 25%","j":"نص اللي فاضل، يعني ربع الأصل.","r":[46,60,7,7]},{"n":"بعد تلاتة: 12.5%","j":"تُمن الأصل، والقيمة بتقرب من الصفر من غير ما توصله.","r":[64,70,7,7]},{"n":"المحور الرأسي","j":"النشاط كنسبة من النشاط الابتدائي.","r":[1,16,7,55]},{"n":"المحور الأفقي","j":"عدد الأعمار النصفية اللي عدت.","r":[45,91,16,7]}]},"np1g_decay.webp":{"parts":[{"n":"تحلل ألفا","j":"أنواع التحلل بتتميز بالجسيم المنبعث: (1) تحلل ألفا.","r":[2,41,19,37]},{"n":"نيجاترون (β-)","j":"(2) تحلل بيتا: نيجاترون (β-)، بوزيترون (β+)، وأسر إلكتروني (EC).","r":[22,41,18,37]},{"n":"بوزيترون (β+)","j":"(2) تحلل بيتا: نيجاترون (β-)، بوزيترون (β+)، وأسر إلكتروني (EC).","r":[42,41,17,37]},{"n":"أسر إلكتروني (EC)","j":"(2) تحلل بيتا: نيجاترون (β-)، بوزيترون (β+)، وأسر إلكتروني (EC).","r":[61,41,17,37]},{"n":"تحلل جاما","j":"(3) تحلل جاما.","r":[80,41,18,37]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (5 figures, 24 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np2_6.webp":{"parts":[{"n":"النواة الأم","j":"نواة تقيلة كتلتها وعددها الذري كبيرين.","r":[2,3,37,80]},{"n":"جسيم ألفا","j":"بروتونين ونيوترونين، يعني نواة هيليوم؛ تقيل ومشحون، فمداه في الأنسجة قصير جدًا.","r":[45,35,10,17]},{"n":"النواة الابنة","j":"الكتلة بتنزل 4 والعدد الذري 2، زي ما اليورانيوم-238 بيتحول لتوريوم-234.","r":[69,5,30,78]}]},"np2_11.webp":{"parts":[{"n":"النواة الأم","j":"نواة فيها نيوترونات أكتر من اللي محتاجاه للاستقرار.","r":[2,2,35,79]},{"n":"جسيم بيتا","j":"نيوترون بيتحول لبروتون وبيطلع إلكترون مع نيوترينو مضاد؛ والطاقة بتتقسم بينهم.","r":[38,33,17,28]},{"n":"النواة الابنة","j":"عدد الكتلة A بيفضل زي ما هو والعدد الذري بيزيد 1 (Z+1)، فالعنصر بيتغير.","r":[66,2,33,79]}]},"np2_23.webp":{"parts":[{"n":"فوتون 511 keV (فوق)","j":"طاقة سكون الإلكترون 0.511 MeV، وكل فوتون بياخد نص طاقة الإفناء.","r":[15,4,30,37]},{"n":"فوتون 511 keV (تحت)","j":"الفوتون التاني نفس الطاقة وبيمشي في الاتجاه المعاكس؛ ورصد الاتنين مع بعض هو التزامن.","r":[52,54,36,45]},{"n":"البوزيترون","j":"إلكترون موجب، بتلفظه نواة فيها بروتونات زايدة.","r":[2,42,19,11]},{"n":"الإلكترون","j":"إلكترون عادي في النسيج؛ البوزيترون بيفقد طاقته وبيقابله.","r":[77,42,22,11]},{"n":"نقطة الإفناء","j":"كتلة الجسيمين بتتحول لطاقة على شكل فوتونين.","r":[43,42,10,15]},{"n":"زاوية 180 درجة","j":"الفوتونين بيطلعوا في اتجاهين متضادين تقريبًا، وده البصمة المميزة للـPET.","r":[45,33,13,14]}]},"np2_33.webp":{"parts":[{"n":"اليورانيوم-238","j":"بداية السلسلة، عمره النصفي 4.5 مليار سنة، وبيتحلل بألفا.","r":[1,5,21,30]},{"n":"التوريوم-234","j":"الابنة الأولى من ألفا: الكتلة نزلت 4 والعدد الذري نزل 2.","r":[27,5,20,30]},{"n":"البروتكتينيوم-234","j":"من تحلل بيتا: نفس الكتلة والعدد الذري بيزيد 1.","r":[53,5,20,30]},{"n":"اليورانيوم-234","j":"بعد بيتا تانية، والسلسلة بتكمل.","r":[79,5,20,30]},{"n":"التوريوم-230","j":"كل تحلل ألفا بينزل الكتلة 4 والعدد الذري 2.","r":[79,63,20,30]},{"n":"الراديوم-226","j":"عمره النصفي حوالي 1600 سنة، وبيتحلل بألفا للرادون.","r":[53,63,20,30]},{"n":"الرادون-222","j":"غاز نبيل، وخطر لأنه بيتنفس، وهو مصدر كبير للجرعة الطبيعية.","r":[27,63,20,30]},{"n":"الرصاص-206","j":"نهاية السلسلة: نظير مستقر، والتحلل بيقف هنا.","r":[1,63,21,30]}]},"np2_35.webp":{"parts":[{"n":"غلاف K","j":"النواة بتأسر إلكترون من غلاف K لما طاقة التحلل تبقى أقل من 1022 keV.","r":[1,6,33,85]},{"n":"إلكترون منبعث","j":"إلكترون أوجيه، وبياخد الطاقة الزايدة بدل أشعة إكس.","r":[24,8,7,12]},{"n":"غلاف L","j":"إلكترون من غلاف L بينزل يملأ الفراغ في K.","r":[35,30,21,58]},{"n":"أشعة إكس مميزة","j":"فرق الطاقة بين الأغلفة بيطلع أشعة إكس مميزة، وهي بصمة الأسر الإلكتروني.","r":[79,35,20,16]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (7 figures, 18 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np3_22.webp":{"parts":[{"n":"الجسم","j":"جرعة العضو الهدف بتيجي من نشاط متراكم في عضو تاني جوه نفس الجسم.","r":[23,2,53,95]},{"n":"العضو المصدر","j":"العضو اللي فيه النشاط المتراكم، زي الكبد لما يتشبع بتكنيشيوم-99m كبريت كولويد.","r":[37,30,17,11]},{"n":"مسار الإشعاع","j":"الإشعاع بيمشي من المصدر للهدف، والجرعة بتعتمد على المسافة والامتصاص.","r":[44,35,13,9]},{"n":"العضو الهدف","j":"بياخد الجرعة من المصدر: D = النشاط المتراكم × معامل S.","r":[53,38,9,9]}]},"np4_6.webp":{"parts":[{"n":"كل الذرات مشعة","j":"في البداية مفيش حاجة اتحللت، فالنشاط في أقصاه.","r":[1,29,18,47]},{"n":"بعضها اتحلل","j":"مع الوقت بعض الذرات بتتحلل للنظير المستقر، وهو اللي بالرمادي.","r":[23,29,17,47]},{"n":"أغلبها اتحلل","j":"العملية عشوائية وبتكمل، بس الأنوية الفاضلة بتقل باستمرار.","r":[44,29,17,47]},{"n":"منحنى النشاط","j":"النشاط بيقل أسيًا مع الوقت وبيقرب من الصفر من غير ما يوصله.","r":[66,11,25,73]},{"n":"المحور الرأسي","j":"النشاط: عدد التحللات في الثانية.","r":[58,25,8,55]},{"n":"المحور الأفقي","j":"الوقت.","r":[74,82,12,11]}]},"np3g_ladder.webp":{"parts":[{"n":"التعرض","j":"بيتقاس بالكولوم لكل كيلوجرام.","r":[14,4,74,16]},{"n":"الجرعة الممتصة","j":"جراي (Gy) وراد.","r":[14,26,74,16]},{"n":"الجرعة المكافئة","j":"سيفرت (Sv) وريم: الجرعة الممتصة × معامل ترجيح الإشعاع.","r":[14,50,74,18]},{"n":"الجرعة الفعالة","j":"سيفرت: مجموع (معامل ترجيح النسيج × الجرعة المكافئة).","r":[14,75,74,16]}]},"np3_7.webp":{"parts":[{"n":"1 Gy = 1 J/kg = 100 rad","j":"جول واحد لكل كيلوجرام يعني 10 أس 7 إرج لكل 10 أس 3 جرام، يعني 10 أس 4 إرج/جرام، يعني 100 راد.","r":[0,0,100,100]}]},"np3_20.webp":{"parts":[{"n":"متوسط الجرعة = النشاط × S","j":"متوسط الجرعة الممتصة D بيساوي النشاط المتراكم A مضروب في معامل S.","r":[0,0,100,100]}]},"np4_3.webp":{"parts":[{"n":"N/N0 = e أس (−λt)","j":"العدد الفاضل بعد زمن t بيقل أسيًا.","r":[0,0,100,100]}]},"np4_12.webp":{"parts":[{"n":"النشاط = λN","j":"A(t) بتساوي λN، يعني ln2 على العمر النصفي مضروب في N.","r":[0,0,100,100]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (8 figures, 38 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np5_8.webp":{"parts":[{"n":"درع الرصاص","j":"بيحجب إشعاع الموليبدنوم والتكنيشيوم عن اللي بيشتغل على المولد.","r":[5,23,43,55]},{"n":"المحلول المار","j":"المحلول بيعدي على العمود وبيشيل معاه التكنيشيوم الابنة.","r":[15,2,26,17]},{"n":"عمود الألومينا","j":"ألومينا حمضية (Al2O3) والموليبدنوم-99 متحد بيها كيميائيًا.","r":[25,34,14,36]},{"n":"الابنة المسحوبة","j":"تكنيشيوم-99m جاهز للحقن؛ والفرق الكيميائي هو اللي بيفصل الابنة عن الأم.","r":[14,83,26,16]}]},"np5_16.webp":{"parts":[{"n":"الموليبدنوم-99","j":"الأم: عمره النصفي 67 ساعة، وهو اللي بيحدد العمر المفيد للمولد كله.","r":[1,9,31,7]},{"n":"تحلل بيتا","j":"الموليبدنوم بيتحول لتكنيشيوم-99m في حالته المثارة.","r":[28,11,22,34]},{"n":"التكنيشيوم-99m","j":"الحالة شبه المستقرة: عمرها النصفي 6 ساعات، كفاية للتحضير وقصيرة على المريض.","r":[47,41,31,7]},{"n":"جاما 140 keV","j":"الطاقة اللي الكاميرا بتصور بيها، وبتطلع في حوالي 90% من تحللات التكنيشيوم.","r":[60,43,9,41]},{"n":"التكنيشيوم-99","j":"الحالة الأرضية، شبه مستقرة وعمرها طويل، فمش بتدي جاما مفيدة للتصوير.","r":[47,87,31,7]}]},"np6_2.webp":{"parts":[{"n":"قطب المغناطيس (فوق)","j":"مجال مغناطيسي قوي بيلف مسار الجسيم في دايرة.","r":[11,3,65,22]},{"n":"قطب المغناطيس (تحت)","j":"القطب التاني بيكمّل المجال بينهم.","r":[11,71,65,23]},{"n":"دي","j":"نص دايرة مجوف؛ والجهد المتردد بين الديين بيضيف طاقة كل لفة.","r":[14,29,30,38]},{"n":"الدي التانية","j":"الجسيم بيعدي الفراغ بين الديين وبيتسارع كل مرة.","r":[50,29,27,38]},{"n":"المسار الحلزوني","j":"نصف القطر بيكبر كل لفة لأن السرعة بتزيد والمجال ثابت.","r":[28,34,41,31]},{"n":"مصدر الأيونات","j":"البروتونات أو الديوتيرونات بتبدأ هنا في مركز السيكلوترون.","r":[41,43,8,7]}]},"np6_6.webp":{"parts":[{"n":"دي","j":"نص دايرة موصل مجوف؛ والجسيم بيتسارع في الفراغ بين الديين.","r":[15,15,30,58]},{"n":"الدي التانية","j":"الدي المقابلة؛ والجهد الترددي بيتقلب بينهم كل لفة.","r":[51,15,29,58]},{"n":"المسار الحلزوني","j":"الدايرة بتكبر كل لفة، والمجال المغناطيسي هو اللي بيلفها.","r":[21,20,55,35]},{"n":"مصدر الأيونات","j":"نقطة البداية في المركز اللي الجسيمات المشحونة بتطلع منها.","r":[45,44,6,6]},{"n":"المجال المغناطيسي","j":"رمز الضربة معناه إن المجال داخل في الصفحة، عمودي على مستوى الحركة.","r":[80,3,11,10]},{"n":"مذبذب التردد الراديوي","j":"بيغذي الديين بجهد متردد عالي التردد عشان الجسيمات تكسب طاقة كل لفة.","r":[35,87,26,11]}]},"np6_7.webp":{"parts":[{"n":"القطب الشمالي","j":"القطب المغناطيسي اللي فوق الديين.","r":[3,3,80,28]},{"n":"القطب الجنوبي","j":"القطب المقابل تحت الديين؛ والمجال بينهم هو اللي بيتحكم في المسار.","r":[3,67,80,29]},{"n":"الديان","j":"قرصين مجوفين بينهم فراغ التسريع.","r":[8,39,71,24]},{"n":"مصدر الأيونات","j":"بيغذي السيكلوترون بجسيمات مشحونة من المركز.","r":[41,47,6,5]}]},"np5_5.webp":{"parts":[{"n":"جرمانيوم-68 إلى جاليوم-68 إلى زنك-68","j":"Ge-68 عمره 275 يوم، بيدي Ga-68؛ والـGa-68 بيتحلل ببوزيترون وأسر إلكتروني وجاما، عمره النصفي 1.14 ساعة، لـZn-68.","r":[0,8,100,18]},{"n":"روبديوم-81 إلى كريبتون-81m إلى كريبتون-81","j":"Rb-81 عمره 4.7 ساعة، بيدي Kr-81m اللي بيتحلل بجاما، 13 ثانية، لـKr-81.","r":[0,28,100,15]},{"n":"سترونشيوم-82 إلى روبديوم-82 إلى كريبتون-82","j":"Sr-82 عمره 25 يوم، بيدي Rb-82 عمره النصفي 75 ثانية، لـKr-82.","r":[0,45,100,14]},{"n":"موليبدنوم-99 إلى تكنيشيوم-99m إلى تكنيشيوم-99","j":"Mo-99 عمره 67 ساعة، بيدي Tc-99m اللي بيتحلل بجاما، 6 ساعات، لـTc-99.","r":[0,61,100,15]},{"n":"قصدير-113 إلى إنديوم-113m إلى إنديوم-113","j":"Sn-113 عمره 118 يوم، بيدي In-113m عمره النصفي 1.7 ساعة، لـIn-113.","r":[0,78,100,18]}]},"np5_6.webp":{"parts":[{"n":"Mo-99 إلى Tc-99m: الأم 2.78 يوم، الابنة 6 ساعات","j":"جاما الابنة 140 keV (90%).","r":[0,29,100,12]},{"n":"Rb-81 إلى Kr-81m: 4.7 ساعة، 13 ثانية","j":"جاما الابنة 190 keV (65%).","r":[0,41,100,12]},{"n":"Sn-113 إلى In-113m: 115 يوم، 1.7 دقيقة","j":"جاما الابنة 393 keV (64%).","r":[0,53,100,12]},{"n":"Ge-68 إلى Ga-68: 280 يوم، 68 دقيقة","j":"جاما الابنة 511 keV (176%).","r":[0,65,100,12]},{"n":"Zn-62 إلى Cu-62: 9.3 ساعة، 9.8 دقيقة","j":"جاما الابنة 511 keV (196%).","r":[0,77,100,11]},{"n":"Sr-82 إلى Rb-82: 25 يوم، 1.3 دقيقة","j":"جاما الابنة 511 keV (192%).","r":[0,88,100,11]}]},"np6_9.webp":{"parts":[{"n":"Y-89 مع بروتون 40 MeV","j":"التفاعل بيدي Zr-89 مع نيوترون.","r":[0,5,100,30]},{"n":"القنوات التانية","j":"Zr-88 مع نيوترونين، Y-88 مع بروتون ونيوترون، Sr-88 مع بروتونين، Zr-87 مع تلات نيوترونات، Y-87 مع بروتون ونيوترونين.","r":[30,35,70,60]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (18 figures, 67 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np7_16.webp":{"parts":[{"n":"الكوليميتور","j":"لوح رصاص فيه ثقوب صغيرة بيمرر بس الأشعة اللي جاية عمودي على البلورة.","r":[14,37,50,13]},{"n":"بلورة يوديد الصوديوم","j":"بتحول جاما لضوء، وسُمكها متظبط على جاما 140 keV بتاعة التكنيشيوم.","r":[14,30,50,8]},{"n":"أنابيب مضاعفة الضوء","j":"بتحول الضوء لنبضة كهربية وبتكبّر الإشارة.","r":[15,16,48,13]},{"n":"الإلكترونيات","j":"دايرات تحديد الموضع X وY ومحلل ارتفاع النبضة، اللي بيرفض النبضات اللي برّه قمة الطاقة.","r":[13,6,51,10]},{"n":"الكمبيوتر","j":"بيبني الصورة من إشارات الموضع، وبيمعالجها ويعرضها.","r":[78,14,21,30]},{"n":"المريض","j":"المادة المشعة المحقونة بتطلع جاما من العضو المستهدف.","r":[3,70,93,23]},{"n":"أشعة جاما","j":"الأشعة اللي بتطلع عمودي بتمر من الكوليميتور، والمائلة بتتمتص في الرصاص.","r":[29,51,21,17]}]},"np7_38.webp":{"parts":[{"n":"رمز الإشعاع","j":"الورقة التلاتية، العلامة الدولية اللي بتحذر من مصدر إشعاع أو منطقة محكومة.","r":[11,8,78,70]},{"n":"نص التحذير","j":"اللافتة بتتحط على مدخل المنطقة عشان تحذر قبل الدخول، مش بعده.","r":[15,82,71,11]}]},"np8_6.webp":{"parts":[{"n":"البلورة ومضاعف الضوء","j":"جاما بتتحول لضوء في البلورة، والأنابيب بتحولها لنبضة كهربية.","r":[2,2,75,13]},{"n":"إشارات الموضع","j":"+X و−X و+Y و−Y بتحدد مكان الوميض جوه البلورة.","r":[2,23,74,13]},{"n":"دايرة الجمع","j":"بتجمع الإشارات الأربعة وتطلع نبضة Z، وهي اللي شايلة سطوع الوميض.","r":[3,45,73,13]},{"n":"محلل ارتفاع النبضة","j":"بيمرر بس النبضات اللي جوه قمة الطاقة، فيشيل التشتت والضوضاء.","r":[10,67,59,12]},{"n":"نبضة Z (الفتح)","j":"بتفتح الشاشة لحظة الوميض عشان النقطة تترسم.","r":[77,56,20,20]},{"n":"الشاشة","j":"موضع النقطة هو موضع الوميض، وسطوع النقطة هو ارتفاع النبضة.","r":[10,87,59,12]}]},"np8_19.webp":{"parts":[{"n":"بلورة يوديد الصوديوم","j":"الصورة بتتكوّن عليها، وبتطلع مقلوبة.","r":[2,12,57,10]},{"n":"صورة مقلوبة","j":"الأشعة بتمر من ثقب صغير وبتتقاطع بعده، فالصورة بتطلع مقلوبة.","r":[27,4,8,17]},{"n":"فتحة الثقب","j":"بتشتغل زي العدسة: كل نقطة في الجسم بتبعت شعاع ضيق من الثقب.","r":[28,49,6,7]},{"n":"كوليميتور الرصاص","j":"مخروط رصاص بيحجب كل الأشعة إلا اللي من الثقب.","r":[12,52,37,21]},{"n":"مصدر نقطي","j":"التكبير بيعتمد على نسبة مسافة المصدر للثقب لمسافة الثقب للبلورة.","r":[26,91,9,8]}]},"np7g_imaging.webp":{"parts":[{"n":"رأس الكاميرا","j":"الرأس فيه بلورة NaI(Tl) وأنابيب مضاعفة ضوء، وبيتحرك فوق المريض.","r":[15,5,38,15]},{"n":"المريض","j":"المريض بينام ثابت، والمادة المحقونة هي اللي بتطلع جاما.","r":[8,19,30,18]},{"n":"الشاشة","j":"الصورة وظيفية: توزيع المادة المشعة في العضو، وهنا دراسة رئة.","r":[72,11,27,27]},{"n":"الترابيزة","j":"الترابيزة شايلة المريض تحت الرأس.","r":[18,34,62,20]}]},"np7g_hybrid.webp":{"parts":[{"n":"ماسح هجين","j":"SPECT/CT: كاميرا جاما وأشعة مقطعية في جهاز واحد، فبتشوف الوظيفة والتشريح مع بعض.","r":[16,7,62,62]},{"n":"كاميرا جاما","j":"كاميرا جاما بتصور توزيع المادة المشعة، وهي الجزء الملون.","r":[26,17,26,27]},{"n":"الأشعة المقطعية","j":"الـCT بيدي الخريطة التشريحية اللي الصورة الوظيفية بتتحط عليها.","r":[30,12,34,11]},{"n":"المريض","j":"المريض على الترابيزة، والترابيزة بتدخله في الماسح.","r":[15,25,35,13]}]},"np7g_dualhead.webp":{"parts":[{"n":"الرأس العلوي","j":"الرأسين متقابلين بزاوية 180 درجة، فبيجمعوا مسقطين في نفس الوقت.","r":[28,8,42,13]},{"n":"الرأس السفلي","j":"الرأس السفلي بياخد المسقط المقابل، والمسح بيبقى أسرع من رأس واحد.","r":[28,48,42,13]},{"n":"الدوران","j":"الكاميرا بتلف حوالين المريض وبتجمع مسقط من كل زاوية.","r":[70,33,27,17]},{"n":"المريض","j":"المريض بينام بين الرأسين، والمسافة بينهم بتتظبط.","r":[18,28,42,13]}]},"np7g_positioning.webp":{"parts":[{"n":"الفني","j":"الفني بيظبط رأس الكاميرا فوق العضو اللي هيتصور.","r":[9,7,26,42]},{"n":"رأس الكاميرا","j":"الرأس بيتحرك ويتمايل لحد ما يبقى فوق العضو اللي بيتصور.","r":[30,3,42,16]},{"n":"المريض","j":"المريض بينام ثابت، لأن الحركة بتخرب الصورة.","r":[38,29,42,15]}]},"np7g_marking.webp":{"parts":[{"n":"علامة على الجلد","j":"علامة على الجلد بتوضح مكان حاجة، زي كتلة محسوسة أو نقطة مؤلمة.","r":[44,27,18,9]},{"n":"علامة رصاص","j":"علامة رصاص صغيرة بتعمل ظل واضح على الصورة، فبتربط علامة الجلد بالصورة.","r":[19,29,17,9]},{"n":"رأس الكاميرا","j":"رأس الكاميرا قاعد فوق المنطقة اللي بتتصور.","r":[24,3,42,11]},{"n":"الذراع","j":"الطرف اللي بيتصور، والعلامتين محطوطين على سطحه.","r":[14,39,72,30]}]},"np7g_injection.webp":{"parts":[{"n":"الحقن","j":"المادة المشعة بتتحقن في وريد.","r":[54,11,21,31]},{"n":"الوريد","j":"الطريق وريدي، وبعدها انتظار من دقايق لساعات على حسب الفحص لحد ما تتجمع في العضو.","r":[28,44,47,11]},{"n":"الفيال","j":"الفيال فيه المستحضر المشع، ولازم يكون معقم.","r":[77,63,22,32]}]},"np8_3.webp":{"parts":[{"n":"المخ","j":"المخ: تكنيشيوم-99m سيريتك، وهو المثال في الجدول للعضو ده.","r":[3,10,94,11]},{"n":"الغدة الدرقية","j":"الغدة الدرقية: بيرتكنيتات، وهي المادة اللي بتتقاس في فحص امتصاص الغدة.","r":[3,21,94,11]},{"n":"الرئة (تهوية)","j":"الرئة: غاز زينون-133، وبيقيس التهوية.","r":[3,32,94,11]},{"n":"الرئة (تروية)","j":"الرئة: تكنيشيوم-99m MAA، وبيقيس التروية، يعني الدم اللي بيوصل الرئة.","r":[3,43,94,11]},{"n":"الكبد","j":"الكبد: تكنيشيوم-99m قصدير كولويد، وبيتجمع في الكبد بعد الحقن الوريدي.","r":[3,54,94,11]},{"n":"الطحال","j":"الطحال: كرات دم حمراء متضررة بتكنيشيوم-99m، وبتتجمع في الطحال.","r":[3,65,94,11]},{"n":"البنكرياس","j":"البنكرياس: سيلينيوم-75 سيلينوميثيونين، وهو المثال للعضو ده.","r":[3,76,94,11]},{"n":"الكلى","j":"الكلى: تكنيشيوم-99m DMSA، وهو المثال للعضو ده.","r":[3,87,94,11]}]},"np8g_panels.webp":{"parts":[{"n":"رأس واحد","j":"كاميرا برأس واحد بتلف حوالين المريض وبتجمع مسقط.","r":[4,6,42,34]},{"n":"بلورة NaI","j":"بلورة يوديد صوديوم منشطة بالثاليوم، عرضها 25–40 سم وسُمكها حوالي 1 سم.","r":[54,6,42,34]},{"n":"الأوسيلوسكوب","j":"الشاشة بتعرض وميض عند النقطة اللي حصل فيها التفاعل في البلورة.","r":[4,52,42,36]},{"n":"رأسين","j":"نسخة الرأسين بتاخد مسقطين في نفس الوقت، فالمسح بيبقى أسرع.","r":[54,52,42,36]}]},"np8_14.webp":{"parts":[{"n":"كاميرا جاما برأس واحد","j":"رأس واحد، زي ما الشكل مسميه.","r":[0,1,25,48]},{"n":"كاميرا جاما تانية برأس واحد","j":"كاميرا تانية برأس واحد، مكتوبة على الشكل.","r":[25,1,25,48]},{"n":"بلورة NaI لكاميرا جاما","j":"بلورة NaI لوحدها.","r":[50,1,25,48]},{"n":"أوسيلوسكوب أشعة الكاثود (CRO)","j":"الـCRO بتاع كاميرا جاما.","r":[75,1,25,48]},{"n":"نظام معالجة الصورة","j":"نظام معالجة الصورة في كاميرا جاما.","r":[0,52,25,46]},{"n":"كاميرا جاما برأسين","j":"رأسين، مكتوبين على الشكل.","r":[25,52,25,46]},{"n":"منظر تاني للكاميرا برأسين","j":"منظر تاني للكاميرا برأسين.","r":[50,52,25,46]},{"n":"كونسول التجميع والمعالجة","j":"كونسول كاميرا جاما برأسين.","r":[75,52,25,46]}]},"np7_17.webp":{"parts":[{"n":"من السكشن: تصوير النويدات المشعة وSPECT/PET والهجين","j":"الصورة بتتكوّن من التحلل الإشعاعي في عضو، وده عادةً بيمثل دالة في الزمن، فبتدي معلومة وظيفية.","r":[0,0,100,100]}]},"np7_20.webp":{"parts":[{"n":"من السكشن: تصوير النويدات المشعة وSPECT/PET والهجين","j":"الصورة بتتكوّن من التحلل الإشعاعي في عضو، وده عادةً بيمثل دالة في الزمن، فبتدي معلومة وظيفية.","r":[0,0,100,100]}]},"np7_21.webp":{"parts":[{"n":"من السكشن: تصوير النويدات المشعة وSPECT/PET والهجين","j":"الصورة بتتكوّن من التحلل الإشعاعي في عضو، وده عادةً بيمثل دالة في الزمن، فبتدي معلومة وظيفية.","r":[0,0,100,100]}]},"np7_25.webp":{"parts":[{"n":"من السكشن: تحضير المريض والسلامة والفوائد والمخاطر","j":"التحضير بسيط؛ وأغلب الفحوصات مش محتاجة تحضير خالص.","r":[0,0,100,100]}]},"np7_30.webp":{"parts":[{"n":"من السكشن: تحضير المريض والسلامة والفوائد والمخاطر","j":"التحضير بسيط؛ وأغلب الفحوصات مش محتاجة تحضير خالص.","r":[0,0,100,100]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (10 figures, 27 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np9_8.webp":{"parts":[{"n":"أنبوب مضاعفة الضوء","j":"بياخد وميض البلورة ويحوله لنبضة كهربية.","r":[31,2,30,33]},{"n":"بلورة وميضية","j":"بتمتص جاما وتدي وميض ضوء بعدد فوتونات بيتناسب مع الطاقة.","r":[26,32,40,16]},{"n":"ومضات الضوء","j":"الوميض هو اللي بينقل الطاقة من البلورة للأنابيب.","r":[31,38,27,9]},{"n":"أشعة جاما","j":"جاما اللي بتطلع من العضو هي اللي بتوصل للبلورة.","r":[35,49,20,21]},{"n":"المادة المشعة","j":"الحقن: المادة بتلف في الدم وبتتركز في العضو، والعضو بعدها بيطلع جاما.","r":[18,71,17,9]},{"n":"الحيوان","j":"العضو اللي فيه المادة هو اللي بيشع؛ والباقي خلفية.","r":[26,73,47,26]}]},"np9_15.webp":{"parts":[{"n":"المحور الطولي الرأسي","j":"قطعة على المحور الطولي الرأسي للقلب، واللون بيوضح تركيز المادة.","r":[55,4,42,20]},{"n":"المحور الطولي الأفقي","j":"قطعة على المحور الطولي الأفقي لنفس المسح.","r":[55,36,42,20]},{"n":"المحور القصير","j":"قطعة على المحور القصير، وهي اللي بتتقارن بيها الجدار في مسح تروية عضلة القلب.","r":[55,68,42,20]},{"n":"منطقة باردة","j":"المحاضرة بتقول إن المناطق اللي مش بتتروى بتبان أبرد في مسح تروية عضلة القلب.","r":[14,12,20,22]}]},"np9_17.webp":{"parts":[{"n":"تلات قطع","j":"تلات قطع من المخ من نفس المسح، كل واحدة على مستوى مختلف.","r":[3,6,94,88]},{"n":"منطقة ساخنة","j":"منطقة ساخنة في الناحية الخلفية، زي ما المحاضرة بتوضح على قطعة المخ.","r":[66,14,30,46]}]},"np9_18.webp":{"parts":[{"n":"المنظر الأمامي","j":"مسح عظمي للجسم كله من قدام؛ والمناطق الغامقة تراكم أعلى للمادة.","r":[8,4,42,92]},{"n":"المنظر الخلفي","j":"نفس المسح من ورا، و بيكمل المنظر الأمامي.","r":[50,4,44,92]},{"n":"مناطق الالتقاط","j":"المحاضرة بتقول إن المسح العظمي بيقيّم نمو العظم، وأورام العظم بتبان كمناطق غامقة.","r":[26,20,30,22]}]},"np9g_gantry.webp":{"parts":[{"n":"الجانتری","j":"الجانتری شايل الرؤوس وبيلفها حوالين المريض.","r":[28,9,47,72]},{"n":"الرأس العلوي","j":"كل رأس فيه بلورة وأنابيب مضاعفة ضوء وكوليميتور، وبياخد مسقط واحد من زاوية واحدة.","r":[37,24,36,12]},{"n":"الرأس السفلي","j":"الرأس التاني بياخد الزاوية المقابلة.","r":[37,44,36,12]},{"n":"الترابيزة","j":"الترابيزة بتدخل المريض في فتحة الجانتری.","r":[55,34,40,13]}]},"np9g_console.webp":{"parts":[{"n":"الكاميرا","j":"الكاميرا والجانتری والرؤوس، بتجمع المساقط من كل زاوية.","r":[8,8,37,62]},{"n":"الكونسول","j":"الكونسول بياخد المساقط ويعيد بناء القطع ويعرضها.","r":[54,14,44,52]},{"n":"الشاشة","j":"الشاشة بتعرض القطعة بعد إعادة البناء.","r":[59,19,21,19]}]},"np9g_brainscan.webp":{"parts":[{"n":"القطعة","j":"قطعة مخ بعد إعادة البناء؛ والمناطق الساخنة هي اللي تركيز المادة فيها أعلى.","r":[10,9,68,82]},{"n":"مقياس الألوان","j":"المقياس بيربط اللون بالتركيز عشان الصورة تتقرأ.","r":[82,14,13,62]}]},"np9_3.webp":{"parts":[{"n":"من السكشن: معاملات التجميع والكاميرات متعددة الرؤوس","j":"الكاميرا بتلف حوالين المريض.","r":[0,0,100,100]}]},"np9_12.webp":{"parts":[{"n":"من السكشن: معاملات التجميع والكاميرات متعددة الرؤوس","j":"الكاميرا بتلف حوالين المريض.","r":[0,0,100,100]}]},"np9_16.webp":{"parts":[{"n":"من السكشن: تطبيقات SPECT","j":"مسح SPECT للمخ في المستوى المستعرض بيوضح مناطق ساخنة (السلايد: الناحية الخلفية اليمين).","r":[0,0,100,100]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (11 figures, 39 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"np10_4.webp":{"parts":[{"n":"عناصر البلورة","j":"البلورة مقطوعة مربعات صغيرة، وكل مربع بيحدد مكان الفوتون بدقة أعلى.","r":[20,4,37,82]},{"n":"أنابيب مضاعفة الضوء","j":"كام أنبوب بيشوف البلورة كلها، والموضع بيتحسب من إزاي الضوء اتقسم بينهم.","r":[58,8,36,81]},{"n":"أشعة جاما","j":"الفوتون بيدخل البلورة ويعمل وميض في المربع اللي بيقابله.","r":[2,21,16,36]}]},"np10_7.webp":{"parts":[{"n":"حلقة الكواشف","j":"حلقة كواشف حوالين المريض بتمسك الفوتونين المتضادين في نفس اللحظة.","r":[22,13,21,80]},{"n":"المريض","j":"المادة الباعثة للبوزيترون في الجسم، والإفناء بيحصل جوه النسيج.","r":[2,48,21,38]},{"n":"معالجة التزامن","j":"الدايرة بتقبل بس النبضتين اللي بيوصلوا مع بعض، وده اللي بيحدد خط الإفناء.","r":[48,41,14,26]},{"n":"السينوجرام","j":"المساقط من كل زاوية متجمعة قبل إعادة البناء.","r":[65,43,11,23]},{"n":"إعادة بناء الصورة","j":"الكمبيوتر بيعيد بناء الصورة المقطعية من السينوجرام.","r":[80,27,18,54]}]},"np10_10.webp":{"parts":[{"n":"a","j":"البوزيترون بيطلع من نواة غنية بالبروتونات وبيمشي مسافة قصيرة في النسيج قبل الإفناء.","r":[2,2,30,32]},{"n":"b","j":"الإفناء بيدي فوتونين 511 keV في اتجاهين متضادين، والكشف التزامني بيسجلهم.","r":[33,2,33,32]},{"n":"c","j":"FDG: جلوكوز متعَلّم بفلور-18.","r":[69,2,29,32]},{"n":"d","j":"حلقة الكواشف حوالين المريض.","r":[2,39,30,32]},{"n":"e","j":"السينوجرام: البيانات الخام مرسومة على محورين.","r":[33,39,33,32]},{"n":"f","j":"الصورة النهائية بعد إعادة البناء.","r":[69,39,29,32]}]},"np10g_room.webp":{"parts":[{"n":"الماسح","j":"ماسح PET: حلقة كواشف حوالين المريض، وجنبها تدريع.","r":[8,13,47,57]},{"n":"ترابيزة المريض","j":"الترابيزة بتدخل المريض في الحلقة.","r":[33,54,42,22]},{"n":"الكونسول","j":"الكونسول بيبني الصورة التلاتية الأبعاد من فوتونات التزامن.","r":[63,19,32,32]}]},"np10_2.webp":{"parts":[{"n":"من السكشن: إيه هو الـPET؟","j":"التصوير المقطعي بانبعاث البوزيترون (PET) تقنية في الطب النووي بتطلع صورة تلاتية الأبعاد للعمليات الوظيفية.","r":[0,0,100,100]}]},"np12_3.webp":{"parts":[{"n":"ألفا","j":"تقيل ومشحون، فبيتوقف عند ورق أو جلد؛ ومداه أقصر واحد فيهم كلهم.","r":[3,10,12,22]},{"n":"بيتا","j":"مداه في النسيج بالمليمترات، فبيتوقف عند بلاستيك أو أكريليك.","r":[5,37,9,16]},{"n":"جاما وأشعة إكس","j":"فوتونات من غير شحنة، فمحتاجة رصاص أو خرسانة عشان تضعف.","r":[2,60,20,13]},{"n":"نيوترونات","j":"متعادلة، فمحتاجة مادة غنية بالهيدروجين زي الخرسانة عشان تبطّأها.","r":[5,82,9,15]},{"n":"ورق","j":"بيمتص ألفا بس.","r":[34,2,12,95]},{"n":"بلاستيك","j":"بيمتص بيتا، واللي فاضل بيكمل للطبقة اللي بعده.","r":[48,2,11,95]},{"n":"رصاص","j":"بيمتص جاما وأشعة إكس، بينما ألفا وبيتا بيكونوا وقفوا قبله.","r":[64,2,9,95]},{"n":"خرسانة","j":"بتمتص النيوترونات، ومحتاجة سُمك كويس للجاما.","r":[77,2,22,95]}]},"np12_18.webp":{"parts":[{"n":"تعرض خارجي","j":"المصدر برّه الجسم، والجسم بياخد جرعة بس طول ما المصدر قادر يوصله.","r":[1,9,49,15]},{"n":"تعرض داخلي","j":"المصدر بيدخل بالتنفس أو الأكل أو الشرب أو جرح، وبيستمر لحد ما يتحلل أو يتطرد.","r":[50,9,49,15]},{"n":"الشخص","j":"نفس الشخص في الحالتين؛ والفرق فين مكان المصدر.","r":[33,27,34,45]},{"n":"مصدر خارجي","j":"مصدر برّه الجسم بيبعت إشعاع ناحية الشخص.","r":[24,40,16,14]}]},"np12g_bench.webp":{"parts":[{"n":"وعاء الرصاص","j":"وعاء الرصاص شايل المصدر وبيحجب إشعاعه.","r":[22,12,20,25]},{"n":"الفيالات","j":"الفيالات في حامل، وبرّه وعاء الرصاص بس وقت الاستخدام.","r":[50,21,20,17]},{"n":"ترابيزة العمل","j":"الترابيزة مخصصة للمواد المشعة ومعلَّمة بلافتة RADIOACTIVE.","r":[3,45,94,22]},{"n":"لافتة النشاط","j":"اللافتة على الترابيزة بتقول إن فيه مادة مشعة في المكان.","r":[38,60,24,8]}]},"np12g_pig.webp":{"parts":[{"n":"وعاء الرصاص","j":"وعاء الرصاص بيحجب الإشعاع وقت نقل المادة.","r":[34,22,26,35]},{"n":"فيال","j":"الفيال الصغير اللي الجرعة بتتنقل فيه.","r":[48,12,13,18]},{"n":"أدوات المناولة","j":"المناولة بتتم بالأدوات مش بالإيد المجردة، وده جزء من قاعدة الوقت والمسافة والتدريع.","r":[10,2,40,22]}]},"np12_25.webp":{"parts":[{"n":"من السكشن: تصميم المنشأة والتخزين والنفايات والمراقبة","j":"مخزن المصادر: منطقة محكومة، محمية من الظروف البيئية، للمواد المشعة بس، بتدريع كافي، ومقاومة للحريق، ومؤمّنة.","r":[0,0,100,100]}]},"np12_27.webp":{"parts":[{"n":"من السكشن: تصميم المنشأة والتخزين والنفايات والمراقبة","j":"مخزن المصادر: منطقة محكومة، محمية من الظروف البيئية، للمواد المشعة بس، بتدريع كافي، ومقاومة للحريق، ومؤمّنة.","r":[0,0,100,100]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (3 figures, 14 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"mri1g_water.webp":{"parts":[{"n":"جزيء الماء","j":"الماء ذرتين هيدروجين وذرة أكسجين واحدة.","r":[6,26,58,56]},{"n":"ذرة هيدروجين","j":"الهيدروجين هو الجزء المهم في الـMRI.","r":[8,33,12,16]},{"n":"ذرة هيدروجين","j":"الهيدروجين هو الجزء المهم في الـMRI.","r":[47,32,12,16]},{"n":"ذرة أكسجين","j":"الماء ذرتين هيدروجين وذرة أكسجين واحدة.","r":[22,47,23,30]},{"n":"بروتون الهيدروجين","j":"نواة الهيدروجين بروتون واحد بشحنة موجبة واحدة، بيلف حوالين محوره، والشحنة اللي بتلف بتشتغل كمغناطيس صغير.","r":[73,13,10,13]}]},"mri1g_align.webp":{"parts":[{"n":"مجال B0","j":"المجال المغناطيسي الأساسي للجهاز، ومحاور البروتونات بتصطف معاه.","r":[5,16,90,9]},{"n":"اصطفاف موازي","j":"بعض البروتونات بتصطف لفوق، موازية للمجال، ولسه بتلف حوالين محورها.","r":[5,31,88,7]},{"n":"اصطفاف مضاد للتوازي","j":"عدد أقل شوية بيصطف لتحت، مضاد للتوازي، ولسه بيلف حوالين محوره.","r":[30,63,38,8]},{"n":"بروتونات أكتر موازية","j":"الشكل بيعلّم الحالة الموازية كطاقة أقل، وهي الحالة اللي فيها بروتونات أكتر.","r":[38,39,32,15]},{"n":"بروتونات أقل مضادة","j":"الشكل بيعلّم الحالة المضادة كطاقة أعلى، وفيها بروتونات أقل.","r":[33,71,36,15]}]},"mri1g_precess.webp":{"parts":[{"n":"مجال B0","j":"المجال المغناطيسي الأساسي للجهاز، السهم اللي على الشمال.","r":[10,12,10,60]},{"n":"محور البروتون","j":"الخط المتقطع هو محور البروتون نفسه، اللي بيلف حواليه.","r":[48,8,3,84]},{"n":"البروتون","j":"نواة الهيدروجين: بروتون واحد بشحنة موجبة واحدة، بيلف حوالين محوره.","r":[45,49,11,12]},{"n":"البدار","j":"محور البروتون بيلف حوالين B0، ومعدل لف البروتونات هو تردد البدار، وبيعتمد على شدة المجال.","r":[31,17,38,14]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (4 figures, 14 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"ct1n_01.webp":{"parts":[{"n":"الجانتری الدوار","j":"إطار دائري شايل الأنبوبة والكواشف، والفتحة في النص.","r":[22,10,42,62]},{"n":"الترابيزة","j":"ترابيزة المريض بتتحرك بدقة على المحور الطويل.","r":[38,55,46,30]},{"n":"حقن الصبغة","j":"حقنة الصبغة الوريدية المستخدمة في فحوصات الصبغة.","r":[1,30,12,34]},{"n":"حامل المحلول","j":"حامل المحلول جنب الترابيزة.","r":[76,20,12,30]}]},"ct1n_02.webp":{"parts":[{"n":"أنبوبة أشعة إكس","j":"المصدر برّه المريض، والشعاع بيعدي الجسم كله في خط واحد.","r":[33,2,13,10]},{"n":"الجسم","j":"الشعاع بيمر منه: هنا مربع ودايرة ومثلث على أعماق مختلفة.","r":[23,42,50,26]},{"n":"الآفة","j":"دايرة في وسط الجسم، وعمقها مش بيتعرف من الصورة لوحدها.","r":[45,52,8,10]},{"n":"الفيلم (أشعة عادية)","j":"التلات ظلال بيقعوا فوق بعض في صورة واحدة، ومن غير ما تعرف مين قدام مين: وده التراكب اللي الـCT بيشيله.","r":[14,78,66,18]}]},"ct1n_03.webp":{"parts":[{"n":"زوايا كتير","j":"نفس القطعة بتتصور من مئات الاتجاهات، مش من اتجاه واحد.","r":[3,12,40,72]},{"n":"القطعة","j":"قطعة رقيقة من الجسم بتتصور، واللي فوقها وتحتها بيتشال من الصورة.","r":[38,36,14,25]},{"n":"الكاشف","j":"بيقرا شدة الشعاع النافذ عند كل زاوية، وكل قراءة مسقط واحد.","r":[86,20,5,55]}]},"ct1n_04.webp":{"parts":[{"n":"أنبوبة أشعة إكس","j":"بتلف 360 درجة حوالين القطعة الرقيقة.","r":[3,38,21,18]},{"n":"المريض","j":"التوهين بيحصل جوه الجسم: كل نسيج بياخد نصيبه من الشعاع على حسب العدد الذري والكثافة.","r":[46,18,18,62]},{"n":"صف الكواشف","j":"بيقس الشعاع بعد المريض؛ ومسقط واحد مش كفاية، وعشان كده بيتم تسجيل زوايا كتير.","r":[92,8,4,72]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (4 figures, 21 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"ct1n_05.webp":{"parts":[{"n":"الأنبوبة (موضع 1)","j":"بتبدأ من ناحية، والفيلم بيتحرك في الاتجاه المعاكس في نفس اللحظة.","r":[20,12,10,12]},{"n":"الأنبوبة (موضع 2)","j":"الحركة بتكمل حوالين نقطة ارتكاز، فالأنبوبة والفيلم بيمشوا في اتجاهين متعاكسين.","r":[45,12,10,12]},{"n":"المريض","j":"الطبقة اللي عند نقطة الارتكاز بتفضل حادة والباقي بيتشوش.","r":[8,44,68,10]},{"n":"الفيلم (موضع 1)","j":"بيتحرك عكس الأنبوبة، والحركة دي هي اللي بتشوش الطبقات التانية.","r":[20,74,14,5]},{"n":"الفيلم (موضع 2)","j":"الفيلم وصل الناحية التانية، والمستوى البؤري بس هو اللي بيتسجل حاد.","r":[40,74,14,5]},{"n":"طبقات فوق المستوى البؤري","j":"أي حاجة فوق المستوى البؤري بتطلع مشوشة.","r":[69,13,29,15]},{"n":"المستوى البؤري","j":"الطبقة اللي عند نقطة الارتكاز بس هي الحادة.","r":[69,31,29,15]},{"n":"طبقات تحت المستوى البؤري","j":"واللي تحت كمان بيتشوش. والعيب إن التشويش بيفضل متراكب وبيقلل التباين.","r":[69,50,29,15]}]},"ct1n_06.webp":{"parts":[{"n":"1967","j":"هاونسفيلد في معامل EMI بدأ يعيد بناء داخل صندوق مقفول من قراءات أشعة إكس، وهو بيشتغل على التعرف على الأنماط.","r":[1,30,24,35]},{"n":"1971 – EMI Mark I","j":"أول ماسح للرأس، وكان محتاج كيس ماء مطاطي حوالين الرأس فكان محدود في المخ.","r":[25,30,25,35]},{"n":"أول مريض","j":"أول فحص إكليني في مستشفى أتكينسون مورلي بلندن مع د. جيمس أمبروز: ستة باشتباه آفة في الفص الأمامي، والصورة وضحت ورم كيسي.","r":[50,30,24,35]},{"n":"1979 – نوبل","j":"جايزة نوبل في الطب بالمشاركة بين هاونسفيلد وكورماك، وولا واحد فيهم كان معاه شهادة طب أو دكتوراه.","r":[75,30,24,35]}]},"ct1n_07.webp":{"parts":[{"n":"1 – خطي","j":"الأنبوبة بتتحرك في خط مستقيم رايح جاي: أبسط حركة.","r":[29,10,40,19]},{"n":"2 – بيضاوي","j":"مسار على شكل بيضاوي حوالين المريض.","r":[12,32,37,28]},{"n":"3 – دائري","j":"دايرة كاملة، وده اللي بيحصل لما الأنبوبة والكاشف يلفوا 360 درجة مع بعض.","r":[51,32,38,28]},{"n":"4 – حلزوني","j":"دوران مستمر مع حركة الترابيزة، فالمسار بيبقى لولبي: ده أساس المسح الحجمي.","r":[12,62,37,28]},{"n":"5 – هيبوسيكلويدي","j":"حركة بتجمع مسارين في نفس الوقت، ومكتوبة كنوع خامس لحركة الأنبوبة.","r":[51,62,38,28]}]},"ct2n_01.webp":{"parts":[{"n":"البكسل","j":"مربع في المصفوفة شايل قيمة سطوع واحدة، وهنا مرسوم منهم اتنين بس.","r":[4,35,42,34]},{"n":"بكسل واحد","j":"البكسل من غير سُمك: هو مساحة على الصورة بس.","r":[20,47,5,5]},{"n":"الفوكسل","j":"مساحة البكسل مضروبة في سُمك القطعة: مكعب نسيج تلاتي الأبعاد، وهو اللي البكسل بيقيسه فعليًا.","r":[51,31,42,38]},{"n":"محور العمق","j":"البُعد التالت اللي بييجي من سُمك القطعة، وهو الفرق الوحيد بين البكسل والفوكسل.","r":[92,37,4,26]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (5 figures, 25 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"ct2n_02.webp":{"parts":[{"n":"القطعة","j":"قطعة رقيقة من المخ، واللي فوقها وتحتها متشال من الصورة.","r":[25,2,73,56]},{"n":"عمود الفوكسلات","j":"نفس الموضع في قطع متتالية بيكوّن عمود فوكسلات طوله سُمك القطعة.","r":[41,3,7,56]},{"n":"الفوكسل","j":"مساحة البكسل × سُمك القطعة: الوحدة اللي كل قيمة HU بتتحسب لها.","r":[15,60,32,28]},{"n":"سُمك القطعة","j":"البُعد التالت للفوكسل، وبيتحدد على محور z بالكوليميتور.","r":[11,63,19,19]},{"n":"البكسل","j":"وش الفوكسل اللي بيظهر على الشاشة: مربع بقيمة سطوع واحدة.","r":[15,82,14,6]}]},"ct2n_03.webp":{"parts":[{"n":"مصفوفة A: 4×4","j":"16 بكسل بس على نفس مجال الرؤية، فالبكسل كبير والتفاصيل ضعيفة.","r":[9,32,32,58]},{"n":"مجموع A","j":"4×4 بيدي 16 بكسل، ومع مجال رؤية 4 مم البكسل = 4 على 4، يعني 1 مم.","r":[9,14,32,15]},{"n":"مصفوفة B: 8×8","j":"64 بكسل على نفس مجال الرؤية، فالبكسل أصغر: دقة مكانية أحسن، بس ضوضاء أكتر وحساب أطول.","r":[59,32,32,58]},{"n":"مجموع B","j":"8×8 بيدي 64 بكسل، ومع مجال رؤية 4 مم البكسل = 4 على 8، يعني 0.5 مم.","r":[59,14,33,15]}]},"ct2n_04.webp":{"parts":[{"n":"مقياس HU","j":"من +1000 أبيض لـ−1000 أسود؛ والعين بتفرق 30–40 درجة رمادي بس من 4096 قيمة.","r":[16,4,8,88]},{"n":"WL = +300","j":"رفع المستوى بيغمّق الأنسجة منخفضة القيمة زي الدهن والهوا، وبيوضح النسيج الكثيف بدالها.","r":[49,2,23,28]},{"n":"WL = 0","j":"المستوى عند الماء: نص الطريق بين الأسود والأبيض، والنسيج الرخو منتشر على الرمادي.","r":[49,33,23,29]},{"n":"WL = −300","j":"تنزيل المستوى بيخلي الصورة أفتح والنسيج الرخو أوضح؛ والعرض هو اللي بيحدد التباين.","r":[49,65,23,28]}]},"ct2n_05.webp":{"parts":[{"n":"إعادة بناء تلاتية الأبعاد","j":"إعادة بناء تلاتية الأبعاد من بيانات القطع، وهنا للعظم والأوعية.","r":[2,2,32,46]},{"n":"قطعة إكليلية","j":"قطعة إكليلية بـMPR من نفس البيانات، يعني إعادة ترتيب القطع في أي اتجاه.","r":[2,50,32,46]},{"n":"العمود الفقري","j":"قطع للعمود الفقري على نافذة تانية.","r":[34,2,32,46]},{"n":"أشعة عادية","j":"أشعة عادية للمقارنة، وهي مش مقطعية.","r":[66,2,32,46]},{"n":"قطع محورية","j":"قطع محورية للبطن والحوض على نافذة الأنسجة الرخوة.","r":[34,50,32,46]}]},"ct2n_06.webp":{"parts":[{"n":"1 – تجميع البيانات","j":"شعاع مكولم بيمر على القطعة، والكواشف بتقيس النافذ، وDAS بيحوّل الإشارة لرقمية.","r":[2,16,21,65]},{"n":"2 – بناء الفضاء التلاتي","j":"المساقط من كل زاوية بتبقى مصفوفة فوكسلات، وإعادة البناء FBP أو التكرارية بتدي كل بكسل قيمة توهين.","r":[25,16,21,65]},{"n":"3 – تجهيز العرض","j":"قيم HU بتتحول لدرجات رمادي بالنوافذ، وبيانات الحجم بتسمح بـMPR وعرض تلاتي الأبعاد.","r":[48,16,21,65]},{"n":"مساقط MIP وMinIP","j":"MIP بيوضح أعلى توهين على كل شعاع للأوعية، وMinIP أقل توهين للهوا في المسالك الهوائية.","r":[74.5,7,23,19]},{"n":"عرض السطح المظلل","j":"بيرسم الحد الخارجي للعظم أو العضو من عتبة HU انت اللي بتختارها.","r":[74.5,28.5,23,20]},{"n":"عرض الحجم","j":"منحنيات العتامة واللون بتوضح الحجم كله بعمق وشفافية.","r":[74.5,50,23,19]},{"n":"صور الواقع الافتراضي","j":"نفس بيانات الحجم في عرض غامر، وده واحد من تطبيقات المسح الحجمي في المحاضرة.","r":[74.5,71,23,19]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (5 figures, 18 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"ct2n_07.webp":{"parts":[{"n":"القطعة الأولى","j":"قطعة محورية للمخ على نافذة الأنسجة الرخوة، والجمجمة بيضا لأنها أكثف.","r":[2,8,47,84]},{"n":"القطعة التانية","j":"قطعة تانية على مستوى مختلف من نفس الفحص.","r":[51,8,47,84]},{"n":"قبة الجمجمة","j":"عظام قبة الجمجمة، وهي أكثف تركيب في الصورة.","r":[10,10,34,18]}]},"ct2n_08.webp":{"parts":[{"n":"مفصل الورك","j":"مفصل الورك في قطعة إكليلية، والعظم أبيض وكثيف.","r":[8,30,30,45]},{"n":"طرف صناعي","j":"طرف معدني صناعي كثافته عالية جدًا، فبيعمل خطوط تشويش حواليه.","r":[24,30,18,45]},{"n":"خطوط التشويش","j":"الخطوط دي تشويش المعدن، وبتشوّه الأنسجة حوالين الزرعة.","r":[40,20,20,55]}]},"ct3n_01.webp":{"parts":[{"n":"الحلقة المنزلقة","j":"مسارات معدنية متحدة المركز بتنقل الكهربا للجزء الدوار من غير ما كابل يتلوي.","r":[10,12,42,48]},{"n":"الفرش","j":"فرش موصلة بتلمس الحلقات وبتنقل الكهربا والبيانات.","r":[22,30,20,22]},{"n":"فتحة الجانتری","j":"فتحة الجانتری، التجويف اللي المريض بيعدي منه.","r":[56,40,42,52]}]},"ct3n_02.webp":{"parts":[{"n":"مصدر الإشعاع","j":"الأنبوبة فوق، بشعاع عريض على الجسم.","r":[46,4,6,4]},{"n":"فلتر الفراشة","j":"أسمك عند الأطراف وأرفع في النص، عشان يسوّي شدة الفوتونات على الكواشف ويقلل جرعة الجلد عند المحيط.","r":[35,14,29,8]},{"n":"الجسم","j":"من غير دوران، الناحية القريبة من الأنبوبة بتاخد جرعة أعلى (أحمر) والناحية البعيدة أقل (أزرق).","r":[33,28,33,26]},{"n":"مقياس الجرعة","j":"من الأزرق، جرعة أقل، للأحمر، جرعة أعلى.","r":[79,24,6,29]},{"n":"جرعة متساوية","j":"مع دوران 360 درجة الجرعة بتتوزع بالتساوي حوالين الجسم بدل ما تتركز في ناحية واحدة.","r":[32,69,36,25]}]},"ct3n_03.webp":{"parts":[{"n":"a: شعاع مروحي","j":"مروحة رقيقة في مستوى واحد بصف كواشف واحد: قطعة واحدة في كل دورة.","r":[11,9,35,32]},{"n":"كاشف أحادي البعد","j":"صف واحد من العناصر على محور z، فكل دورة بتدي قطعة واحدة.","r":[23,39,57,5]},{"n":"b: شعاع مخروطي","j":"المخروط بيفتح على محور z كمان، فبيغطي كذا صف مرة واحدة.","r":[14,56,58,25]},{"n":"كاشف ثنائي البعد","j":"صفوف كتير على محور z، كل واحد بيدي قطعة: وده أساس المسح متعدد القطع.","r":[25,82,52,9]}]}};for(var k in P){T[k]=P[k];}})();

/* Arabic for the drawn figures, part by part (7 figures, 37 parts). */
(function(){var T=window.TAPPARTS=window.TAPPARTS||{};var P={"ct3n_04.webp":{"parts":[{"n":"أنبوبة أشعة إكس","j":"مصدر الفوتونات، وفي الـCT بتعمل تعريضات متكررة على دورانات كتير.","r":[76,11,14,16]},{"n":"الفلتر","j":"بيشيل الطاقات المنخفضة قبل ما الشعاع يدخل المريض.","r":[67,14,7,18]},{"n":"الكوليميتور","j":"بيحدد عرض الشعاع على محور z، يعني سُمك القطعة، وبيقلل الجرعة على الأنسجة المجاورة والتشتت.","r":[53,18,12,19]},{"n":"الشعاع","j":"بعد الكوليميتور بقى مروحة رقيقة بتغطي القطعة المطلوبة بس.","r":[4,47,53,30]}]},"ct3n_05.webp":{"parts":[{"n":"البؤرة","j":"النقطة اللي الشعاع بيبدأ منها، ومنها المخروط بيبدأ يتفتح.","r":[3,40,4,4]},{"n":"كوليميتور قبل المريض","j":"بين الأنبوبة والمريض: بيحدد عرض الشعاع على محور z قبل ما يدخل الجسم.","r":[25,26,4,33]},{"n":"كوليميتور بعد المريض","j":"بين المريض والكاشف: بيرفض الأشعة المتشتتة اللي بتيجي بزاوية مائلة.","r":[74,26,4,33]},{"n":"الكاشف","j":"بيستقبل الشعاع النافذ بعد الكوليميتور التاني.","r":[93,20,4,42]},{"n":"عرض الشعاع","j":"المخروط بيتفتح، فالشعاع عند الكوليميتور التاني أعرض منه عند الأول، وده اللي بيحدد كفاءة الكوليميتور.","r":[6,28.5,88,27]},{"n":"FCD","j":"المسافة من البؤرة لمحور الدوران.","r":[4,69,46,3]},{"n":"FDD","j":"المسافة من البؤرة للكاشف، وهي أكبر من FCD.","r":[4,79,91,3]}]},"ct3n_06.webp":{"parts":[{"n":"نافذة الدخول","j":"الوش اللي الأشعة بتدخل منه.","r":[8,6,84,13]},{"n":"غرفة غاز الزينون","j":"زينون مضغوط بيتأين لما الأشعة بتعدي، وكل غرفة عنصر كاشف واحد.","r":[6,19,17,51]},{"n":"الإلكترود الجامع","j":"بيجمع الشحنة اللي التأين عملها ويحولها لإشارة كهربية.","r":[13,19,2,50]},{"n":"حواجز التنجستن","j":"حواجز بين الغرف بتمنع التسريب بين العناصر وبتحدد صفوف الكاشف.","r":[23,19,3,51]},{"n":"العازل","j":"طبقة عازلة تحت الغرف بتفصل الإشارة الكهربية عن جسم الكاشف.","r":[5,69,90,6]}]},"ct3n_07.webp":{"parts":[{"n":"قطعة واحدة","j":"صف كاشف واحد: قطعة في كل دورة، فالمسح كله محتاج دورانات كتير.","r":[1,2,98,47]},{"n":"الأنبوبة","j":"بتلف 360 درجة حوالين المريض في المستوى.","r":[45,6,11,7]},{"n":"كاشف صف واحد","j":"بيستقبل مروحة واحدة، والقطع بتتجمع واحدة ورا التانية.","r":[44,36,12,5]},{"n":"متعدد القطع","j":"كواشف متعددة الصفوف: كذا قطعة في الدورة، فالمسح أسرع.","r":[1,49,98,50]},{"n":"حلزون مستمر","j":"دوران مستمر مع حركة الترابيزة، وده اللي حلقات الانزلاق بتسمح بيه.","r":[24,66,59,19]},{"n":"كاشف متعدد الصفوف","j":"صفوف على محور z، 16 أو 64 أو 128 أو 256 أو 320 أو 640، بتدي قطع رقيقة في نفس الدورة.","r":[34,85,29,7]}]},"ct3n_08.webp":{"parts":[{"n":"أنبوبة أشعة إكس","j":"مصدر الشعاع المخروطي فوق صف الكواشف.","r":[41,2,18,15]},{"n":"الشعاع","j":"مخروط عريض بيغطي كل صفوف الكاشف.","r":[13,17,73,29]},{"n":"صف الكاشف","j":"عناصر كتير على محور z، كل واحد عرضه 1.25 مم.","r":[3,44,94,6]},{"n":"أربع قنوات 1.25 مم","j":"أربع عناصر جنب بعض بتتجمع إلكترونيًا عشان تدي أربع قطع في الدورة.","r":[38,43.5,25,8]},{"n":"محول تماثلي لرقمي","j":"إشارة كل قناة بتتحول لرقمية في الـDAS قبل إعادة البناء.","r":[36,58,27,8]},{"n":"أربع صور 1.25 مم","j":"كل قناة طلعت قطعة لوحدها، وده اللي بيعمل المسح متعدد القطع.","r":[31,73,37,14]}]},"ct3_6.webp":{"parts":[{"n":"الحلقة المنزلقة","j":"الحلقة المنزلقة، مكتوبة على الشكل.","r":[34,28,9,20]},{"n":"الفرشاة","j":"الفرشاة، مكتوبة على الشكل.","r":[52,38,10,22]}]},"ct2_27.webp":{"parts":[{"n":"مدفع الإلكترونات","j":"مكتوب على الرسم التخطيطي.","r":[3,10,12,18]},{"n":"ملفات التركيز","j":"مكتوبة على الرسم التخطيطي.","r":[13,4,14,18]},{"n":"نظام تجميع البيانات","j":"مكتوب على الرسم التخطيطي.","r":[67,1,26,15]},{"n":"حلقة الكواشف","j":"مكتوبة على الرسم التخطيطي.","r":[64,14,24,12]},{"n":"حلقات الهدف","j":"مكتوبة على الرسم التخطيطي.","r":[74,26,18,14]},{"n":"شعاع الإلكترونات","j":"مكتوب على الرسم التخطيطي.","r":[22,74,10,18]},{"n":"ترابيزة المريض","j":"مكتوبة على الرسم التخطيطي.","r":[46,77,17,17]}]}};for(var k in P){T[k]=P[k];}})();
