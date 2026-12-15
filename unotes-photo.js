/* Unified Notes shape for my-3go: one short summary, ordered bullets, and the numbers an exam asks for.
   Written only from each lecture own deck, in English, keeping the slides own technical terms. */
window.NU = window.NU || {};
Object.assign(window.NU, {
  photo1: {
    s: "Where radiography came from: photography and the camera obscura, Roentgen's X-rays and how they are made, what separates a photograph from a radiograph, and the spectrum both sit in.",
    b: [
      "Photography comes from two Greek words meaning writing with light, and the word was first used in 1839.",
      "The Chinese were the first known to write about the pinhole camera, the camera obscura, about 2,500 years ago, and the image forms upside down on the wall from a pinhole.",
      "A camera obscura drawing from 1646 shows an outer shell with lenses in the centre of each wall and an inner shell with transparent paper for drawing.",
      "Roentgen discovered X-rays on 8 November 1895 when he saw a glow from a phosphorescent screen, realised the tube emitted an unknown invisible ray that passed through heavy paper, and named it X because X is the unknown in mathematics; he imaged his wife's hand and won the 1901 Nobel Prize in Physics.",
      "X-rays are produced in a cathode with a small filament: current heats it and electrons are stripped off, the high voltage pulls them to a tungsten target in the anode, and the energy exchange creates X-rays.",
      "In photography reflected light from the object exposes the film; in radiography the X-rays that pass through the object expose it, and differences in the types and amounts of material the beam crosses make the image.",
      "A radiograph is a shadow image made when interposed objects attenuate the beam, and the passage of radiation onto film makes a latent image.",
      "Kodachrome in 1936 was the first colour film with multiple layers, so one photograph gave a colour picture instead of three separate exposures.",
      "The spectrum runs gamma rays, X-rays, ultraviolet, visible light at about 400 to 700 nm, infrared, radar, TV, FM and AM radio and long radio waves, with energy increasing toward the short-wavelength end."
    ],
    n: [
      ["1839", "the word photography was first used"],
      ["~2,500 years ago", "first written account of the camera obscura"],
      ["8 November 1895", "Roentgen discovers X-rays"],
      ["1901", "Nobel Prize in Physics to Roentgen"],
      ["1936", "Kodachrome, the first multilayer colour film"],
      ["400-700 nm", "visible light"]
    ]
  },

  photo2: {
    s: "The X-ray film itself: the base and the emulsion, the adhesive layer and crossover, how the emulsion is made, the film types, and the dental packet.",
    b: [
      "X-ray film has two essential parts: a base of polyester 0.2 mm thick, about 0.007 inch, and an emulsion of silver halide crystals in gelatin 0.007 to 0.02 mm thick.",
      "Early films used cellulose nitrate, which was flammable; then a safety base of cellulose triacetate until the 1960s, and now polyester.",
      "The base is usually clear or has blue dye, which radiologists ask for because it reduces eye strain.",
      "The adhesive (subbing) layer is a gelatin solution with a solvent of the film base, and it keeps the emulsion stuck to the base during manufacture and processing.",
      "Colour dyes in the subbing layer prevent the crossover effect: with intensifying screens, light from one screen crosses the base and exposes the opposite emulsion, reducing sharpness.",
      "Emulsion is microscopic crystals of silver bromide and silver iodide suspended in gelatin; the gelatin is treated with mustard oil to improve sensitivity, keeps the halides evenly dispersed, and lets processing chemicals and water penetrate.",
      "It is made by dissolving gelatin in hot water, mixing silver nitrate with potassium bromide for silver bromide and with potassium iodide for silver iodide, then digestion, cooling, shredding and washing.",
      "Duplitized films have emulsion on both sides: direct-exposure types such as intra-oral dental and monitoring films, and screen-type films used between a pair of intensifying screens.",
      "Single-emulsion films are the screen type with one screen for mammography, CRT photography for CT and MRI, duplication films and subtraction films.",
      "In the dental packet the black paper wrapper protects the film from light, the thin lead foil behind it shields from back-scatter that causes fog, and the outer vinyl or paper wrapper seals it; the tube side is solid white with a raised bump on one corner, and a film placed backwards shows the lead foil's diamond pattern on the radiograph.",
      "New technology produces flat tablet-like tabular grains with a triangular cross-section and cubic atom arrangement, instead of the irregular conventional crystals."
    ],
    n: [
      ["0.2 mm", "base thickness, about 0.007 inch"],
      ["0.007-0.02 mm", "emulsion thickness"],
      ["1960s", "end of the cellulose triacetate safety base"],
      ["2", "emulsion sides on a duplitized film"]
    ]
  },

  photo3: {
    s: "Why intensifying screens exist, how they are built, what the phosphor does, screen speed and spectrum matching, quantum mottle, and the resolution each screen type gives.",
    b: [
      "The conventional image receptor has three parts: film to record the image, intensifying screens to expose it, and a cassette to protect both.",
      "Less than 1% of incident X-rays interact with the film, so screens convert remnant radiation to light and act as an amplifier: about 30% of the X-rays hitting the screen interact and produce many light photons.",
      "Four layers: a protective coating that is transparent, abrasion and static resistant and cleanable; the phosphor that emits light when X-rayed; a reflective layer; and a base, usually polyester, farthest from the film.",
      "Before 1970 the common phosphor was calcium tungstate, giving blue and violet light, good at radiographic kV, with no afterglow and no deterioration; rare earth phosphors came later.",
      "Phosphor light is emitted in all directions, so without the reflective layer only half of it would reach the film.",
      "Some screens add dyes that absorb light at large angles, which raises spatial resolution but lowers speed.",
      "Luminescence: an X-ray photon is absorbed, an outer-shell electron is excited, and a light photon is emitted on its return to ground state; fluorescence is light only during the stimulus, which is what a screen wants.",
      "Speed, the intensification factor, is exposure without a screen divided by exposure with it, and it depends on phosphor type, thickness of the active layer, packing density, crystal size and reflectance of the backing.",
      "Spectrum matching matters: film sensitivity must match the screen's light, since calcium tungstate emits a broad blue spectrum while rare earths emit elsewhere.",
      "Quantum mottle is noise from the random interaction of X-rays with the screen, more noticeable with fast screens and high kVp, and less visible when more photons are detected.",
      "Screens expose a larger film area than the X-ray alone, so resolution drops, and conditions that raise speed generally lower resolution; it is measured in line pairs per mm."
    ],
    n: [
      ["under 1%", "incident X-rays that interact with film alone"],
      ["~30%", "X-rays hitting the screen that interact"],
      ["1970", "calcium tungstate stopped being the common phosphor"],
      ["50 lp/mm", "direct exposure with a very small focal spot"],
      ["15 lp/mm", "detail screens"],
      ["7 lp/mm", "high-speed screens"]
    ]
  },

  photo4: {
    s: "The cassette: what it has to do, how screen-film contact decides sharpness, the artifacts a cassette causes, the wire mesh test, and how screens and cassettes are cared for.",
    b: [
      "A cassette protects the film from light, protects it from bending and scratching, and holds the intensifying screens in close contact with the film during exposure; it is a light-tight holder with front and back screens and a lead backing.",
      "Close film-screen contact minimises loss of detail, and poor contact makes the image unsharp.",
      "The collimated area should always be kept smaller than the cassette.",
      "Types: single-screen cassettes for single-emulsion film such as mammography, and curved cassettes where close object-cassette contact matters.",
      "Artifacts: a light leak from a failed hinge, a cassette that has popped open so the film must not be used, dirty or damaged screens giving white spots, static electricity, and poor screen contact giving a cloudy blurry area.",
      "Causes of poor contact are a warped cassette front or frame, a cracked frame and foreign matter inside.",
      "Screen contact is tested with a wire mesh test tool, when cassettes are purchased and twice a year.",
      "The test: clean the screens and let them dry, write an ID number on the screen and the back of the cassette, load it, set SID to 40 inches at table top, place the cassette and the wire mesh, collimate to film size and expose.",
      "Small scratches and dirt cause artifacts, so avoid touching screens with your hands, clean with the manufacturer's screen cleaner with antistatic compounds, never use alcohol or detergents, and let them dry before reloading.",
      "Do not slide film in or out when loading, and load the film completely."
    ],
    n: [
      ["twice a year", "wire mesh screen-contact test, plus on purchase"],
      ["40 inches", "SID for the wire mesh test"],
      ["Pb", "lead backing in the cassette"]
    ]
  }
});
Object.assign(window.NU, {
  photo5: {
    s: "How the invisible image becomes visible: the processing cycle, the silver bromide crystal and its electron traps, the steps that form the latent image, and what development does.",
    b: [
      "The complete cycle for manual processing is development, rinse, fixing, washing and drying; for automatic processing it is development, fixing, washing and drying, with no separate rinse.",
      "The latent image is the first stage of the photochemical process: all the information in the radiograph is recorded as minute changes in silver bromide crystals, too small to see even with an electron microscope.",
      "When the AgBr grain is exposed to light or X-rays, some bromine ions emit electrons; the electrons travel through the crystal into electron traps, and mobile interstitial silver ions are attracted to the negatively charged speck.",
      "The negative charge is neutralised and the process repeats, building a cluster of silver atoms at the trap: that cluster is the latent image.",
      "Development is the first stage: it produces a visible metallic silver image from the latent one.",
      "Exposed grains plus development give metallic silver, which is black, while unexposed grains stay largely unchanged and light until fixing removes them.",
      "The developer supplies electrons to silver ions, so only the grains that already hold a latent-image speck are reduced in the development time available."
    ],
    n: [
      ["5", "stages in manual processing: development, rinse, fixing, washing, drying"],
      ["4", "stages in automatic processing (no rinse)"]
    ]
  },

  photo6: {
    s: "The developer: what a developing agent must do, how time and temperature are controlled, replenishment, and the eight compounds in the solution.",
    b: [
      "A developing agent is a chemical reducing agent that turns silver halide into metallic silver by donating electrons to silver ions, and it must differentiate exposed from unexposed grains or it is unsuitable.",
      "Requirements: it must be selective, very active, and stable enough to keep its activity.",
      "Development time is the time needed to reduce all the exposed AgBr without affecting the unexposed, and it depends on developer activity, the type of film and agitation.",
      "The factors that affect development are the constitution of the solution, the developer temperature and the development time.",
      "Replenishment means adding fresh developer to used developer to keep activity and volume up; without it activity falls and image quality suffers.",
      "Volume is lost by carry-over, developer absorbed in the emulsion and on the film surface, and a little by evaporation.",
      "The developer solution has eight compounds, starting with the reducing agent: hydroquinone is slow, while Metol (Elon) and Phenidone are quick; MQ, metol plus hydroquinone, is for manual work and PQ, phenidone plus hydroquinone, for automatic.",
      "The activator is an alkali such as sodium carbonate, which sets the pH the developing agents need to work."
    ],
    n: [
      ["8", "compounds in the developer solution"],
      ["MQ / PQ", "metol-hydroquinone for manual, phenidone-hydroquinone for automatic"]
    ]
  },

  photo7: {
    s: "The fixer and what comes after it: the seven compounds, clearing and fixing times, why washing matters, and how manual processing was set up.",
    b: [
      "The clearing agent dissolves undeveloped silver halide: sodium thiosulphate in manual processing and ammonium thiosulphate in automatic processing.",
      "They form soluble argento-thiosulphate complexes, and any undissolved AgBr is what gives the film its milky appearance.",
      "Clearing time is the time for the milky appearance to just disappear, leaving a transparent image.",
      "Ammonium thiosulphate clears in about 8 to 10 seconds and fixes in 1.3 times the clearing time; sodium thiosulphate clears in 4 to 5 minutes and fixes in twice the clearing time.",
      "Fixation has four functions, starting with stopping development and then removing the undeveloped silver halide so the image cannot darken later.",
      "Washing removes fixer and silver-complex salts from the emulsion, and agitation is essential; warm-water processors remove chemicals much better than cold.",
      "Silver complex left behind deteriorates with time to silver sulphide, which shows as overall yellow or brown fog.",
      "Manual processing used a developer tank, a stop bath, a fixer, wash water and hanging to drip dry, and manual work uses the MQ developer while automatic uses PQ.",
      "Chemicals must be mixed and handled per the manufacturer's instructions, in clean receptacles."
    ],
    n: [
      ["7", "compounds in the fixer solution"],
      ["8-10 s", "clearing time with ammonium thiosulphate (automatic)"],
      ["4-5 min", "clearing time with sodium thiosulphate (manual)"],
      ["1.3x / 2x", "fixing time relative to clearing time, ammonium / sodium thiosulphate"]
    ]
  },

  photo8: {
    s: "The automatic processor: its parts, what dry-to-dry cycle time means, why it is so much faster than manual processing, and what it buys the department.",
    b: [
      "All automatic processors have a film entry system, a film transport system that mechanically moves the film, a replenishment system for developer and fixer, a recirculatory system, a temperature control system, and a washing and water system.",
      "The processing time is the dry-to-dry cycle: it starts when an unprocessed film enters and ends when it emerges dry.",
      "Cycles of 90 to 115 seconds are rapid cycle processors, while others take much longer, for example a 7-minute full cycle.",
      "Automatic processing is fast because there is no rinse stage, since transport rollers squeeze the solution off the film, and because the PQ developer is very active.",
      "Developer temperature is about 30 degrees, which shortens development time, and continuous agitation by the recirculatory system speeds development further.",
      "Advantages: it is economical in space, short in time and more efficient, and image quality is better because every radiograph is processed in exactly the same way, standardised processing.",
      "It also saves the time of patients and staff."
    ],
    n: [
      ["90-115 s", "rapid cycle, dry to dry"],
      ["7 min", "full cycle on slower processors"],
      ["~30 degrees", "developer temperature in automatic processing"],
      ["6", "systems in an automatic processor"]
    ]
  }
});
Object.assign(window.NU, {
  photo9: {
    s: "The transport, replenishment, temperature and drying systems inside an automatic processor, and how each one keeps the cycle fast and repeatable.",
    b: [
      "The transport system has a feed tray, rollers (entrance, deep racks, turnaround, crossover, squeegee and dryer) and a receiving bin.",
      "Film moves by rollers either vertically through deep tanks, which is the commoner method, or horizontally through shallow trays.",
      "Replenishment injects fresh solution into each tank from two large reservoirs when the level falls or the activity drops, and a replenisher pump serves each tank.",
      "Squeegee action reduces carry-over compared with manual processing, so little volume is lost.",
      "Accurate temperature control matters most for the developer: an immersion heater with a thermostat sits at the tank base, with the developer at 25 to 30 degrees depending on cycle length, and a rapid cycle needs it higher.",
      "A heat exchanger passes the solution through narrow tubes to hold the temperature steady.",
      "Films reach the dryer only damp, because squeegee rollers remove the surface water, so drying is quick.",
      "Drying uses air knives: tubes with a longitudinal slit through which motor-driven blowers force air at high velocity, mounted in pairs with the film passing between them."
    ],
    n: [
      ["25-30 degrees", "developer temperature, depending on cycle length"],
      ["2", "reservoirs feeding the replenishment system"]
    ]
  },

  photo10: {
    s: "The darkroom: what it is for, how it is laid out, the lighting and safelights, radiation protection, and the tests that keep it safe.",
    b: [
      "Darkrooms are needed for manually fed processors, for loading magazines on daylight processors, and for certain quality control tests such as the daily sensitometric strip.",
      "Four basic functions: storing unexposed film, processing film, and the rest of the handling that careless work would spoil.",
      "Location: the centre of the X-ray rooms, the central core, with an X-ray hatch or pass-box if it is next to X-ray rooms.",
      "Entrance: a single door stops others entering during work but is an emergency problem for the technologist; a double door lets both open together and needs an interlock.",
      "White light is near the ceiling at moderate intensity, about 60 W, and is used for equipment repair and cleaning.",
      "A direct safelight sits about 1.2 m from the work area; an indirect safelight goes in the middle of the room at least 2.1 m above the floor.",
      "For radiation protection the darkroom must not receive primary radiation, and walls should be 2 mm lead equivalent, for example one inch of barium plaster, a 9-inch single brick wall or 6 inches of cement.",
      "The coin test tapes a coin and a dental film to the wall to check that no light or radiation is reaching the film."
    ],
    n: [
      ["~60 W", "white light in the darkroom"],
      ["1.2 m", "distance of a direct safelight from the work area"],
      ["2.1 m", "minimum height of an indirect safelight"],
      ["2 mm lead equivalent", "darkroom wall protection"],
      ["9-inch brick / 6-inch cement / 1-inch barium plaster", "wall constructions giving that protection"]
    ]
  },

  photo11: {
    s: "Artifacts of processing: what an artifact is, the three classes, and the roller, transport and chemical marks that a processor leaves on a film.",
    b: [
      "An artifact is unwanted optical density or blemish on the image that obscures anatomy, can interfere with seeing the structure and can lead to misdiagnosis.",
      "Classification: processing artifacts, exposure artifacts and handling artifacts.",
      "Guide-shoe marks are lines from the guide shoes along the direction of film travel.",
      "Pi lines occur relative to the circumference of a roller, so they are spaced at the roller circumference.",
      "Hesitation marks appear when the processor is turned off or loses power while the film is inside.",
      "Dichroic stain has two colours: brown means the film was processed in oxidised developer or has hypo retention after years of storage, and greenish-yellow means unexposed, undeveloped silver halide was left on the film by incomplete fixation.",
      "Reticulation comes from uneven solution or temperature conditions during processing.",
      "The slides' example is a pelvic radiograph of a hip prosthesis showing dark horizontal lines, the hesitation marks."
    ],
    n: [
      ["3", "artifact classes: processing, exposure, handling"],
      ["2", "colours of dichroic stain: brown and greenish-yellow"]
    ]
  },

  photo12: {
    s: "Exposure and handling artifacts: motion and positioning, grid faults, the types of fog, and the marks that handling and storage leave.",
    b: [
      "Exposure artifacts: motion, improper patient position, wrong screen-film match, poor screen contact, double exposure, a warped cassette and improper grid position.",
      "Motion unsharpness comes from involuntary patient movement, and poor film-anatomy alignment shows as a badly positioned image.",
      "Grid cut-off happens when the grid is used wrongly, for example a focused grid placed inverted.",
      "The moire effect, a zebra pattern, is a double set of grid lines from putting a grid cassette in a Bucky.",
      "Grid lines can be left on the image, and the slide notes that grids are not necessary for a 3-year-old child.",
      "Fog types: light fog from any light of improper colour striking the film before development, which lowers contrast; age fog from film used beyond expiry or stored warm and humid; radiation fog from film exposed to ionising radiation before development; and safelight fog.",
      "Handling and storage artifacts listed: light fog, radiation fog, static, kink marks, hypo retention stain and scratches.",
      "Static marks, such as tree static, are caused by low humidity in the processing area.",
      "Pre-processing pressure artifacts are scratches from heavy finger pressure on the tray."
    ],
    n: [
      ["3", "years old: the age at which the slide says grids are unnecessary"],
      ["4", "fog types: light, age, radiation, safelight"]
    ]
  }
});
