/* Unified Notes shape for my-3go: one short summary, ordered bullets, and the numbers an exam asks for.
   Written only from each lecture own deck, in English, keeping the slides own technical terms. */
window.NU = window.NU || {};
Object.assign(window.NU, {
  np1: {
    s: "The physics the rest of the course rests on: electromagnetic radiation and the photon, the atom and its nucleus, isotopes, radioactivity and the general decay equation.",
    b: [
      "Light is electromagnetic radiation with electric and magnetic components, described by wavelength (the distance between two consecutive peaks) and frequency; their product is the speed of light.",
      "As a particle it comes in photons (quanta) with E = hv = hc/lambda, where h is Planck's constant.",
      "The atom is a positive nucleus surrounded by an electron cloud; the atom radius is about 1e-10 m and the nuclear radius about 1e-14 m, so the nucleus is roughly ten thousand times smaller.",
      "Protons and neutrons are the nucleons and carry nearly all the mass: each is about 2000 times an electron.",
      "Proton: charge +1, 1.007276 u, 938.272 MeV, relative mass 1836. Neutron: charge 0, 1.008665 u, 939.573 MeV, relative mass 1839. Electron: charge -1, 0.000548 u, 0.511 MeV, relative mass 1.",
      "Z is the number of protons and fixes the element's place in the periodic table; A is protons plus neutrons; nuclei with the same Z and different A are isotopes.",
      "Every element has isotopes, from three for hydrogen to over 30 for elements such as barium; hydrogen's three are one proton, a proton plus a neutron, and a proton plus two neutrons.",
      "Chemistry depends on the electron cloud and nuclear physics on the nucleus: water made with deuterium is chemically almost the same but physically different.",
      "There are about 2,450 known isotopes of the hundred-odd elements; unstable ones lie above or below the stability curve and move toward it by fission or by emitting particles and/or energy.",
      "Radioactivity is the spontaneous transformation of a nucleus with emission of particles, gamma quanta or X-rays, sometimes after capture of a shell electron.",
      "The general decay equation is A -> B + x + Q: parent nuclide, daughter nuclide, emitted particle or quanta, and the energy released.",
      "Decay types are named by the particle emitted: alpha, beta (negatron, positron, electron capture), gamma, and spontaneous fission."
    ],
    n: [
      ["E = hv = hc/lambda", "photon energy"],
      ["1e-10 m", "atom radius"],
      ["1e-14 m", "nuclear radius, about ten thousand times smaller"],
      ["~2000x", "nucleon mass relative to the electron"],
      ["1836 / 1839", "relative mass of the proton / neutron"],
      ["0.511 MeV", "electron rest energy (0.000548 u)"],
      ["2,450", "known isotopes of the hundred-odd elements"],
      ["3 to 30+", "isotopes per element, from hydrogen to barium"]
    ]
  },

  np2: {
    s: "The seven decay modes in detail: spontaneous fission, alpha, beta minus, beta plus with annihilation, electron capture, and gamma with isomeric transition and internal conversion.",
    b: [
      "Seven modes are listed: spontaneous fission, alpha, beta, gamma, delayed proton emission, delayed neutron emission, heavy particle emission.",
      "Spontaneous fission splits the nucleus into two fragments, is a feature of heavy nuclei with Z above 90 and A above 230, releases neutrons, and the neutron-rich fragments are beta-minus emitters.",
      "Beta minus happens in nuclides with excess neutrons: n -> p + beta- + antineutrino, so A stays the same and Z rises by 1.",
      "In beta minus the energy is shared between the beta particle and the antineutrino, so the average beta energy is about a third of the maximum.",
      "Beta plus happens in nuclides with excess protons: p -> n + beta+ + neutrino, with a threshold of 1022 keV (twice the electron rest mass), A unchanged and Z falling by 1.",
      "The positron loses energy, meets an ordinary electron, and annihilation gives two 511 keV photons emitted in opposite directions, the signature of beta plus.",
      "When the decay energy of a proton-rich nuclide is below 1022 keV, beta plus is impossible and the nucleus captures an orbital electron, usually from the K-shell: p + e- -> n + neutrino, A unchanged and Z falling by 1.",
      "Filling the K-shell vacancy emits a characteristic X-ray, the signature of electron capture, and Auger electrons can follow.",
      "Gamma decay is emission of electromagnetic radiation from an unstable nucleus and always accompanies particle decay, because the daughter is often left in an excited state; X-rays and gamma rays are the same radiation and differ only in origin, nucleus versus electron cloud.",
      "Isomeric transition is the excited nucleus stepping down to ground state by emitting gamma; internal conversion hands the same excitation to an orbital electron, which is ejected.",
      "Examples: Ra-226 to Rn-222 + alpha, U-238 to Th-234 + alpha, Po-210 to Pb-206 + alpha (a 100% alpha emitter); Fe-55 captures an electron and becomes Mn-55."
    ],
    n: [
      ["7", "decay modes listed"],
      ["Z > 90, A > 230", "where spontaneous fission is a feature"],
      ["A same, Z + 1", "beta minus"],
      ["~1/3", "average beta energy as a share of the maximum"],
      ["1022 keV", "threshold for beta plus, twice the electron rest mass"],
      ["511 keV", "annihilation photons, emitted in opposite directions"],
      ["A same, Z - 1", "beta plus and electron capture"],
      ["100%", "alpha emission of Po-210"]
    ]
  },

  np3: {
    s: "The dose quantities and their units: exposure and the roentgen, absorbed dose in gray and rad, equivalent dose in sievert and rem with the weighting factors, effective dose, and the S-value relation.",
    b: [
      "Exposure is the concentration of radiation delivered to a point such as the body surface, in roentgen (R) conventionally or coulomb per kg of air in SI.",
      "The roentgen applies only to gamma and X-rays and only in air: 1 R deposits enough energy in dry air to cause 2.58e-4 C/kg. It is easy to measure directly, but limited to photons in air.",
      "Absorbed dose is the energy actually absorbed in a specific tissue, the quantity most directly related to biological effect: gray = 1 joule per kg, rad = 100 ergs per gram, and 1 Gy = 100 rad.",
      "Both work for any radiation and any material, but neither describes the biological effect of different radiations.",
      "Equivalent dose relates absorbed dose to biological damage: for the same absorbed dose, high-LET radiation (alpha, neutrons) does far more damage than low-LET (beta, gamma, X-rays).",
      "H_T = W_R x D, in sievert, with 1 Sv = 100 rem and rem = rad x Q; worker and public doses are quoted in mSv or mrem.",
      "Effective dose E expresses relative risk and allows for the different radiosensitivity of organs: E = sum over T of W_T x H_T, and exposures of several areas are added together.",
      "Tissue weighting factors (ICRP 103): gonads 0.08; red bone marrow, colon, lung, stomach and breast 0.12 each; bladder, liver, oesophagus and thyroid 0.04 each; skin and bone surface take the remaining smaller factors.",
      "The dose to an organ depends on the cumulated activity in it, its size, shape and density, and the energy and type of radiation: D = A-tilde x S, where S is a factor for the radionuclide and the organ.",
      "Self-dose is the dose an organ receives from activity inside it, for example the liver from Tc-99m sulfur colloid; the same idea gives the dose to any target organ from a source organ."
    ],
    n: [
      ["2.58e-4 C/kg", "charge per 1 R in dry air"],
      ["1 Gy = 1 J/kg", "absorbed dose"],
      ["1 Gy = 100 rad", "SI to conventional"],
      ["1 Sv = 100 rem", "equivalent dose"],
      ["H_T = W_R x D", "equivalent dose"],
      ["E = sum(W_T x H_T)", "effective dose"],
      ["0.08", "gonad weighting factor (ICRP 103)"],
      ["0.12", "red marrow, colon, lung, stomach, breast"],
      ["0.04", "bladder, liver, oesophagus, thyroid"],
      ["1 Bq = 2.7e-11 Ci", "activity, SI to conventional"]
    ]
  }
});
Object.assign(window.NU, {
  np4: {
    s: "Activity and the decay law: the decay constant, the exponential fall of activity, half-life, how mass turns into activity through Avogadro's number, and the units, including specific activity.",
    b: [
      "Radioactivity is emission of ionising radiation or particles from the spontaneous disintegration of atomic nuclei.",
      "Activity is the rate of decay, A = dN/dt = -lambda N, where lambda is the decay constant and N the number of radioactive atoms at time t; activity itself is a positive quantity, A = lambda N.",
      "Integrating gives the radioactive decay law N(t) = N0 e^(-lambda t): the number of radioactive nuclei falls exponentially at a rate set by the decay constant.",
      "Replacing N by activity gives the same law for activity, A(t) = A0 e^(-lambda t).",
      "Half-life is the time for half of the original isotope to decay: 1/2 = e^(-lambda t1/2), so T1/2 = ln2 / lambda = 0.693 / lambda.",
      "Slide example: a 50.0 g sample with a 3-year half-life leaves 25 g after 3 years and 12.5 g after 6.",
      "Activity relates to the number of atoms, and the number of atoms comes from the mass through Avogadro's number: N = (m x NA x H) / M, with H the isotopic abundance and M the relative atomic mass.",
      "So A = lambda N = (0.693 x m x NA x H) / (M x T1/2): mass and half-life together give the activity.",
      "The becquerel is one transformation per second; the older curie is 1 Ci = 3.7e10 Bq.",
      "Specific activity is activity per unit mass, volume or mole, and it shows how abundant the radioisotope is relative to the stable isotopes."
    ],
    n: [
      ["A = lambda N", "activity from the number of atoms"],
      ["N(t) = N0 e^(-lambda t)", "the radioactive decay law"],
      ["T1/2 = 0.693 / lambda", "half-life from the decay constant"],
      ["50 -> 25 -> 12.5 g", "half-life example over 3 then 6 years"],
      ["6.02e23 /mol", "Avogadro's number"],
      ["1 Bq", "one transformation per second"],
      ["1 Ci = 3.7e10 Bq", "curie to becquerel"]
    ]
  },

  np5: {
    s: "How short-lived isotopes are made on site: the three production routes, what a generator is made of, the equilibrium it relies on, and what makes a generator good.",
    b: [
      "Radioisotopes are produced in three ways: generator, cyclotron and reactor.",
      "Generator-produced isotopes: Ga-68 from Ge-68, Kr-81m from Rb-81, Rb-82 from Sr-82, Tc-99m from Mo-99, In-113m from Sn-113.",
      "A generator is a self-contained system holding a parent/daughter mixture in equilibrium, designed to yield the daughter separately from the parent.",
      "It is a glass or plastic column filled with an adsorbent such as acidic alumina or hydrated zirconium oxide, on which the parent is fixed.",
      "The parent decays to the daughter until transient or secular equilibrium is reached within several daughter half-lives; the two differ in chemistry, so the daughter is eluted with a solvent while the parent stays on the column.",
      "All the listed generators reach secular equilibrium except Mo-99/Tc-99m, which reaches transient equilibrium.",
      "A generator makes a short-lived isotope from a long-lived parent: the parent decays to the daughter, and the daughter decays to a stable isotope or a longer-lived granddaughter.",
      "The output must be sterile and pyrogen-free, elution must involve no violent chemical reactions, and it should need minimal human intervention to keep the dose to staff low.",
      "The daughter should be a short-lived gamma emitter, the parent half-life short enough for rapid regrowth but long enough to be practical, and the daughter's chemistry suited to labelling compounds.",
      "Half-lives on the slide: Ge-68 about 271 days to Ga-68 68 min; Sr-82 25 days to Rb-82 75 s; Mo-99 67 h to Tc-99m 6 h; Sn-113 115 days to In-113m 1.7 h."
    ],
    n: [
      ["3", "production routes: generator, cyclotron, reactor"],
      ["Ge-68 271 d -> Ga-68 68 min", "generator pair"],
      ["Sr-82 25 d -> Rb-82 75 s", "generator pair"],
      ["Mo-99 67 h -> Tc-99m 6 h", "the one transient-equilibrium generator"],
      ["Sn-113 115 d -> In-113m 1.7 h", "generator pair"],
      ["5", "generator-produced isotopes listed"]
    ]
  },

  np6: {
    s: "The cyclotron: what it is made of, how it accelerates particles, the nuclear reactions it drives, and the gamma and positron emitters it produces.",
    b: [
      "A cyclotron is a source of high-energy protons, deuterons and alpha particles.",
      "Its parts: an ion source, two dees (semicircular hollow disks), the poles of a large magnet above and below the dees, and a radiofrequency oscillator.",
      "A beam of charged particles is accelerated around a widening circle, with the magnetic field controlling the path and the oscillator pushing the particles across the gap.",
      "Targets of stable elements placed in the external beam undergo nuclear reactions such as (d,n), (p,pn), (p,5n), (p,alpha), (alpha,n) and (alpha,pn), with several nucleons emitted depending on the energy deposited.",
      "Simple example: Cd-111(p,n)In-111 with 12 MeV protons; high-energy reactions in Y-89 use 40 MeV protons.",
      "Gamma emitters made this way: Co-57, Ga-67, In-111, I-123 and Tl-201; their reasonably long half-lives make transport easy.",
      "Slide reactions: Cd-111(p,n)In-111; Ni-60(p,alpha)Co-57; Fe-56(d,n)Co-57; Sb-121(alpha,2n)I-123; Tl-203(p,3n)Pb-201 which decays to Tl-201; Zn-68(p,n)Ga-67.",
      "The products are separated from the target by chemical separation, such as ion-exchange chromatography.",
      "Short-lived positron emitters for PET, used in brain physiology and pathology and in neuropharmacology: C-11 20.4 min, N-13 9.96 min, O-15 2.05 min, F-18 110 min."
    ],
    n: [
      ["C-11", "20.4 min, positron emitter"],
      ["N-13", "9.96 min, positron emitter"],
      ["O-15", "2.05 min, positron emitter"],
      ["F-18", "110 min, positron emitter"],
      ["12 MeV", "protons for Cd-111(p,n)In-111"],
      ["40 MeV", "protons for the high-energy reactions in Y-89"],
      ["5", "gamma emitters listed: Co-57, Ga-67, In-111, I-123, Tl-201"]
    ]
  }
});
Object.assign(window.NU, {
  np7: {
    s: "What nuclear medicine is: a functional rather than anatomical specialty, the studies it covers, the radiopharmaceutical and the isotopes behind it, and what the patient goes through.",
    b: [
      "Nuclear medicine uses radioactive substances for diagnosis, therapy and research: radionuclides and labelled pharmaceuticals, the radiopharmaceuticals.",
      "Nearly 20 million procedures are done yearly in the US alone, and use is growing.",
      "CT and MRI are anatomically based and show structure; nuclear medicine looks at physiology and follows physiological processes as they happen in a living person.",
      "It determines the cause of a problem from organ or tissue function, with emphasis on function and chemistry more than anatomical structure.",
      "Imaging studies: bone, brain, lungs, thyroid, kidneys, liver and spleen, cardiovascular, stomach and GI tract, tumours and abscesses. Non-imaging probes: thyroid uptake, renography, cardiac output.",
      "The laboratory side: GFR, ferrokinetics, red cell volume and survival, absorption studies including the Schilling test, blood volume, and radioimmunoassay for hormones, drugs and vitamins.",
      "The image comes from radioactive decay in an organ, usually as a function of time, so it carries functional information; a scintillation camera gives 2D data and tomography is SPECT or PET.",
      "Artificial radionuclides are made in a cyclotron or other accelerator by bombarding a stable nucleus with particles so that it becomes unstable and emits radiation.",
      "A radiopharmaceutical is a radionuclide tagged to a pharmaceutical chosen for its part in the physiologic function of the organ; it is given to patients and must be sterile.",
      "Preparation is minimal and most tests need none; a few need the patient NPO; patients usually stay in their clothes but remove metal objects, since metal can mimic pathology.",
      "The patient is injected first and comes back for imaging minutes to hours later depending on the study; some radiopharmaceuticals need isolation or special urine disposal.",
      "Benefits are diagnosis and, more recently, therapy; the slide's PET example is a malignant breast mass missed by CT, MRI and mammography, with metastatic axillary nodes."
    ],
    n: [
      ["~20 million", "procedures a year in the US"],
      ["4", "areas covered: methods, radiopharmaceuticals, instrumentation, protection"],
      ["minutes to hours", "wait between injection and imaging"],
      ["2D vs 3D", "scintillation camera gives 2D; SPECT and PET give tomography"]
    ]
  },

  np8: {
    s: "The gamma camera: the radiotracer and what the image says, the NaI(Tl) crystal and photomultiplier tubes, the position circuit and Z-pulse, the collimator, and digital processing.",
    b: [
      "A radiopharmaceutical follows a physiological pathway and accumulates briefly in part of the body; Tc-99m tin colloid goes mainly to the liver after IV injection and its distribution shows whether liver function is normal or parts are damaged.",
      "The Anger camera has a large NaI(Tl) scintillation crystal viewed by many photomultiplier tubes, housed in the cylindrical camera head.",
      "The crystal is about 25 to 40 cm in diameter and about 1 cm thick: 25 cm suits cardiac cameras and 40 cm the lungs, and the thickness is chosen to detect the 140 keV gamma rays of Tc-99m well.",
      "The PM tube outputs feed a position circuit that gives four signals (+X, -X, +Y, -Y) for where the scintillation happened.",
      "A summation circuit adds the four to give the Z-pulse, which represents the intensity of the scintillation.",
      "The oscilloscope shows a flash of light at the point related to the flash in the crystal, and a pulse height analyser accepts only pulses inside the chosen window.",
      "Modern systems store the position signals in computer memory and then display and process them, for example with colours for different tracer concentrations.",
      "The collimator is attached to the front of the camera head; in its simple form it blocks all gamma rays except those travelling at right angles to the crystal, because oblique rays blur the image.",
      "A parallel-hole collimator is a lead plate with many small holes, and collimators differ in hole diameter, hole depth and septum thickness.",
      "Sensitivity and spatial resolution are inversely related, so every collimator is a trade between the two."
    ],
    n: [
      ["25-40 cm", "crystal diameter"],
      ["~1 cm", "crystal thickness"],
      ["140 keV", "gamma energy of Tc-99m the thickness is chosen for"],
      ["4", "position signals: +X, -X, +Y, -Y"]
    ]
  },

  np9: {
    s: "SPECT: 3D functional imaging from projections, the camera rotating around the patient, the acquisition numbers, the applications, and the camera components.",
    b: [
      "SPECT is a tomographic technique using gamma rays, very similar to planar gamma camera imaging but giving true 3D information as cross-sectional slices that can be reformatted freely.",
      "A gamma-emitting radionuclide is injected into the bloodstream, for example a simple soluble ion such as a gallium radioisotope.",
      "Gamma photons from the distributed radiopharmaceutical pass through the body and are detected by one or more collimated detectors, mostly NaI(Tl).",
      "Projection data are acquired from different views around the patient, and a computer applies a tomographic reconstruction algorithm to give a 3D dataset.",
      "The camera rotates around the patient, projections are taken every 3 to 6 degrees, usually over a full 360 degrees for the best reconstruction.",
      "Each projection takes about 15 to 20 seconds, giving a total scan of 15 to 20 minutes; multi-head cameras speed this up.",
      "A dual-head camera with heads 180 degrees apart acquires two projections at once, each head rotating only 180 degrees; triple-head cameras with 120-degree spacing are also used.",
      "The biggest advance in SPECT was several detector heads, improving sensitivity: cardiac SPECT uses two heads at 90 degrees and whole-body bone SPECT 180 degrees, halving acquisition time or doubling counts.",
      "Digital head electronics replaced the analog position circuit: each PMT output is digitised and the spatial coordinates are computed.",
      "Applications: heart, brain, kidney and bone. A myocardial MIBI stress scan shows non-perfused regions as cooler, a brain SPECT shows hot spots, bone scans assess growth and look for tumours, and a renal MAG3 scan shows dynamic kidney function.",
      "The collimator accepts only gamma rays aligned with its holes, and rays that are not aligned are absorbed in it."
    ],
    n: [
      ["3-6 degrees", "angular step between projections"],
      ["360 degrees", "usual full rotation"],
      ["15-20 s", "per projection"],
      ["15-20 min", "total scan"],
      ["180 degrees", "head separation on a dual-head camera; each head rotates 180"],
      ["120 degrees", "head spacing on a triple-head camera"],
      ["90 degrees", "head spacing for cardiac SPECT"]
    ]
  }
});
Object.assign(window.NU, {
  np10: {
    s: "PET: functional 3D imaging from positron annihilation, the tracer and coincidence detection, the isotopes, and how a scan is run.",
    b: [
      "PET produces a 3D image of functional processes by detecting pairs of gamma rays emitted indirectly by a positron-emitting radionuclide attached to a biologically active molecule.",
      "The computer builds 3D images of tracer concentration, and in modern scanners this is often combined with a CT done in the same session.",
      "Positrons are positive electrons emitted from the nucleus when an unstable proton-rich isotope changes a proton into a neutron.",
      "The positron travels a short distance in tissue, typically less than 1 mm depending on the isotope, loses kinetic energy, meets an electron and both are annihilated.",
      "Annihilation gives two 511 keV gamma photons emitted about 180 degrees apart (within about 0.25 degrees), which the scanner detects in coincidence.",
      "A short-lived tracer is injected, usually into blood, and is chemically part of a biologically active molecule; after a waiting period for it to concentrate, the subject is scanned.",
      "The most common molecule is fluorodeoxyglucose (FDG), a sugar labelled with F-18, with a wait of typically one hour.",
      "The annihilation photons hit a scintillation detector and the electronics accept only photons that arrive together, which places the event on the line between the two detectors.",
      "Typical short-lived isotopes: carbon-11 about 20 min, nitrogen-13 about 10 min, oxygen-15 about 2 min, fluorine-18 about 110 min.",
      "They are put into compounds the body normally uses, such as glucose or its analogues, water or ammonia, or into molecules that bind receptors or drug-action sites; these labelled compounds are radiotracers.",
      "PET can trace the biologic pathway of any compound that can be radiolabelled."
    ],
    n: [
      ["511 keV", "energy of each annihilation photon"],
      ["180 degrees", "angle between the two photons, within about 0.25 degrees"],
      ["under 1 mm", "positron range in tissue"],
      ["~1 hour", "wait after FDG injection before scanning"],
      ["C-11", "~20 min"],
      ["N-13", "~10 min"],
      ["O-15", "~2 min"],
      ["F-18", "~110 min"]
    ]
  },

  np11: {
    s: "Dosimetry: why dose is evaluated, deterministic versus stochastic effects, the cancer risk numbers and latent periods, dose from beta and gamma emitters, and the dosimeters used.",
    b: [
      "Dose quantities are indicators of the risk of biologic damage to the patient; effects are deterministic (non-stochastic) or stochastic.",
      "Deterministic effects come from cell killing: if enough cells in an organ or tissue die, its function is impaired, and there is a threshold below which the effect does not appear. Examples are teratogenic effects on embryo or fetus, skin damage and cataracts.",
      "Effects that matter for risk: genetic damage in offspring such as childhood leukaemia, fetal damage with mental retardation, lower IQ, smaller head and seizures, cancer in the irradiated person, and non-specific ageing.",
      "At moderate doses of about 0.5 to 4 Gy, cancer risk rises roughly linearly with dose, and 1 Gy given acutely to a mixed population gives about 10% total risk.",
      "ICRP estimates fatal cancer risk for working-age adults at 0.004 per Sv (0.0004 per rem): about one cancer death per 2,500 people receiving 10 mSv.",
      "With the linear no-threshold assumption, risk is proportional to effective dose.",
      "Latent periods differ by tumour: leukaemia is shortest at 7-10 years and brain and cervix longest at about 27 years; thyroid 5-20, bone 10-15, stomach 14, salivary glands 20, breast 22, skin 24, lung 25, intestine 26.",
      "Beta emitters have a very short range in tissue, millimetres; the steps are to find the initial dose rate, pick the region, get activity and divide by mass for concentration, find the energy emitted per second per gram, convert to dose rate in rad/h, then integrate over the time interval.",
      "Gamma emitters are indirectly ionising and deposit dose over an extended distance, so distance and attenuation matter: dose is proportional to activity over r squared.",
      "Dosimeters measure dose through a physical or chemical change in the irradiated material: ionisation, a rise in temperature or a change in colour.",
      "Examples on the slide: aqueous ferrous sulphate (Fe2+ to Fe3+ oxidation, spectrophotometry, 40-400 Gy), aqueous glucose (polarimetry, 1e4 to 4e6 Gy), alanine with trapped radicals (electron paramagnetic resonance, 1 to 1e5 Gy), radiochromic dye films (spectrophotometry)."
    ],
    n: [
      ["0.5-4 Gy", "range where cancer risk is roughly linear with dose"],
      ["~10%", "total risk from 1 Gy given acutely to a mixed population"],
      ["0.004 per Sv", "ICRP fatal cancer risk for working-age adults (0.0004 per rem)"],
      ["10 mSv", "dose giving about one cancer death per 2,500 people"],
      ["7-10 years", "latent period of leukaemia, the shortest"],
      ["~27 years", "latent period of brain and cervix tumours, the longest"],
      ["40-400 Gy", "range of the ferrous sulphate dosimeter"],
      ["1e4-4e6 Gy", "range of the glucose dosimeter"],
      ["1-1e5 Gy", "range of the alanine dosimeter"],
      ["1/r^2", "how gamma dose falls with distance"]
    ]
  },

  np12: {
    s: "Radiation protection in nuclear medicine: the aims, the ICRP principles, the dose limits, the golden rules of time, distance and shielding, and how a department is designed and monitored.",
    b: [
      "Radiation protection is the science and practice of limiting radiation harm to humans; the objectives are to prevent deterministic effects and limit the probability of stochastic effects.",
      "Protection applies at all dose levels: there is no evidence of harm at low levels, but the linear no-threshold hypothesis assumes even very small doses may be harmful, so protection is applied anyway.",
      "ICRP justification: the benefit must outweigh the radiation detriment, and medical exposures are weighed against the benefits and risks of alternatives without exposure; a therapy decision must be taken by a physician trained in radionuclide therapy.",
      "Optimization is ALARA, as low as reasonably achievable: keep exposure and dose as low as can reasonably be achieved, and the question of where to stop shielding is governed by ALARA.",
      "Limitation sets dose limits, which do not include natural background (cosmic radiation and natural elements, about 4 mSv a year on the slide) or radiation for medical diagnosis or treatment.",
      "Adult workers: 20 mSv a year averaged over five years, not more than 100 mSv in five years, with 50 mSv in a single year allowed in special cases.",
      "The three golden rules are time, distance and shielding: minimise time near sources, use distance because exposure rate falls as 1/r squared with Dose2/Dose1 = (Distance1/Distance2) squared, and put absorbing material between source and user.",
      "Handling tools help, and the shielding material is chosen by the penetrating power of the radiation.",
      "External exposure comes from sources outside the body and the body receives radiation only while the source can reach it; internal exposure means the source enters the body by breathing, eating, drinking, through skin or wounds, and continues until the isotope has decayed or been excreted.",
      "The source store is a controlled area, protected from environmental conditions, used only for radioactive material, adequately shielded, fire resistant and secure.",
      "Design objectives: safety of sources, optimizing staff, patient and public exposure, preventing uncontrolled spread of contamination, keeping low background where it is needed, and meeting pharmaceutical-work requirements; floors are impervious, washable, chemical resistant and curved up to the wall.",
      "For workers, all contamination, external or internal, is covered by the monitoring the department runs."
    ],
    n: [
      ["~4 mSv/yr", "natural background on the slide"],
      ["20 mSv/yr", "adult worker limit, averaged over 5 years"],
      ["100 mSv", "maximum over any 5 years"],
      ["50 mSv", "maximum in a single year, in special cases"],
      ["1/r^2", "dose rate falls with the square of distance"]
    ]
  }
});
