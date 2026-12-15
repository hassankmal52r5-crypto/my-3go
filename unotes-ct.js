/* Unified Notes shape for my-3go: one short summary, ordered bullets, and the numbers an exam asks for.
   Written only from each lecture own deck, in English, keeping the slides own technical terms. */
window.NU = window.NU || {};
Object.assign(window.NU, {
  ct1: {
    s: "What CT is, why plain radiography was not enough, how CT answers each of its three limits, what a Hounsfield unit is, the components and the three workflow stages, and the history from Radon to helical scanning.",
    b: [
      "Computed means reconstructed by computer algorithms, tomo is a slice, and graphy is to record; the old name CAT was dropped for CT because it is multiplanar and volumetric.",
      "CT is a digital radiographic modality using a narrowly collimated fan or cone x-ray beam, sensitive solid-state detectors and mathematical reconstruction from projections, giving cross-sectional and multiplanar images without superimposition.",
      "There are two types of CT system: emission CT, where the source is inside the patient (nuclear medicine), and transmission CT, where the source is outside (x-ray); this course covers transmission CT.",
      "Plain radiography has three limits: superimposition of a 3D volume onto a 2D receptor, contrast too poor to separate soft tissues with small attenuation differences, and quantitation, because brightness is the cumulative attenuation along the whole path with no density value for any point.",
      "Radiography needs about 5 to 10% subject contrast to be detected, so brain against haemorrhage, or liver against metastases, cannot be separated.",
      "CT overcomes superimposition by rotating the tube and detectors 360 degrees around a thin slice and recording transmission profiles from hundreds of angles, so the computer isolates the voxels and removes structures above and below the slice.",
      "Superior contrast resolution comes from tight pre- and post-patient collimation that reduces scatter and from high-efficiency detectors: CT detects 0.25 to 0.5% contrast, roughly 10 to 20 times better than radiography.",
      "Each pixel represents a voxel: the linear attenuation coefficient is calculated per voxel and normalised to water to give the CT number, the Hounsfield unit.",
      "HU scale: air -1000, fat -50 to -100, water 0, bone +700 to +3000.",
      "Components: the gantry holding tube and detectors, the patient table, the operator console where the technologist sets the technical factors, the computer that turns attenuation data into CT numbers, and display with PACS.",
      "The three stages: acquisition, where attenuation depends on atomic number, mass density and electron density and the DAS digitises the signal; reconstruction, where FBP or iterative reconstruction solves the equations onto a matrix typically 512 x 512; and display, where CT numbers map to 256 or more grey shades and windowing gives brain, lung and bone windows from one scan.",
      "Volume data added CT fluoroscopy, 3D imaging, CT angiography, virtual endoscopy, cardiac CT, screening and virtual reality imaging.",
      "History: Radon proved in 1917 that an object can be reconstructed from its line integrals, Vallebona introduced stratigraphy in the 1930s, Cormack built reconstruction algorithms for radiotherapy planning in 1963-64, and Hounsfield built the first scanner independently of him.",
      "The first clinical scan was on 1 October 1971 at Atkinson Morley's Hospital with the EMI Mark I head scanner and Dr James Ambrose: a 41-year-old woman with a suspected frontal lobe lesion, shown to have a cystic tumour in the left frontal lobe; the 1979 Nobel Prize went jointly to Hounsfield and Cormack.",
      "Ledley's ACTA scanner in 1974 was the first whole-body CT, and helical CT arrived in 1989 when Kalender combined a slip-ring gantry with continuous table translation."
    ],
    n: [
      ["0.25-0.5%", "contrast CT detects, 10-20x better than radiography"],
      ["5-10%", "subject contrast radiography needs"],
      ["-1000 / 0 / +3000", "HU of air / water / dense bone"],
      ["-50 to -100", "HU of fat"],
      ["512 x 512", "typical reconstruction matrix"],
      ["256+", "grey shades on display"],
      ["1917", "Radon: an object can be rebuilt from its projections"],
      ["1 October 1971", "first clinical CT scan, Atkinson Morley's Hospital"],
      ["1979", "Nobel Prize to Hounsfield and Cormack"],
      ["1974 / 1989", "first whole-body CT (Ledley) / helical CT (Kalender)"],
      ["9 days", "scan time of the first prototype with an Am-241 source"]
    ]
  },

  ct2: {
    s: "How the projection data become an image: pixels and voxels, matrix and field of view, sampling and quantization, the sinogram, the corrections before reconstruction, and the attenuation physics behind it.",
    b: [
      "A digital image is a 2D image represented as a finite set of digital values called pixels arranged in a matrix of rows and columns, such as 512 x 512 or 1024 x 1024.",
      "A pixel is a 2D square carrying a numerical value for brightness or density; a voxel is the 3D tissue block behind a pixel, pixel area times slice thickness.",
      "A larger matrix gives smaller pixels and better spatial resolution for small high-contrast structures, but more noise and heavier computation; a smaller matrix gives larger pixels, less noise and faster reconstruction.",
      "Pixel size equals field of view divided by matrix size, so changing the field of view with the matrix fixed changes the pixel size and therefore the spatial detail.",
      "Detectors output continuous analog currents proportional to transmitted intensity while computers need discrete numbers, so the chain runs from transmitted x-rays to detectors to analog signal to amplification and integration to the ADC and quantization, giving the raw data matrix.",
      "Sampling measures the analog signal at discrete intervals as the gantry rotates, and by the Nyquist theorem the sampling frequency must be at least twice the highest spatial frequency; quantization assigns the amplitude to discrete integer values.",
      "Inadequate sampling or quantization causes aliasing or banding artifacts.",
      "Raw data are the unprocessed measurements from all projection angles before reconstruction, and the sinogram plots them as detector position against projection angle from 0 to 360 degrees, forming a wave-like pattern.",
      "Three corrections run before reconstruction: beam hardening correction for the polychromatic beam, detector calibration or normalization for sensitivity and drift, and scatter correction to remove scattered photons that degrade contrast.",
      "Scan data are the measurements after ADC and pre-processing, ready for reconstruction; image data are the final reconstructed matrix of Hounsfield units for viewing and interpretation, and once converted the raw data cannot be re-reconstructed with different filters unless it was archived."
    ],
    n: [
      ["512 x 512 or 1024 x 1024", "typical matrices"],
      ["256 x 256", "small matrix: larger pixels, less noise, faster reconstruction"],
      ["Pixel = FOV / matrix", "pixel size"],
      ["2x", "Nyquist minimum, sampling against the highest spatial frequency"],
      ["0-360 degrees", "projection angle range of the sinogram"],
      ["3", "corrections before reconstruction"]
    ]
  },

  ct3: {
    s: "The hardware: the three subsystems, what the gantry has to survive, the aperture and tilt, slip rings versus cables, and why a CT tube is unlike a radiography tube.",
    b: [
      "Three primary subsystems: the gantry, housing the x-ray tube, high-voltage components, collimators, detector array and the DAS; the patient table, positioning the patient with high mechanical precision along the z axis; and the computer and control console.",
      "Accurate imaging needs tight synchronisation between gantry rotation, exposure timing, table movement and data sampling, because timing drift or misalignment during rapid helical or multislice scans causes motion blur, geometric distortion or reconstruction artifacts.",
      "Modern demands: sub-second rotations create high centrifugal forces and intense thermal loads, detectors must cover a wide dynamic range, and reproducibility matters for accurate Hounsfield units and quantitative follow-up.",
      "The gantry is a large heavy circular frame with a central opening, the aperture or bore, typically 70-80 cm, with wider bores of 85-90 cm for radiotherapy planning, bariatric imaging or interventional work.",
      "A larger aperture is a trade: it increases the focal spot to detector distance or needs wider fan angles, which affects geometry and cost.",
      "The gantry can tilt forward or backward, typically plus or minus 30 degrees; in head CT tilting avoids direct irradiation of the radiosensitive eye lenses and reduces beam hardening from the skull base, and many multislice scanners now rely on MPR instead of physical tilt.",
      "Rapid rotation of 0.25 to 0.5 s per revolution subjects heavy components such as the tube housing, high-voltage tank and DAS to 10 to 30 g and more, so they must be balanced and mounted to prevent vibration, bearing wear and failure.",
      "Older stop-and-shoot scanners used flexible high-voltage cables that wound up during one rotation and had to unwind after each slice, which limited speed and prevented the continuous motion helical scanning needs.",
      "Slip rings are an electromechanical interface of concentric conductive tracks paired with brushes: power goes onto the rotating frame and digitised projection data comes off it, enabling continuous 360-degree rotation in one direction while the couch moves.",
      "Three configurations: high-voltage slip rings deliver power to the rotating tube, low-voltage or signal slip rings supply control power and carry high-speed digital data from the DAS, and optical or wireless links handle the massive multislice data rates.",
      "CT delivers prolonged or repeated high-output exposures, and over 99% of the electron kinetic energy at the anode becomes heat and less than 1% becomes x-rays, so CT tubes need very high heat storage capacity and rapid cooling.",
      "Anodes are large and thick rotating anodes that spread and store heat, measured in heat units or megajoules; liquid-metal or liquid-cooled bearings carry heat away and support high rotation speeds, and dual focal spots balance spatial resolution against tube current."
    ],
    n: [
      ["70-80 cm", "typical aperture"],
      ["85-90 cm", "wide bore for radiotherapy planning, bariatric and interventional work"],
      ["±30 degrees", "gantry tilt"],
      ["0.25-0.5 s", "rotation time per revolution"],
      ["10-30 g", "centrifugal acceleration on heavy components"],
      ["over 99%", "share of electron energy at the anode that becomes heat"],
      ["under 1%", "share that becomes x-rays"]
    ]
  },

  ct4: {
    s: "Axial versus helical scanning: why step-and-shoot was limited, the three technologies that made helical possible, the clinical gain, and pitch in single-slice and multislice CT.",
    b: [
      "In axial CT the tube rotates while the table is stationary, then the table moves and pauses before the next exposure, which means longer examinations, respiratory misregistration with gaps or overlapping anatomy between breath-holds, and difficulty catching rapid contrast dynamics such as the arterial phase.",
      "Three enabling technologies made helical scanning possible: slip rings for continuous gantry rotation, high-heat-capacity x-ray tubes, and smooth motorised table translation.",
      "Continuous rotation plus continuous table motion traces a helix relative to the patient, so the scan acquires a continuous volume of projection data instead of discrete isolated slices.",
      "Table motion is intermittent and stepwise in axial and continuous and simultaneous with rotation in helical; scan speed is much faster for large volumes in helical, and the data are a continuous volumetric dataset with flexible overlapping or reformatted slices.",
      "Clinically, faster breath-holds reduce respiratory motion and misregistration in chest, abdomen and pelvis, optimised contrast timing hits peak arterial or portal venous phase precisely, and continuous z-axis sampling supports high-quality MPR and 3D volume rendering.",
      "Pitch in single-slice CT is table travel per 360-degree rotation divided by the slice thickness (collimated beam width), a unitless ratio: 15 mm of travel with a 10 mm beam gives a pitch of 1.5.",
      "Pitch below 1 is overlapping, with more overlapping dose and a longer scan time, used when finer z-axis detail is wanted; pitch equal to 1 is contiguous, the table advancing exactly one beam width per rotation; pitch above 1 is stretched, faster coverage and lower dose per slice at the cost of gaps if uninterpolated.",
      "In multislice CT the collimated beam width spans several detector rows, N times the row thickness, and the standard IEC beam pitch is table travel per 360 degrees divided by the total collimated beam width, which keeps pitch consistent across different row selections.",
      "For a fixed rotation time and collimation a higher pitch raises table speed, which shortens scan time or extends coverage within one breath-hold, but very high pitch increases effective slice thickness and can reduce z-axis resolution or introduce helical artifacts.",
      "Illustratively, scan time is proportional to 1 divided by pitch."
    ],
    n: [
      ["1.5", "pitch for 15 mm table travel with a 10 mm beam"],
      ["1", "pitch = contiguous scanning"],
      ["below 1", "overlapping: more dose, longer scan"],
      ["above 1", "stretched: faster, lower dose per slice, gaps if uninterpolated"],
      ["N x row thickness", "total collimated width in multislice CT"],
      ["scan time proportional to 1/pitch", "the trade between speed and resolution"]
    ]
  }
});
