'use strict';

// ─── Data ───────────────────────────────────────────────────────────────────
const SYSTEMS = [
  { id: 'chest',    label: 'Chest',    icon: '🫁' },
  { id: 'abdomen',  label: 'Abdomen',  icon: '🫃' },
  { id: 'brain',    label: 'Brain',    icon: '🧠' },
  { id: 'spine',    label: 'Spine',    icon: '🦴' },
  { id: 'msk',      label: 'MSK',      icon: '🦴' },
  { id: 'pelvis',   label: 'Pelvis',   icon: '🩻' },
  { id: 'neck',     label: 'Neck',     icon: '🦷' },
  { id: 'breast',   label: 'Breast',   icon: '🔬' },
];

// likelihood: 'common' | 'uncommon' | 'rare' | 'cantmiss'
const FINDINGS_DB = {
  chest: {
    label: 'Chest',
    findings: [
      {
        id: 'sn_solitary_nodule', label: 'Solitary pulmonary nodule',
        ddx: [
          { dx: 'Granuloma (healed TB, histoplasma)', likelihood: 'common', feature: 'Calcification (central/laminar/popcorn), stable ≥2 years' },
          { dx: 'Carcinoid tumour', likelihood: 'common', feature: 'Central location, stippled calcification, associated post-obstructive changes' },
          { dx: 'Hamartoma', likelihood: 'common', feature: 'Popcorn calcification, fat attenuation on CT' },
          { dx: 'Primary lung carcinoma', likelihood: 'common', feature: 'Spiculated margins, upper lobe, smoking history, growth on follow-up' },
          { dx: 'Pulmonary metastasis', likelihood: 'uncommon', feature: 'Known primary, multiple lesions, lower lobe predilection' },
          { dx: 'Carcinoid (typical)', likelihood: 'uncommon', feature: 'Avid enhancement, central, younger patient' },
          { dx: 'Arteriovenous malformation (AVM)', likelihood: 'rare', feature: 'Feeding artery + draining vein, HHT' },
          { dx: 'Primary lung carcinoma', likelihood: 'cantmiss', feature: 'Any new nodule >6 mm in adult — follow Fleischner or Lung-RADS' },
        ]
      },
      {
        id: 'cn_cavitating_nodule', label: 'Cavitating lung lesion',
        ddx: [
          { dx: 'Lung abscess', likelihood: 'common', feature: 'Thick irregular wall, air-fluid level, aspiration history' },
          { dx: 'Squamous cell carcinoma', likelihood: 'common', feature: 'Thick irregular wall, no fever, smoker' },
          { dx: 'Tuberculosis (post-primary)', likelihood: 'common', feature: 'Upper lobe, tree-in-bud, satellite nodules' },
          { dx: 'Septic emboli', likelihood: 'uncommon', feature: 'Multiple peripheral nodules/cavities, IV drug use, bacteraemia' },
          { dx: 'Granulomatosis with polyangiitis (GPA)', likelihood: 'uncommon', feature: 'Bilateral nodules/cavities, sinusitis, haematuria, +ANCA' },
          { dx: 'Coccidioidomycosis / endemic fungi', likelihood: 'uncommon', feature: 'Travel to endemic area (southwest USA, Ohio Valley)' },
          { dx: 'Invasive aspergillosis', likelihood: 'rare', feature: 'Neutropenic patient, halo sign, air crescent' },
          { dx: 'Squamous cell carcinoma', likelihood: 'cantmiss', feature: 'Thick irregular wall without fever — malignancy until proven otherwise' },
        ]
      },
      {
        id: 'ggo', label: 'Ground-glass opacity (GGO)',
        ddx: [
          { dx: 'Pneumonia (atypical — viral, PCP)', likelihood: 'common', feature: 'Clinical infection, bilateral, acute onset' },
          { dx: 'Pulmonary oedema (acute)', likelihood: 'common', feature: 'Perihilar/dependent, cardiomegaly, rapid change' },
          { dx: 'Organising pneumonia (COP)', likelihood: 'common', feature: 'Peribronchovascular/subpleural, reversed halo, steroid responsive' },
          { dx: 'Hypersensitivity pneumonitis', likelihood: 'uncommon', feature: 'Centrilobular nodules, mosaic attenuation, exposure history' },
          { dx: 'DIP / respiratory bronchiolitis ILD', likelihood: 'uncommon', feature: 'Smoker, lower lobe GGO, centrilobular nodules' },
          { dx: 'Adenocarcinoma in situ / MIA / lepidic growth', likelihood: 'uncommon', feature: 'Persistent pure GGO nodule >6 mm, non-resolving' },
          { dx: 'Alveolar proteinosis (PAP)', likelihood: 'rare', feature: 'Crazy-paving, bilateral, no infection' },
          { dx: 'Adenocarcinoma (persistent GGO nodule)', likelihood: 'cantmiss', feature: 'Any persistent GGO >6 mm — follow as per Fleischner subsolid guidelines' },
        ]
      },
      {
        id: 'pleural_effusion', label: 'Pleural effusion',
        ddx: [
          { dx: 'Cardiac failure (transudate)', likelihood: 'common', feature: 'Bilateral, cardiomegaly, Kerley B lines, responds to diuresis' },
          { dx: 'Parapneumonic effusion / empyema', likelihood: 'common', feature: 'Unilateral, fever, loculated, split pleura sign on CT' },
          { dx: 'Malignant effusion', likelihood: 'common', feature: 'Large, unilateral, mediastinal shift, pleural nodules, known cancer' },
          { dx: 'Hypoalbuminaemia (hepatic/renal)', likelihood: 'common', feature: 'Bilateral transudate, anasarca, low albumin' },
          { dx: 'Pulmonary embolism', likelihood: 'uncommon', feature: 'Small, unilateral, Hampton\'s hump, clinical risk' },
          { dx: 'Mesothelioma', likelihood: 'uncommon', feature: 'Unilateral, large, pleural thickening/nodules, asbestos exposure' },
          { dx: 'Chylothorax', likelihood: 'rare', feature: 'Milky fluid, triglycerides >110 mg/dL, thoracic duct injury' },
          { dx: 'Mesothelioma / malignant effusion', likelihood: 'cantmiss', feature: 'Always sample unexplained pleural effusion for cytology' },
        ]
      },
      {
        id: 'mediastinal_mass', label: 'Anterior mediastinal mass',
        ddx: [
          { dx: 'Thymoma', likelihood: 'common', feature: 'Anterior mediastinum, middle-aged adult, may have myasthenia gravis' },
          { dx: 'Thymic carcinoma', likelihood: 'common', feature: 'Aggressive, infiltrative margins, lymphadenopathy' },
          { dx: 'Lymphoma (Hodgkin)', likelihood: 'common', feature: 'Young adult, B symptoms, bulky adenopathy, mediastinal widening' },
          { dx: 'Germ cell tumour (teratoma)', likelihood: 'uncommon', feature: 'Young male, fat/calcification/soft tissue on CT, elevated AFP/βhCG' },
          { dx: 'Thyroid goitre (retrosternal)', likelihood: 'uncommon', feature: 'Connected to thyroid, calcification, tracheal deviation' },
          { dx: 'Liposarcoma', likelihood: 'rare', feature: 'Heterogeneous fat-containing mass' },
          { dx: 'Lymphoma', likelihood: 'cantmiss', feature: 'Anterior mediastinal mass in young adult — exclude lymphoma (4 Ts: Thymoma, Teratoma, Thyroid, Terrible lymphoma)' },
        ]
      },
      {
        id: 'bilateral_diffuse', label: 'Bilateral diffuse infiltrates',
        ddx: [
          { dx: 'ARDS / DAD', likelihood: 'common', feature: 'ICU patient, acute onset, bilateral, no cardiomegaly, low PCWP' },
          { dx: 'Pulmonary oedema (cardiogenic)', likelihood: 'common', feature: 'Cardiomegaly, perihilar, upper lobe diversion, rapid change' },
          { dx: 'Bilateral pneumonia (viral — COVID, flu)', likelihood: 'common', feature: 'GGO + consolidation, bilateral, acute febrile illness' },
          { dx: 'Hypersensitivity pneumonitis (acute)', likelihood: 'uncommon', feature: 'Exposure history, centrilobular nodules, mosaic pattern' },
          { dx: 'Diffuse alveolar haemorrhage', likelihood: 'uncommon', feature: 'Haemoptysis, anaemia, vasculitis, anti-GBM disease' },
          { dx: 'Lymphangitis carcinomatosa', likelihood: 'uncommon', feature: 'Kerley B lines, septal thickening, known primary cancer' },
        ]
      },
    ]
  },

  abdomen: {
    label: 'Abdomen',
    findings: [
      {
        id: 'liver_mass', label: 'Hepatic mass / lesion',
        ddx: [
          { dx: 'Hepatic haemangioma', likelihood: 'common', feature: 'Peripheral nodular enhancement, fill-in on delayed, very common incidental' },
          { dx: 'Simple hepatic cyst', likelihood: 'common', feature: 'Smooth, thin-walled, water density, no enhancement' },
          { dx: 'FNH (focal nodular hyperplasia)', likelihood: 'common', feature: 'Young woman, central scar, marked arterial enhancement, no washout' },
          { dx: 'Hepatocellular carcinoma (HCC)', likelihood: 'common', feature: 'Cirrhosis, arterial enhancement + washout + capsule (LI-RADS 5)' },
          { dx: 'Hepatic adenoma', likelihood: 'uncommon', feature: 'Young woman, OCP use, intralesional fat, haemorrhage risk' },
          { dx: 'Metastasis', likelihood: 'uncommon', feature: 'Known primary, multiple lesions, peripheral washout, rim enhancement' },
          { dx: 'Cholangiocarcinoma (intrahepatic)', likelihood: 'uncommon', feature: 'Biliary obstruction, capsular retraction, delayed enhancement' },
          { dx: 'HCC', likelihood: 'cantmiss', feature: 'In cirrhotic liver, arterial enhancing lesion with washout = LI-RADS 5 — treat as HCC' },
        ]
      },
      {
        id: 'pancreatic_mass', label: 'Pancreatic mass',
        ddx: [
          { dx: 'Pancreatic ductal adenocarcinoma', likelihood: 'common', feature: 'Hypoenhancing, double duct sign, vascular involvement, weight loss' },
          { dx: 'IPMN (intraductal papillary mucinous neoplasm)', likelihood: 'common', feature: 'Main duct or branch duct dilatation, may have mural nodule' },
          { dx: 'Serous cystadenoma', likelihood: 'uncommon', feature: 'Microcystic, central scar/calcification, middle-aged woman, benign' },
          { dx: 'Mucinous cystic neoplasm (MCN)', likelihood: 'uncommon', feature: 'Macrocystic, young woman, body/tail, peripheral calcification, premalignant' },
          { dx: 'Solid pseudopapillary tumour (SPT)', likelihood: 'uncommon', feature: 'Young woman, large mixed solid/cystic, haemorrhage' },
          { dx: 'Pancreatic neuroendocrine tumour (PNET)', likelihood: 'uncommon', feature: 'Arterially enhancing, may be isodense, MEN-1 association' },
          { dx: 'Autoimmune pancreatitis', likelihood: 'rare', feature: 'Sausage-shaped pancreas, capsule-like rim, steroid responsive, IgG4' },
          { dx: 'Pancreatic ductal adenocarcinoma', likelihood: 'cantmiss', feature: 'Any hypoenhancing pancreatic mass in adult — PDAC until proven otherwise' },
        ]
      },
      {
        id: 'renal_mass', label: 'Renal mass / lesion',
        ddx: [
          { dx: 'Simple renal cyst (Bosniak I)', likelihood: 'common', feature: 'Water density, no wall/septa/enhancement, very common incidental' },
          { dx: 'Renal cell carcinoma (clear cell)', likelihood: 'common', feature: 'Heterogeneous enhancement, washout, arterially enhancing, solid' },
          { dx: 'Angiomyolipoma (AML)', likelihood: 'common', feature: 'Macroscopic fat (< −10 HU), associated with TSC, haemorrhage risk if >4 cm' },
          { dx: 'Oncocytoma', likelihood: 'uncommon', feature: 'Central scar, homogeneous enhancement, cannot be distinguished from RCC without histology' },
          { dx: 'Transitional cell carcinoma (TCC)', likelihood: 'uncommon', feature: 'Central/pelvicalyceal location, infiltrative, not a cortical mass' },
          { dx: 'Lymphoma', likelihood: 'rare', feature: 'Bilateral, retroperitoneal adenopathy, homogeneously enhancing' },
          { dx: 'Renal cell carcinoma', likelihood: 'cantmiss', feature: 'Any solid enhancing renal mass (>20 HU enhancement) requires urological referral' },
        ]
      },
      {
        id: 'adrenal_mass', label: 'Adrenal incidentaloma',
        ddx: [
          { dx: 'Adrenal adenoma (lipid-rich)', likelihood: 'common', feature: '<10 HU on unenhanced CT, >60% washout on APW' },
          { dx: 'Adrenal adenoma (lipid-poor)', likelihood: 'common', feature: '10–30 HU unenhanced, washout >40% RPW' },
          { dx: 'Myelolipoma', likelihood: 'common', feature: 'Macroscopic fat, heterogeneous, large, benign' },
          { dx: 'Adrenal cyst', likelihood: 'uncommon', feature: 'Water density, no enhancement, smooth thin wall' },
          { dx: 'Pheochromocytoma', likelihood: 'uncommon', feature: 'Marked enhancement, biochemical screen (+), paraganglioma family' },
          { dx: 'Adrenal metastasis', likelihood: 'uncommon', feature: 'Known primary, bilateral, no washout, grows on follow-up' },
          { dx: 'Adrenocortical carcinoma (ACC)', likelihood: 'rare', feature: '>4 cm, heterogeneous, local invasion, hormonal excess' },
          { dx: 'Pheochromocytoma', likelihood: 'cantmiss', feature: 'All adrenal lesions need biochemical exclusion of phaeochromocytoma before intervention' },
        ]
      },
      {
        id: 'bowel_thickening', label: 'Bowel wall thickening',
        ddx: [
          { dx: 'Crohn\'s disease', likelihood: 'common', feature: 'Terminal ileum, mural stratification, mesenteric fat stranding, comb sign' },
          { dx: 'Colorectal carcinoma', likelihood: 'common', feature: 'Asymmetric, short-segment, "shouldering," lymphadenopathy' },
          { dx: 'Ischaemic colitis', likelihood: 'common', feature: 'Watershed zones, thumbprinting, elderly/post-aortic surgery' },
          { dx: 'Ulcerative colitis', likelihood: 'common', feature: 'Continuous from rectum, mucosal, lead pipe colon (chronic)' },
          { dx: 'Infectious colitis', likelihood: 'common', feature: 'Acute, often pancolitis, fever, diarrhoea, stool culture +' },
          { dx: 'Lymphoma (bowel)', likelihood: 'uncommon', feature: 'Circumferential, no obstruction, aneurysmal dilatation, mesenteric nodes' },
          { dx: 'Radiation enteritis', likelihood: 'uncommon', feature: 'Within radiation field, mural thickening, stricture' },
          { dx: 'Colorectal carcinoma', likelihood: 'cantmiss', feature: 'Short asymmetric segment thickening in adult — colonoscopy/biopsy required' },
        ]
      },
    ]
  },

  brain: {
    label: 'Brain',
    findings: [
      {
        id: 'ring_enhancing_brain', label: 'Ring-enhancing lesion',
        ddx: [
          { dx: 'Brain metastasis', likelihood: 'common', feature: 'Multiple, grey-white junction, known primary, no restricted diffusion' },
          { dx: 'Brain abscess', likelihood: 'common', feature: 'Restricted diffusion centrally (DWI bright), thin smooth wall, fever' },
          { dx: 'Glioblastoma (GBM)', likelihood: 'common', feature: 'Irregular thick ring, central necrosis, crosses corpus callosum, heterogeneous' },
          { dx: 'Tumefactive MS', likelihood: 'uncommon', feature: 'Incomplete ring opening toward white matter, young woman, DWI rim' },
          { dx: 'Subacute infarct', likelihood: 'uncommon', feature: 'Gyral enhancement, fits vascular territory, DWI positive' },
          { dx: 'CNS lymphoma', likelihood: 'uncommon', feature: 'Periventricular, homogeneous (AIDS: ring-enhancing), immunosuppressed' },
          { dx: 'Cerebral toxoplasmosis', likelihood: 'rare', feature: 'AIDS (CD4 <100), multiple, basal ganglia, eccentric target sign, Toxoplasma IgG +' },
          { dx: 'Brain abscess', likelihood: 'cantmiss', feature: 'Fever + ring-enhancing lesion = abscess until proven otherwise — DWI is key' },
        ]
      },
      {
        id: 'pvwm_lesions', label: 'Periventricular white matter lesions',
        ddx: [
          { dx: 'Multiple sclerosis (MS)', likelihood: 'common', feature: 'Dawson fingers (sagittal FLAIR), juxtacortical, infratentorial, spinal cord' },
          { dx: 'Microvascular ischaemic disease', likelihood: 'common', feature: 'Deep white matter, elderly, cardiovascular risk, confluent' },
          { dx: 'ADEM (acute disseminated encephalomyelitis)', likelihood: 'uncommon', feature: 'Monophasic, post-infection/vaccine, deep grey matter, children' },
          { dx: 'Migraine-related white matter changes', likelihood: 'uncommon', feature: 'Subcortical, non-confluent, no enhancement, young female migraineur' },
          { dx: 'CADASIL', likelihood: 'rare', feature: 'Anterior temporal lobe involvement (characteristic), family history, NOTCH3 mutation' },
          { dx: 'CNS vasculitis', likelihood: 'rare', feature: 'Multifocal strokes different ages, leptomeningeal enhancement, CSF pleocytosis' },
          { dx: 'MS', likelihood: 'cantmiss', feature: 'Periventricular lesions perpendicular to ventricles (Dawson fingers) in young adult — consider MS; refer to neurology' },
        ]
      },
      {
        id: 'extra_axial_mass', label: 'Extra-axial mass',
        ddx: [
          { dx: 'Meningioma', likelihood: 'common', feature: 'Dural attachment, dural tail, homogeneous, WHO grade I, any age' },
          { dx: 'Schwannoma (vestibular)', likelihood: 'common', feature: 'CPA-IAC, enhancing, T2 bright, unilateral sensorineural hearing loss' },
          { dx: 'Epidermoid cyst', likelihood: 'uncommon', feature: 'CPA, follows CSF but DWI bright (restricted), frondlike/cauliflower' },
          { dx: 'Subdural empyema', likelihood: 'uncommon', feature: 'Crescent over hemisphere, DWI bright, fever, meningitis' },
          { dx: 'Dural metastasis', likelihood: 'uncommon', feature: 'Known primary, multiple, irregular enhancement, may mimic meningioma' },
          { dx: 'Primary CNS lymphoma (dural)', likelihood: 'rare', feature: 'Homogeneous enhancement, periventricular or dural, immunosuppression' },
          { dx: 'Meningioma grade II/III', likelihood: 'cantmiss', feature: 'Atypical features (heterogeneity, brain invasion, rapid growth) = higher grade; needs postoperative RT' },
        ]
      },
      {
        id: 'haemorrhage', label: 'Intracranial haemorrhage',
        ddx: [
          { dx: 'Hypertensive haemorrhage', likelihood: 'common', feature: 'Basal ganglia/thalamus/pons/cerebellum, elderly hypertensive' },
          { dx: 'Haemorrhagic transformation of ischaemic stroke', likelihood: 'common', feature: 'Within vascular territory, gyral or petechial, follows ischaemia' },
          { dx: 'AVM (arteriovenous malformation)', likelihood: 'common', feature: 'Young patient, no hypertension, tangle of vessels, serpentine flow voids on MRI' },
          { dx: 'Amyloid angiopathy (CAA)', likelihood: 'common', feature: 'Lobar haemorrhage, elderly, multiple microbleeds on SWI cortical/subcortical' },
          { dx: 'Aneurysmal rupture (SAH)', likelihood: 'uncommon', feature: 'Subarachnoid distribution, thunderclap headache, Fisher scale' },
          { dx: 'Haemorrhagic metastasis', likelihood: 'uncommon', feature: 'Known primary (melanoma, RCC, choriocarcinoma, thyroid), multiple' },
          { dx: 'Cavernous malformation', likelihood: 'uncommon', feature: 'Popcorn lesion with haemosiderin ring on SWI, no AVM nidus' },
          { dx: 'AVM', likelihood: 'cantmiss', feature: 'ICH in young adult — always look for underlying vascular malformation (CTA/MRA)' },
        ]
      },
    ]
  },

  spine: {
    label: 'Spine',
    findings: [
      {
        id: 'vertebral_fracture', label: 'Vertebral compression fracture',
        ddx: [
          { dx: 'Osteoporotic fracture', likelihood: 'common', feature: 'Elderly female, multiple levels, anterior wedge, no pedicle involvement' },
          { dx: 'Malignant fracture (metastasis)', likelihood: 'common', feature: 'Pedicle destruction, posterior cortex involvement, abnormal signal throughout, epidural extension' },
          { dx: 'Multiple myeloma', likelihood: 'uncommon', feature: 'Multiple levels, punched-out lesions, diffuse T1 hypointensity, Bence Jones protein' },
          { dx: 'Traumatic fracture', likelihood: 'common', feature: 'History of trauma, single level, retropulsion, posterior element injury' },
          { dx: 'Pathological fracture (non-metastatic)', likelihood: 'rare', feature: 'Haemangioma (corduroy pattern), Paget\'s, infection' },
          { dx: 'Malignant fracture', likelihood: 'cantmiss', feature: 'Pedicle involvement or abnormal marrow signal on MRI → malignancy until proven otherwise; biopsy if no known primary' },
        ]
      },
      {
        id: 'cord_signal', label: 'Spinal cord signal abnormality',
        ddx: [
          { dx: 'Multiple sclerosis (cord lesion)', likelihood: 'common', feature: '<2 vertebral segments, peripheral (not central), partial cord, <50% cross section' },
          { dx: 'Cord ischaemia / infarct', likelihood: 'common', feature: 'Pencil-like T2, anterior cord distribution, DWI positive, sudden onset' },
          { dx: 'NMOSD (neuromyelitis optica spectrum)', likelihood: 'uncommon', feature: '≥3 vertebral segments (LETM), central, AQP4 antibody +, area postrema involvement' },
          { dx: 'Transverse myelitis (idiopathic/infectious)', likelihood: 'uncommon', feature: 'Acute onset, central cord, CSF pleocytosis, preceding viral illness' },
          { dx: 'Spinal cord compression (spondylotic)', likelihood: 'common', feature: 'Focal myelopathy at disc level, T2 "snake eye" pattern (chronic ischaemia)' },
          { dx: 'NMOSD', likelihood: 'cantmiss', feature: 'Long segment (≥3 levels) central cord T2 lesion — check AQP4-IgG; treatment differs from MS' },
        ]
      },
    ]
  },

  msk: {
    label: 'MSK',
    findings: [
      {
        id: 'bone_lesion', label: 'Aggressive bone lesion',
        ddx: [
          { dx: 'Osteosarcoma', likelihood: 'common', feature: '2nd decade, distal femur/proximal tibia, sunburst, Codman triangle, osteoid matrix' },
          { dx: 'Ewing sarcoma', likelihood: 'common', feature: '1st–2nd decade, diaphysis/flat bones, permeative, onion skin, no matrix' },
          { dx: 'Metastasis (bone)', likelihood: 'common', feature: '>40 years, multiple, axial skeleton, known primary (breast, lung, prostate, kidney, thyroid)' },
          { dx: 'Multiple myeloma', likelihood: 'common', feature: '>50 years, punched-out lytic, axial skeleton, diffuse osteopenia' },
          { dx: 'Lymphoma', likelihood: 'uncommon', feature: 'Permeative lysis, soft tissue mass disproportionately large, any age' },
          { dx: 'Chondrosarcoma', likelihood: 'uncommon', feature: '4th–6th decade, rings and arcs calcification, expansile, endosteal scalloping' },
          { dx: 'Osteosarcoma / Ewing sarcoma', likelihood: 'cantmiss', feature: 'Any aggressive bone lesion in a child/young adult — MRI before biopsy; ortho-oncology referral' },
        ]
      },
      {
        id: 'joint_effusion', label: 'Joint effusion / arthropathy',
        ddx: [
          { dx: 'Osteoarthritis', likelihood: 'common', feature: 'Joint space narrowing, osteophytes, subchondral sclerosis/cysts, no erosions' },
          { dx: 'Rheumatoid arthritis', likelihood: 'common', feature: 'Symmetric, PIP/MCP, periarticular osteopenia, marginal erosions, no osteophytes' },
          { dx: 'Septic arthritis', likelihood: 'common', feature: 'Monoarticular, fever, rapid joint destruction, elevated inflammatory markers' },
          { dx: 'Gout', likelihood: 'common', feature: 'Punched-out erosions with overhanging edges, first MTP, tophi, hyperuricaemia' },
          { dx: 'Psoriatic arthritis', likelihood: 'uncommon', feature: 'DIP involvement, pencil-in-cup, "ray" pattern, skin/nail changes' },
          { dx: 'Pigmented villonodular synovitis (PVNS)', likelihood: 'rare', feature: 'Large joint, bloody effusion, low signal synovial proliferation on MRI (haemosiderin)' },
          { dx: 'Septic arthritis', likelihood: 'cantmiss', feature: 'Monoarticular effusion with fever = septic arthritis until proven otherwise; urgent aspiration and culture' },
        ]
      },
    ]
  },

  pelvis: {
    label: 'Pelvis',
    findings: [
      {
        id: 'ovarian_mass', label: 'Ovarian / adnexal mass',
        ddx: [
          { dx: 'Ovarian cyst (functional)', likelihood: 'common', feature: 'Simple cyst <5 cm in premenopausal woman, resolves on follow-up' },
          { dx: 'Endometrioma ("chocolate cyst")', likelihood: 'common', feature: 'Homogeneous low-level echoes on US, T1 bright/T2 dark (shading) on MRI' },
          { dx: 'Dermoid (mature teratoma)', likelihood: 'common', feature: 'Fat/calcification/hair/teeth on CT/MRI, mixed echogenicity on US, young woman' },
          { dx: 'Serous cystadenoma', likelihood: 'common', feature: 'Unilocular cyst, thin wall, no solid components' },
          { dx: 'Mucinous cystadenoma', likelihood: 'uncommon', feature: 'Multiloculated, locules of varying signal, large' },
          { dx: 'Epithelial ovarian carcinoma', likelihood: 'uncommon', feature: 'Solid components, thick septa (>3 mm), bilaterality, ascites, peritoneal deposits, CA-125 elevated' },
          { dx: 'Ovarian carcinoma', likelihood: 'cantmiss', feature: 'Any adnexal mass with solid components, thick septa, or ascites in a postmenopausal woman — urgent gynaecological oncology referral' },
        ]
      },
      {
        id: 'prostate_lesion', label: 'Prostate lesion / PI-RADS ≥3',
        ddx: [
          { dx: 'Prostate adenocarcinoma (peripheral zone)', likelihood: 'common', feature: 'T2 hypointense, restricted diffusion (DWI/ADC), may enhance' },
          { dx: 'Prostatitis / inflammation', likelihood: 'common', feature: 'Diffuse or patchy T2 low signal, may have restricted diffusion, correlate with PSA history' },
          { dx: 'BPH nodule (transition zone)', likelihood: 'common', feature: 'Heterogeneous, encapsulated, "organized chaos" on T2' },
          { dx: 'Prostate carcinoma (TZ)', likelihood: 'uncommon', feature: 'Lenticular/water-drop shaped, homogeneous low T2, erases borders, restricted diffusion' },
          { dx: 'Prostate carcinoma', likelihood: 'cantmiss', feature: 'PI-RADS 4–5 lesion — clinically significant cancer likely; discuss MRI-targeted biopsy' },
        ]
      },
    ]
  },

  neck: {
    label: 'Neck',
    findings: [
      {
        id: 'neck_mass', label: 'Neck mass',
        ddx: [
          { dx: 'Reactive cervical lymphadenopathy', likelihood: 'common', feature: 'Oval, fatty hilum, tender, <1 cm short axis, upper cervical chain' },
          { dx: 'Thyroid nodule / goitre', likelihood: 'common', feature: 'Arises from thyroid, moves with swallowing, TIRADS assessment' },
          { dx: 'Branchial cleft cyst', likelihood: 'common', feature: 'Young adult, lateral neck, cystic, along anterior SCM, Waldeyer\'s ring' },
          { dx: 'Squamous cell carcinoma (nodal metastasis)', likelihood: 'common', feature: 'Round node, central necrosis, >1 cm, known or unknown primary' },
          { dx: 'Lymphoma (cervical)', likelihood: 'uncommon', feature: 'Young adult, multiple nodes, B symptoms, homogeneous, no necrosis' },
          { dx: 'Thyroglossal duct cyst', likelihood: 'uncommon', feature: 'Midline, embedded in strap muscles, moves with tongue protrusion' },
          { dx: 'Squamous cell carcinoma nodal metastasis', likelihood: 'cantmiss', feature: 'Any solid or necrotic cervical node without clear benign cause — look for primary (PET-CT, endoscopy)' },
        ]
      },
      {
        id: 'thyroid_nodule', label: 'Thyroid nodule',
        ddx: [
          { dx: 'Colloid nodule / adenomatous hyperplasia', likelihood: 'common', feature: 'Mixed echogenicity, comet-tail artefact, large cystic component' },
          { dx: 'Follicular adenoma', likelihood: 'common', feature: 'Solid, hypoechoic, halo, difficult to distinguish from carcinoma on US alone' },
          { dx: 'Papillary thyroid carcinoma', likelihood: 'common', feature: 'Hypoechoic, microcalcifications, irregular margins, taller-than-wide, abnormal nodes' },
          { dx: 'Multinodular goitre', likelihood: 'common', feature: 'Multiple nodules, substernal extension, airway displacement' },
          { dx: 'Follicular carcinoma', likelihood: 'uncommon', feature: 'Solitary, cannot distinguish from adenoma without surgery (capsular/vascular invasion)' },
          { dx: 'Medullary thyroid carcinoma', likelihood: 'rare', feature: 'Hypoechoic, calcification, elevated calcitonin, MEN-2 association' },
          { dx: 'Papillary thyroid carcinoma', likelihood: 'cantmiss', feature: 'Any TI-RADS 4–5 nodule → FNA as per ACR TI-RADS size thresholds' },
        ]
      },
    ]
  },

  breast: {
    label: 'Breast',
    findings: [
      {
        id: 'breast_mass', label: 'Breast mass',
        ddx: [
          { dx: 'Fibroadenoma', likelihood: 'common', feature: 'Young woman, oval, circumscribed, hypoechoic, wider-than-tall, calcifies with age (BI-RADS 3)' },
          { dx: 'Breast carcinoma (invasive ductal)', likelihood: 'common', feature: 'Irregular/spiculated, hypoechoic, taller-than-wide, posterior shadowing, microlobulated (BI-RADS 4–5)' },
          { dx: 'Cyst (simple)', likelihood: 'common', feature: 'Anechoic, thin wall, posterior enhancement, no internal flow' },
          { dx: 'Phyllodes tumour', likelihood: 'uncommon', feature: 'Large rapidly growing mass, lobulated, cystic clefts, ±heterogeneous' },
          { dx: 'Fat necrosis', likelihood: 'uncommon', feature: 'History of trauma/surgery, oil cyst, dystrophic calcification, can mimic carcinoma' },
          { dx: 'Mucinous carcinoma', likelihood: 'uncommon', feature: 'Circumscribed, T2 bright MRI (mucin), elderly woman, lower grade' },
          { dx: 'Breast carcinoma', likelihood: 'cantmiss', feature: 'Any BI-RADS 4–5 lesion or suspicious lymphadenopathy → tissue sampling required' },
        ]
      },
    ]
  },
};

