/* Unified Notes shape for my-3go: one short summary, ordered bullets, and the numbers an exam asks for.
   Written only from each lecture own deck, in English, keeping the slides own technical terms. */
window.NU = window.NU || {};
Object.assign(window.NU, {
  bio1: {
    s: "What radiobiology is: the effect of ionising radiation on living organisms, from the five levels of body composition and the cell with its chromosomes, through the cell cycle and where radiosensitivity sits in it.",
    b: [
      "In radiation oncology, radiobiology is the science of the interactions between ionising radiation and living systems, and the consequences of those interactions.",
      "The body is organised in five levels: atomic, molecular, cellular, tissue-system, whole body.",
      "Atomic level: about 50 of the 106 natural elements are found in the human body, many of them required for growth and health.",
      "Molecular level, five groups: lipids, water, proteins, carbohydrates (glycogen), minerals.",
      "Water is up to 60% of the adult body, divided into intracellular and extracellular compartments; extracellular water has five subcompartments: interstitial, plasma, connective tissue, bone, gastrointestinal tract.",
      "Eukaryotic cells have a true nucleus holding the chromosomes and membranous organelles, and divide by mitosis; prokaryotes (bacteria) have no nucleus and no membranous organelles and their DNA is scattered in the cytoplasm.",
      "Mitochondria are the energy unit of the cell; the Golgi apparatus stores, secretes and packs the protein the cell exports; the lysosome digests and clears excessive or harmful structures.",
      "The nucleus holds most of the genetic information in chromosomes; its job is to keep gene integrity and control cell function by arranging gene expression.",
      "The cell cycle is a division phase (mitosis) and a long interphase; mitosis has four stages: prophase, metaphase, anaphase, telophase.",
      "Interphase has four stages: G1, S, G2, G0; DNA is duplicated in S, and G1 is the longest stage.",
      "Radiosensitivity is four times greater during mitosis than during interphase, highest in late G2 and mitosis; resistance is high in S, late G1 and G0.",
      "Oncogenes are genes that are mutated or made in abnormally large amounts and readily turn a normal cell into a cancer cell; carcinogenesis rests on a combination of mutations in survival, growth control and differentiation."
    ],
    n: [
      ["5", "levels of body composition"],
      ["95%+", "share of body mass from O, C, H and N"],
      ["99.5%+", "share once Na, K, P, Cl, Ca, Mg and S are added"],
      ["~50 of 106", "natural elements found in the human body"],
      ["60%", "water as a share of adult body mass"],
      ["10.6 kg", "protein in the reference man = 15.1% of mass"],
      ["under 1 kg", "total glycogen (liver ~1%, muscle ~2% wet weight)"],
      ["10^18+", "cells in the body"],
      ["2-3 um", "mitochondrion length (0.5 um diameter)"],
      ["65% / 35%", "RNA / protein in the ribosome"],
      ["0.2-20 um", "chromosome size"],
      ["~22 h", "interphase in a human skin cell"],
      ["4x", "rise in radiosensitivity in mitosis over interphase"]
    ]
  },

  bio2: {
    s: "How radiation starts a biological effect: excitation and ionisation, the electromagnetic and particulate types, and the direct and indirect effect through free radicals from water radiolysis.",
    b: [
      "Excitation raises an electron to a higher energy level without ejecting it; ionisation ejects one or more orbital electrons, and radiation that does this is ionising radiation.",
      "The key characteristic of ionising radiation is the local release of a large amount of energy.",
      "X- and gamma rays do not differ in nature or properties; the difference is how they are produced. X-rays are extranuclear (an electrical device accelerates electrons and stops them in a tungsten or gold target), gamma rays come from an unstable nucleus.",
      "Both sit at the short-wavelength end of the spectrum, travel at the speed of light, and behave as a stream of photons each carrying energy hv.",
      "Long wavelength means low frequency and small photon energy, and the reverse; what separates ionising from non-ionising radiation is the size of the individual energy packet, not the total energy.",
      "Particulate radiations: electrons, protons, alpha particles, neutrons, heavy charged ions.",
      "A proton is positive, almost 2000 times an electron's mass, and needs a cyclotron; an alpha particle is a helium nucleus (2 protons + 2 neutrons) emitted in the decay of heavy radionuclides; a neutron is neutral and cannot be accelerated electrically.",
      "Direct effect: radiation ionises atoms of the DNA itself through photoelectric and Compton interactions, breaking one or both strands. Indirect effect: free radicals damage the DNA, and most of it comes from radiolysis of water because the body is about 70% water.",
      "Free radicals are neutral atoms with an unbound electron and are highly reactive; the simple radicals H and OH live only 1e-10 s, too short to travel from cytoplasm to nucleus, so H combines with O2 to form the longer-lived HO2.",
      "One broken strand is usually repaired; two broken strands commonly end in cell death; after radiotherapy doses p53 stops the cycle for repair, and the cell enters apoptosis if repair fails.",
      "The slide states that the nucleus, especially dividing chromosomes, is more radioresistant than the cytoplasm; that is the lecture's own wording and it is kept as it stands."
    ],
    n: [
      ["33 eV", "energy deposited per ionising event"],
      ["4.9 eV", "C=C bond energy, well below the 33 eV available"],
      ["lambda(A) = 12.4 / E(keV)", "wavelength against photon energy"],
      ["0.1 A = 124 keV", "worked example of that relation"],
      ["2-4", "excitations per ionisation"],
      ["~2000x", "proton mass relative to the electron"],
      ["a quarter to a third", "share of macromolecular damage that is direct"],
      ["~70%", "water in the body, the source of the free radicals"],
      ["1e-10 s", "lifetime of the simple radicals H and OH"],
      ["1e-5 s", "lifetime of H2O2 (longer, but it does not travel)"]
    ]
  },

  bio3: {
    s: "What modifies a biological effect: the radiation type and its LET, the dose quantities and the dose rate, and the target tissue's own sensitivity.",
    b: [
      "The effect depends on the radiation (energy, intensity, content) and on the target (structure of the irradiated tissue, and the age, sex and general health of the exposed person).",
      "Potential harm is directly proportional to the energy the radiation deposits in the material.",
      "Protons, neutrons and alpha particles lose their energy over much shorter distances than X- and gamma rays of the same energy.",
      "LET is the energy transferred to tissue per unit track length, in keV/um; it rises with charge and falls with velocity, so slow positive alpha particles have a high LET and fast negative beta particles a low one.",
      "Lethal effects increase with LET, and a dose of high-LET radiation is more destructive than the same dose of low-LET radiation.",
      "Absorbed dose is the energy absorbed per unit mass, in gray (Gy), and it changes along the path as the beam slows and scatter adds secondary radiation.",
      "Equivalent dose is the sum of absorbed dose times the radiation weighting factor W_R, in sievert (Sv); W_R compares the biological effect of different radiation types.",
      "Effective dose is equivalent dose times the tissue weighting factor W_T, again in sievert, and dose limits rest on regular whole-body exposure.",
      "Dose rate matters: a dose that causes irreparable damage when delivered quickly may be survived if it is spread over a longer period.",
      "Target factors: differing tissue radiosensitivity, repair capacity (frequently dividing cells such as marrow are hit harder than rarely dividing connective or fat tissue), cell-cycle phase (G1, S, G2, M), and metabolic factors such as oxygen concentration.",
      "Bergonie and Tribondeau: radiosensitivity depends on the amount of less-differentiated cells, the amount of actively mitotic cells, and the duration of active proliferation.",
      "Michalowski's classification: hierarchical (H) tissues have two compartments and respond acutely; flexible (F) tissues have no separate compartments, die together on damage, divide when needed and respond late."
    ],
    n: [
      ["keV/um", "unit of LET"],
      ["Gy", "unit of absorbed dose"],
      ["Sv", "unit of equivalent and effective dose (formerly rem)"],
      ["H_T = sum(D x W_R)", "equivalent dose"],
      ["D_eff = H_T x W_T", "effective dose"],
      ["250 kV", "the reference X-ray quality used in RBE"],
      ["100 keV/um", "above this RBE falls (overkill effect)"],
      ["ICRP 1991", "source of the weighting factors"],
      ["G1 / S / G2 / M", "cell-cycle phases; highest sensitivity in G2 and M"]
    ]
  }
});
Object.assign(window.NU, {
  bio4: {
    s: "Acute radiation syndrome: total-body irradiation as one large acute dose, the three modes of death by dose, and the phases from prodromal syndrome through the latent period to manifest illness.",
    b: [
      "The whole lecture is about total-body irradiation delivered as one large acute dose, not the localised fields used to treat one part of the body.",
      "Most of the data come from animal experiments; at human level from radiotherapy experience, from the Hiroshima and Nagasaki survivors of 1945, and from accidents at nuclear installations including Chernobyl and Tokaimura.",
      "Early radiation lethality is death within a few weeks attributable to a specific high-intensity exposure; soon after irradiation the prodromal syndrome appears and lasts a limited period.",
      "The syndrome that follows depends on dose: above about 100 Gy, death in 24 to 48 hours from neurological and cardiovascular breakdown, the cerebrovascular syndrome.",
      "About 5 to 12 Gy: death at about 9 or 10 days with extensive bloody diarrhoea and destruction of the gastrointestinal mucosa, the gastrointestinal syndrome.",
      "About 2.5 to 5 Gy: death several weeks to two months later from damage to the blood-forming system, the haematopoietic syndrome.",
      "The order is fixed: prodromal syndrome, then a latent period when the symptoms disappear, then manifest illness in the form that fits the dose, ending in recovery or death.",
      "The cause of death in the cerebrovascular syndrome is not clear; in the gastrointestinal and haematopoietic syndromes it is depletion of the stem cells of a critical self-renewing tissue, the gut epithelium and the circulating blood cells.",
      "The prodromal response varies in onset, peak severity, duration and dose; at doses of a few tens of gray everyone shows all its phases within 5 to 15 minutes, peaking at about 30 minutes.",
      "Its signs fall in two groups: gastrointestinal (anorexia, nausea, vomiting, diarrhoea, cramps, salivation, fluid loss, dehydration, weight loss) and neuromuscular (easy fatigability, apathy, sweating, fever, headache, hypotension).",
      "A severe prodromal response usually means a poor prognosis: at least prolonged acute haematologic aplasia with potentially fatal infection, anaemia and haemorrhage.",
      "The latent period is inversely proportional to dose: hours at high exposure, two weeks or more at lower doses, and its absence, with direct progression into manifest illness, indicates a very high dose."
    ],
    n: [
      ["~100 Gy", "threshold for the cerebrovascular syndrome"],
      ["24-48 h", "death in the cerebrovascular syndrome"],
      ["5-12 Gy", "range of the gastrointestinal syndrome"],
      ["9-10 days", "death in the gastrointestinal syndrome"],
      ["2.5-5 Gy", "range of the haematopoietic syndrome"],
      ["5-15 min", "onset of prodromal signs at tens of gray"],
      ["~30 min", "peak of the prodromal response"],
      ["2+ weeks", "longest latent period, at the lower doses"]
    ]
  },

  bio5: {
    s: "The haematopoietic syndrome in detail: why the blood count falls weeks later, what LD50/60 means, two real cases (Litvinenko and Los Alamos 1945), and the pulmonary syndrome that follows survival.",
    b: [
      "Between 2.5 and 5 Gy, if death comes it comes from damage to the haematopoietic system: the mitotically active precursor cells of the marrow are sterilised, so the supply of mature red cells, white cells and platelets falls away.",
      "The full effect shows only when the mature circulating cells begin to die off and the depleted precursors cannot replace them, which is why the nadir is delayed by weeks rather than hours.",
      "Humans develop and recover from haematological damage far more slowly than most mammals: peak death from marrow damage is at about 30 days and deaths continue to 60 days.",
      "So the lethal dose for marrow death in humans is written LD50/60, while in mice it is LD50/30 because their deaths peak at 10 to 15 days and are over by day 30.",
      "The name latent period is a poor one: during those quiet days the damage that will kill the person is actively progressing.",
      "At about three weeks come chills, fatigue, petechial haemorrhages in the skin and ulceration of the mouth, with epilation at the same time; death follows unless the marrow regenerates in time, and infection is an important cause, largely controllable with antibiotics.",
      "Litvinenko: polonium-210, probably in food, fell ill on 1 November 2006 and died on 23 November, with hair loss, erythema and loss of circulating blood elements, the classic haematopoietic picture.",
      "Polonium-210 emits alpha particles only, which do not cross paper or the epidermis, so outside the body it does nothing; ingested, the same radiation deposits all its energy in a very short track inside the tissues.",
      "Los Alamos, March 1945: the first death from acute radiation syndrome, a 26-year-old man, whole-body dose about 6.35 Sv of neutrons and gamma rays, with 200 Gy to the right hand and 30 Gy to the left.",
      "His counts: red cells changed little, platelets fell, were restored by transfusion and fell again, and granulocytes showed a characteristic early rise before falling to zero; that early rise is a trap and does not mean the marrow is intact.",
      "Granulocyte depression brings infection, fever and impaired immunity; platelet depression brings bleeding, and anaemia follows from that haemorrhage rather than from red cell depression alone.",
      "Day by day: day 1 nausea, anorexia and vomiting; day 3 erythema on the front of the body; day 10 nausea and cramps again; day 12 acute mucositis of mouth and tongue; day 17 epilation of body hair; day 24 death with the white count near zero.",
      "Some patients exposed to 8 Gy or more now survive the haematopoietic syndrome on antibiotics, transfusion and growth factors, and a few died much later, about 130 days after irradiation, of inflammatory pneumonitis, the pulmonary syndrome."
    ],
    n: [
      ["2.5-5 Gy", "range of the haematopoietic syndrome"],
      ["~30 days", "peak of deaths from marrow damage"],
      ["60 days", "end of human deaths, hence LD50/60"],
      ["LD50/30", "the same figure in mice"],
      ["10-15 days", "peak of mouse deaths"],
      ["~3 weeks", "manifest illness: petechiae, mouth ulceration, epilation"],
      ["1 and 23 November 2006", "Litvinenko: onset and death"],
      ["~6.35 Sv", "whole-body dose, Los Alamos 1945"],
      ["200 Gy / 30 Gy", "right hand / left hand in the same case"],
      ["8 Gy and above", "dose from which the haematopoietic syndrome can now be survived"],
      ["~130 days", "onset of the pulmonary syndrome after survival"]
    ]
  }
});