// ─── State ──────────────────────────────────────────────────────────────────
let currentSystem = null;
let selectedFindings = new Set();
let dxModal;

document.addEventListener('DOMContentLoaded', () => {
  dxModal = new bootstrap.Modal(document.getElementById('dxModal'));
  renderSystemGrid();
});

// ─── System Grid ────────────────────────────────────────────────────────────
function renderSystemGrid() {
  document.getElementById('systemGrid').innerHTML = SYSTEMS.map(s => `
    <div class="col-6">
      <button class="system-btn" data-id="${s.id}" onclick="selectSystem('${s.id}')">
        <span class="sys-icon">${s.icon}</span>
        <div style="font-size:0.82rem;font-weight:600">${s.label}</div>
      </button>
    </div>
  `).join('');
}

function selectSystem(id) {
  currentSystem = id;
  selectedFindings.clear();
  document.querySelectorAll('.system-btn').forEach(b => b.classList.toggle('active', b.dataset.id === id));
  renderFindings();
  updateDDx();
}

// ─── Findings ────────────────────────────────────────────────────────────────
function renderFindings(query = '') {
  if (!currentSystem) return;
  const sys = FINDINGS_DB[currentSystem];
  if (!sys) return;
  const q = query.toLowerCase();
  const filtered = sys.findings.filter(f => !q || f.label.toLowerCase().includes(q));

  document.getElementById('findingsList').innerHTML = filtered.length ? filtered.map(f => `
    <div class="finding-chip ${selectedFindings.has(f.id) ? 'selected' : ''}" onclick="toggleFinding('${f.id}')">
      <input type="checkbox" ${selectedFindings.has(f.id) ? 'checked' : ''} onclick="event.stopPropagation()">
      <span style="font-size:0.88rem">${f.label}</span>
    </div>
  `).join('') : `<div class="text-muted small text-center py-3">No findings match</div>`;

  document.getElementById('selectedCount').textContent = selectedFindings.size;
}

function toggleFinding(id) {
  if (selectedFindings.has(id)) selectedFindings.delete(id);
  else selectedFindings.add(id);
  renderFindings(document.getElementById('findingSearch').value);
  updateDDx();
}

function filterFindings() {
  renderFindings(document.getElementById('findingSearch').value);
}

function clearFindings() {
  selectedFindings.clear();
  renderFindings();
  updateDDx();
}

// ─── DDx Builder ─────────────────────────────────────────────────────────────
function updateDDx() {
  const container = document.getElementById('ddxResults');
  if (!currentSystem || selectedFindings.size === 0) {
    container.innerHTML = `<div class="empty-ddx"><i class="bi bi-clipboard2-pulse fs-3 d-block mb-2"></i>Select findings to generate differential</div>`;
    return;
  }

  const sys = FINDINGS_DB[currentSystem];
  const selectedFindingObjs = sys.findings.filter(f => selectedFindings.has(f.id));

  // Aggregate all diagnoses across selected findings
  const dxMap = {};
  selectedFindingObjs.forEach(f => {
    f.ddx.forEach(d => {
      const key = d.dx;
      if (!dxMap[key]) {
        dxMap[key] = { dx: d.dx, likelihood: d.likelihood, features: [], score: 0 };
      }
      dxMap[key].features.push(d.feature);
      // Score by likelihood
      const scores = { cantmiss: 100, common: 4, uncommon: 2, rare: 1 };
      dxMap[key].score += scores[d.likelihood] || 0;
      // Escalate to cantmiss if any finding marks it so
      if (d.likelihood === 'cantmiss') dxMap[key].likelihood = 'cantmiss';
    });
  });

  const all = Object.values(dxMap).sort((a, b) => {
    const order = { cantmiss: 0, common: 1, uncommon: 2, rare: 3 };
    return (order[a.likelihood] - order[b.likelihood]) || (b.score - a.score);
  });

  const cantMiss = all.filter(d => d.likelihood === 'cantmiss');
  const rest = all.filter(d => d.likelihood !== 'cantmiss');

  let html = '';

  if (cantMiss.length) {
    html += `<div class="cant-miss-banner mb-3">
      <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-2"></i>Can't Miss Diagnoses</div>
      ${cantMiss.map(d => `<div class="d-flex align-items-start gap-2 mb-1">
        <span>⚠️</span>
        <div>
          <span class="fw-semibold">${d.dx}</span>
          ${d.features.map(f => `<div style="font-size:0.8rem;opacity:0.85">• ${f}</div>`).join('')}
        </div>
      </div>`).join('')}
    </div>`;
  }

  html += `<div class="result-header mb-3">
    <div class="d-flex justify-content-between">
      <div class="fw-bold"><i class="bi bi-list-ul me-2"></i>Differential Diagnosis</div>
      <div class="small opacity-75">${rest.length} diagnoses | ${selectedFindings.size} finding${selectedFindings.size !== 1 ? 's' : ''}</div>
    </div>
  </div>`;

  const groups = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare' };
  ['common', 'uncommon', 'rare'].forEach(lk => {
    const items = rest.filter(d => d.likelihood === lk);
    if (!items.length) return;
    html += `<div class="mb-2">
      <div class="text-muted mb-1" style="font-size:0.75rem;font-weight:600;letter-spacing:.06em">${groups[lk].toUpperCase()}</div>
      ${items.map(d => `
        <div class="ddx-row ddx-${lk}">
          <div class="likelihood-dot dot-${lk}"></div>
          <div class="flex-grow-1">
            <div class="fw-semibold" style="font-size:0.92rem">${d.dx}</div>
            ${d.features.map(f => `<div class="text-muted" style="font-size:0.78rem">• ${f}</div>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>`;
  });

  container.innerHTML = html;
}
