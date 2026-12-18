import type { CareerRecord } from '@/src/types/career';

export const CAREERS_LIBRARY: CareerRecord[] = [
  {
    id: 'software-ai-builder',
    titleEn: 'Software & AI Systems Builder',
    titleTe: 'సాఫ్ట్‌వేర్ & AI సిస్టమ్స్ నిర్మాత',
    category: 'Technology',
    categoryTe: 'టెక్నాలజీ',
    summaryEn:
      'Designs, writes, tests, and maintains software applications, web tools, and responsible AI utilities that solve everyday problems in education, health, and industry.',
    summaryTe:
      'విద్య, ఆరోగ్యం మరియు పరిశ్రమల్లోని సమస్యలను పరిష్కరించే సాఫ్ట్‌వేర్ యాప్‌లు, వెబ్ టూల్స్ మరియు బాధ్యతాయుత AI వ్యవస్థలను రూపొందించి నిర్వహిస్తారు.',
    responsibilitiesEn: [
      'Break complex user problems into clear logical steps and algorithms',
      'Write, debug, and test clean software code with team members',
      'Ensure digital tools are accessible, private, and safe for users',
    ],
    responsibilitiesTe: [
      'సమస్యలను స్పష్టమైన తార్కిక దశలుగా విభజించి అల్గారిథమ్‌లు రాయడం',
      'బృందంతో కలిసి కోడ్ రాయడం, పరీక్షించడం మరియు లోపాలను సరిచేయడం',
      'వినియోగదారులకు సురక్షితంగా మరియు సులభంగా ఉండేలా టూల్స్ నిర్మించడం',
    ],
    skills: [
      { id: 'sw_1', careerId: 'software-ai-builder', skillNameEn: 'Logical & Algorithmic Thinking', skillNameTe: 'తార్కిక ఆలోచన', skillType: 'core' },
      { id: 'sw_2', careerId: 'software-ai-builder', skillNameEn: 'Python / JavaScript Programming', skillNameTe: 'పైథాన్ / జావాస్క్రిప్ట్ ప్రోగ్రామింగ్', skillType: 'core' },
      { id: 'sw_3', careerId: 'software-ai-builder', skillNameEn: 'Data Literacy & Responsible AI', skillNameTe: 'డేటా అవగాహన & బాధ్యతాయుత AI', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Mathematics', 'Computer Science', 'Physics', 'English'],
    afterClass10Paths: ['MPC', 'Polytechnic (CSE/IT)', 'Vocational IT'],
    vocationalAlternativesEn: [
      '3-year Polytechnic Diploma in Computer Engineering followed by lateral B.Tech or junior developer roles',
      'ITI COPA + NSDC Software Developer certification with portfolio projects',
    ],
    vocationalAlternativesTe: [
      '3 ఏళ్ల కంప్యూటర్ ఇంజనీరింగ్ పాలిటెక్నిక్ డిప్లొమా + లేటరల్ B.Tech',
      'ITI COPA + NSDC సాఫ్ట్‌వేర్ డెవలపర్ సర్టిఫికేషన్',
    ],
    relevantCoursesEn: ['B.Tech / B.E. in CSE or AI/Data Science', 'BCA / B.Sc. Computer Science', 'Polytechnic CSE Diploma'],
    relevantCoursesTe: ['B.Tech / B.E. (CSE / AI & డేటా సైన్స్)', 'BCA / B.Sc. కంప్యూటర్ సైన్స్', 'పాలిటెక్నిక్ CSE డిప్లొమా'],
    eligibilityNotesEn:
      'Engineering degrees typically require Class 12 with Mathematics & Physics (MPC); BCA eligibility varies across universities (some accept any stream with Math or Computer Applications). Verify state/central entrance rules.',
    eligibilityNotesTe:
      'B.Tech కు సాధారణంగా 12వ తరగతిలో MPC అవసరం; BCA అర్హత విశ్వవిద్యాలయాన్ని బట్టి మారుతుంది. అధికారిక నియమాలను ధృవీకరించండి.',
    approxDurationEn: '2 yrs (11–12) + 3–4 yrs UG (or 3 yrs Polytechnic)',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–4 ఏళ్ల డిగ్రీ (లేదా 3 ఏళ్ల పాలిటెక్నిక్)',
    resources: [
      { label: 'NCERT Computer Science', url: 'https://ncert.nic.in/' },
      { label: 'SWAYAM Computing Courses', url: 'https://swayam.gov.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://www.ncs.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 82, subject_preference: 80, logical: 90, numerical: 82, verbal: 68, creativity: 74, problem_solving: 92, work_style: 76, learning_preferences: 84 },
    interestTags: ['technology', 'coding', 'analytical', 'mpc', 'systems'],
    workStyleTags: ['independent', 'problem_solving', 'analytical', 'teamwork'],
  },
  {
    id: 'civil-infrastructure-engineer',
    titleEn: 'Civil & Sustainable Infrastructure Engineer',
    titleTe: 'సివిల్ & స్థిరమైన మౌలిక వసతుల ఇంజనీర్',
    category: 'Engineering',
    categoryTe: 'ఇంజనీరింగ్',
    summaryEn:
      'Plans and oversees safe bridges, water systems, eco-friendly schools, roads, and resilient urban/rural infrastructure.',
    summaryTe:
      'సురక్షితమైన వంతెనలు, నీటి వ్యవస్థలు, పర్యావరణ అనుకూల భవనాలు మరియు గ్రామీణ/పట్టణ మౌలిక వసతులను రూపొందిస్తారు.',
    responsibilitiesEn: [
      'Survey land, read structural blueprints, and test construction materials',
      'Design water-conservation and climate-resilient buildings',
      'Coordinate site safety and project budgets with technicians',
    ],
    responsibilitiesTe: [
      'భూమి సర్వే చేయడం, నిర్మాణ నమూనాలు చదవడం మరియు పదార్థాల నాణ్యత పరీక్షించడం',
      'నీటి సంరక్షణ మరియు పర్యావరణ అనుకూల నిర్మాణాలను డిజైన్ చేయడం',
      'సైట్ భద్రత మరియు బడ్జెట్‌ను సమన్వయం చేయడం',
    ],
    skills: [
      { id: 'ce_1', careerId: 'civil-infrastructure-engineer', skillNameEn: 'Spatial Geometry & Drafting', skillNameTe: 'స్థల గణితం & డ్రాఫ్టింగ్', skillType: 'core' },
      { id: 'ce_2', careerId: 'civil-infrastructure-engineer', skillNameEn: 'Structural Problem Solving', skillNameTe: 'నిర్మాణ సమస్య పరిష్కారం', skillType: 'core' },
      { id: 'ce_3', careerId: 'civil-infrastructure-engineer', skillNameEn: 'Green Building Principles', skillNameTe: 'గ్రీన్ బిల్డింగ్ సూత్రాలు', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Mathematics', 'Physics', 'Geography', 'Drawing'],
    afterClass10Paths: ['MPC', 'Polytechnic (Civil)', 'ITI Draftsman Civil'],
    vocationalAlternativesEn: [
      '3-year Polytechnic Diploma in Civil Engineering after Class 10',
      'ITI Draftsman (Civil) or Surveyor certification',
    ],
    vocationalAlternativesTe: [
      '10వ తరగతి తర్వాత 3 ఏళ్ల సివిల్ ఇంజనీరింగ్ పాలిటెక్నిక్ డిప్లొమా',
      'ITI డ్రాఫ్ట్స్‌మన్ (సివిల్) లేదా సర్వేయర్ కోర్సు',
    ],
    relevantCoursesEn: ['B.Tech / B.E. Civil Engineering', 'B.Arch (Architecture)', 'Diploma in Civil Engineering'],
    relevantCoursesTe: ['B.Tech / B.E. సివిల్ ఇంజనీరింగ్', 'B.Arch ఆర్కిటెక్చర్', 'సివిల్ ఇంజనీరింగ్ డిప్లొమా'],
    eligibilityNotesEn:
      'B.Tech Civil and B.Arch typically require Class 12 Mathematics & Physics; Polytechnic Civil admits after Class 10 via state entrance tests.',
    eligibilityNotesTe:
      'B.Tech/B.Arch కు ఇంటర్ MPC అవసరం; పాలిటెక్నిక్ సివిల్ 10వ తరగతి తర్వాత రాష్ట్ర పరీక్ష ద్వారా అందుబాటులో ఉంటుంది.',
    approxDurationEn: '2 yrs (11–12) + 4–5 yrs UG (or 3 yrs Diploma)',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 4–5 ఏళ్లు డిగ్రీ (లేదా 3 ఏళ్ల డిప్లొమా)',
    resources: [
      { label: 'AICTE Model Curriculum', url: 'https://www.aicte-india.org/' },
      { label: 'National Career Service', url: 'https://www.ncs.gov.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://www.aicte-india.org/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 78, subject_preference: 78, logical: 84, numerical: 86, verbal: 64, creativity: 76, problem_solving: 88, work_style: 82, learning_preferences: 85 },
    interestTags: ['engineering', 'mpc', 'practical', 'sustainability'],
    workStyleTags: ['hands_on', 'problem_solving', 'practical', 'teamwork'],
  },
  {
    id: 'biotech-science-researcher',
    titleEn: 'Pure Science & Biotechnology Researcher',
    titleTe: 'సైన్స్ & బయోటెక్నాలజీ పరిశోధకుడు',
    category: 'Science',
    categoryTe: 'విజ్ఞాన శాస్త్రం',
    summaryEn:
      'Investigates biological organisms, genetics, vaccines, sustainable materials, and fundamental physics/chemistry in laboratories and research institutes.',
    summaryTe:
      'ప్రయోగశాలలు మరియు పరిశోధనా సంస్థల్లో జీవశాస్త్రం, జన్యుశాస్త్రం, వ్యాక్సిన్లు మరియు కొత్త పదార్థాలపై పరిశోధనలు చేస్తారు.',
    responsibilitiesEn: [
      'Design controlled lab experiments and record careful observations',
      'Analyze biological or chemical samples using scientific instruments',
      'Collaborate on peer-reviewed scientific reports and discoveries',
    ],
    responsibilitiesTe: [
      'నియంత్రిత ల్యాబ్ ప్రయోగాలు రూపొందించి ఖచ్చితమైన పరిశీలనలు నమోదు చేయడం',
      'శాస్త్రీయ పరికరాలతో జీవ లేదా రసాయన నమూనాలను విశ్లేషించడం',
      'పరిశోధనా నివేదికలు మరియు కొత్త ఆవిష్కరణలపై పనిచేయడం',
    ],
    skills: [
      { id: 'bt_1', careerId: 'biotech-science-researcher', skillNameEn: 'Scientific Observation & Inquiry', skillNameTe: 'శాస్త్రీయ పరిశీలన & అన్వేషణ', skillType: 'core' },
      { id: 'bt_2', careerId: 'biotech-science-researcher', skillNameEn: 'Lab Safety & Measurement', skillNameTe: 'ల్యాబ్ భద్రత & కొలతలు', skillType: 'foundational' },
      { id: 'bt_3', careerId: 'biotech-science-researcher', skillNameEn: 'Bioinformatics Basics', skillNameTe: 'బయోఇన్ఫర్మేటిక్స్ ప్రాథమికాలు', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Biology', 'Chemistry', 'Physics', 'Mathematics'],
    afterClass10Paths: ['BiPC', 'MPC', 'PCMB (where available)'],
    vocationalAlternativesEn: [
      'Diploma in Medical Laboratory Technology (DMLT) or Biotechnology Assistant certification',
    ],
    vocationalAlternativesTe: [
      'మెడికల్ ల్యాబ్ టెక్నాలజీ డిప్లొమా (DMLT) లేదా బయోటెక్ అసిస్టెంట్ శిక్షణ',
    ],
    relevantCoursesEn: ['B.Sc. Biotechnology / Microbiology / Chemistry', 'BS-MS Integrated Science (IISER/NISER)', 'B.Tech Biotechnology'],
    relevantCoursesTe: ['B.Sc. బయోటెక్నాలజీ / మైక్రోబయాలజీ', 'BS-MS ఇంటిగ్రేటెడ్ సైన్స్ (IISER/NISER)', 'B.Tech బయోటెక్నాలజీ'],
    eligibilityNotesEn:
      'Life-science B.Sc. programs generally accept BiPC; B.Tech Biotechnology or IISER programs may require Mathematics or specific aptitude exams (IAT/NEST). Verify per institute.',
    eligibilityNotesTe:
      'B.Sc. లైఫ్ సైన్సెస్ కు సాధారణంగా BiPC సరిపోతుంది; IISER/B.Tech నియమాలను సంస్థ ప్రకటనలో తనిఖీ చేయండి.',
    approxDurationEn: '2 yrs (11–12) + 3–5 yrs UG/Integrated + optional PhD',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–5 ఏళ్ల డిగ్రీ/ఇంటిగ్రేటెడ్ కోర్సు',
    resources: [
      { label: 'NCERT Science Lab Manuals', url: 'https://ncert.nic.in/' },
      { label: 'Vigyan Prasar / DST India', url: 'https://dst.gov.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://dst.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 84, subject_preference: 86, logical: 85, numerical: 75, verbal: 72, creativity: 74, problem_solving: 88, work_style: 78, learning_preferences: 82 },
    interestTags: ['biology', 'science', 'research', 'bipc', 'chemistry'],
    workStyleTags: ['independent', 'analytical', 'research', 'discipline'],
  },
  {
    id: 'healthcare-allied-medicine',
    titleEn: 'Healthcare, Clinical Medicine & Allied Health',
    titleTe: 'వైద్యం, ఆరోగ్య సేవలు & అనుబంధ ఆరోగ్య రంగం',
    category: 'Medicine & Health',
    categoryTe: 'వైద్యం & ఆరోగ్యం',
    summaryEn:
      'Includes doctors, nurses, physiotherapists, pharmacists, public-health specialists, and diagnostic technologists dedicated to patient care and community wellness.',
    summaryTe:
      'వైద్యులు, నర్సులు, ఫిజియోథెరపిస్టులు, ఫార్మసిస్టులు మరియు ప్రజారోగ్య నిపుణులు రోగుల సంరక్షణ మరియు సమాజ ఆరోగ్యం కోసం పనిచేస్తారు.',
    responsibilitiesEn: [
      'Listen carefully to patients, diagnose or support clinical recovery',
      'Apply human biology, pharmacology, and hygiene protocols accurately',
      'Work calmly under pressure alongside multidisciplinary care teams',
    ],
    responsibilitiesTe: [
      'రోగుల సమస్యలను జాగ్రత్తగా విని వైద్య సంరక్షణ లేదా రికవరీకి సహాయం చేయడం',
      'మానవ జీవశాస్త్రం మరియు ఆరోగ్య నియమాలను ఖచ్చితంగా పాటించడం',
      'ఆరోగ్య బృందాలతో కలిసి సహనంతో మరియు బాధ్యతతో పనిచేయడం',
    ],
    skills: [
      { id: 'hc_1', careerId: 'healthcare-allied-medicine', skillNameEn: 'Empathy & Patient Communication', skillNameTe: 'సహానుభూతి & రోగులతో సంభాషణ', skillType: 'core' },
      { id: 'hc_2', careerId: 'healthcare-allied-medicine', skillNameEn: 'Human Biology & Anatomy Curiosity', skillNameTe: 'మానవ జీవశాస్త్ర అవగాహన', skillType: 'foundational' },
      { id: 'hc_3', careerId: 'healthcare-allied-medicine', skillNameEn: 'Digital Health & Diagnostics', skillNameTe: 'డిజిటల్ హెల్త్ & డయాగ్నోస్టిక్స్', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Biology', 'Chemistry', 'Physics', 'English'],
    afterClass10Paths: ['BiPC', 'Vocational Healthcare / MLT'],
    vocationalAlternativesEn: [
      'NSQF Healthcare / Medical Lab Technician / Pharmacy Assistant diplomas',
      'B.Sc. Allied Health Sciences (Optometry, Radiology, Physiotherapy)',
    ],
    vocationalAlternativesTe: [
      'NSQF హెల్త్‌కేర్ / మెడికల్ ల్యాబ్ టెక్నీషియన్ డిప్లొమాలు',
      'ఫిజియోథెరపీ, ఆప్టోమెట్రీ, నర్సింగ్ వంటి అనుబంధ ఆరోగ్య కోర్సులు',
    ],
    relevantCoursesEn: ['MBBS / BDS / AYUSH (via NEET-UG)', 'B.Sc. Nursing / BPT Physiotherapy / B.Pharm', 'Allied Health Diplomas'],
    relevantCoursesTe: ['MBBS / BDS / ఆయుష్ (NEET ద్వారా)', 'B.Sc. నర్సింగ్ / BPT / B.Pharm', 'అనుబంధ ఆరోగ్య డిప్లొమాలు'],
    eligibilityNotesEn:
      'Clinical medical admissions (MBBS/BDS/AYUSH) require Class 12 BiPC and qualifying NEET-UG norms set by NMC/NTA. Allied health and nursing requirements vary by state.',
    eligibilityNotesTe:
      'MBBS/BDS కు 12వ తరగతి BiPC మరియు NEET-UG అర్హత అవసరం. నర్సింగ్ మరియు ఇతర కోర్సుల నియమాలను రాష్ట్ర బోర్డులో తనిఖీ చేయండి.',
    approxDurationEn: '2 yrs (11–12) + 3–5.5 yrs UG (varies by track)',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–5.5 ఏళ్ల డిగ్రీ (విభాగాన్ని బట్టి)',
    resources: [
      { label: 'National Medical Commission', url: 'https://www.nmc.org.in/' },
      { label: 'Ministry of Health & Family Welfare', url: 'https://www.mohfw.gov.in/' },
    ],
    verificationStatus: 'requires_institution_verification',
    sourceUrl: 'https://www.nmc.org.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 86, subject_preference: 86, logical: 76, numerical: 68, verbal: 84, creativity: 62, problem_solving: 85, work_style: 90, learning_preferences: 84 },
    interestTags: ['biology', 'medicine', 'people_care', 'bipc', 'social_impact'],
    workStyleTags: ['people_care', 'teamwork', 'discipline', 'hands_on'],
  },
  {
    id: 'finance-chartered-accountancy',
    titleEn: 'Chartered Accountancy, Finance & Business Analytics',
    titleTe: 'చార్టర్డ్ అకౌంటెన్సీ, ఫైనాన్స్ & బిజినెస్ అనలిటిక్స్',
    category: 'Commerce & Finance',
    categoryTe: 'వాణిజ్యం & ఆర్థిక రంగం',
    summaryEn:
      'Helps organizations manage budgets, financial audits, taxation, investments, and ethical financial planning.',
    summaryTe:
      'సంస్థల బడ్జెట్‌లు, ఆర్థిక ఆడిట్‌లు, పన్నులు, పెట్టుబడులు మరియు నైతిక ఆర్థిక ప్రణాళికలను నిర్వహిస్తారు.',
    responsibilitiesEn: [
      'Prepare and verify financial statements, budgets, and cost reports',
      'Analyze market trends, risks, and business performance metrics',
      'Advise teams on compliance, governance, and transparent accounting',
    ],
    responsibilitiesTe: [
      'ఆర్థిక నివేదికలు, బడ్జెట్‌లు మరియు ఖర్చుల లెక్కలను తయారు చేయడం',
      'మార్కెట్ ధోరణులు మరియు ఆర్థిక గణాంకాలను విశ్లేషించడం',
      'పన్నులు మరియు నిబంధనల అమలుపై సలహాలు ఇవ్వడం',
    ],
    skills: [
      { id: 'fn_1', careerId: 'finance-chartered-accountancy', skillNameEn: 'Quantitative Accuracy & Spreadsheets', skillNameTe: 'సంఖ్యా ఖచ్చితత్వం & స్ప్రెడ్‌షీట్లు', skillType: 'core' },
      { id: 'fn_2', careerId: 'finance-chartered-accountancy', skillNameEn: 'Financial Literacy & Accounting', skillNameTe: 'ఆర్థిక అక్షరాస్యత & అకౌంటింగ్', skillType: 'core' },
      { id: 'fn_3', careerId: 'finance-chartered-accountancy', skillNameEn: 'Data Visualization & Analytics', skillNameTe: 'డేటా విజువలైజేషన్ & అనలిటిక్స్', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Mathematics', 'Economics', 'Accountancy', 'Social Studies'],
    afterClass10Paths: ['MEC', 'CEC', 'MPC'],
    vocationalAlternativesEn: [
      'Vocational Accounting & Tally / GST Assistant courses alongside B.Com',
      'Banking & Financial Services NSQF skill certifications',
    ],
    vocationalAlternativesTe: [
      'వొకేషనల్ అకౌంటింగ్ & Tally / GST కోర్సులు',
      'బ్యాంకింగ్ & ఫైనాన్షియల్ సర్వీసెస్ NSQF సర్టిఫికేషన్లు',
    ],
    relevantCoursesEn: ['B.Com / BBA Finance', 'CA (ICAI Foundation after 12th)', 'CMA / CS / B.A. Economics'],
    relevantCoursesTe: ['B.Com / BBA ఫైనాన్స్', 'CA (ICAI ఫౌండేషన్)', 'CMA / CS / B.A. ఎకనామిక్స్'],
    eligibilityNotesEn:
      'ICAI allows CA Foundation registration after Class 10 (exam eligibility after appearing for Class 12). Any stream may enter CA, though MEC/CEC builds early familiarity.',
    eligibilityNotesTe:
      '10వ తరగతి తర్వాత CA ఫౌండేషన్ రిజిస్ట్రేషన్ మరియు 12వ తరగతి తర్వాత పరీక్ష రాయవచ్చు (ICAI అధికారిక నియమాలు పరిశీలించండి).',
    approxDurationEn: '2 yrs (11–12) + 3–5 yrs (Degree / Professional)',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–5 ఏళ్లు (డిగ్రీ / ప్రొఫెషనల్)',
    resources: [
      { label: 'ICAI Official Portal', url: 'https://www.icai.org/' },
      { label: 'NCERT Financial Literacy', url: 'https://ncert.nic.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://www.icai.org/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 76, subject_preference: 78, logical: 86, numerical: 92, verbal: 74, creativity: 58, problem_solving: 84, work_style: 82, learning_preferences: 78 },
    interestTags: ['commerce', 'finance', 'economics', 'mathematics', 'analytics'],
    workStyleTags: ['analytical', 'discipline', 'independent', 'leadership'],
  },
  {
    id: 'visual-ux-product-design',
    titleEn: 'Visual Communication, UI/UX & Product Design',
    titleTe: 'విజువల్ కమ్యూనికేషన్, UI/UX & ప్రొడక్ట్ డిజైన్',
    category: 'Arts & Design',
    categoryTe: 'కళలు & డిజైన్',
    summaryEn:
      'Blends art, human psychology, sketching, and digital tools to design intuitive apps, everyday objects, illustrations, and learning media.',
    summaryTe:
      'కళ, మానవ అవసరాలు మరియు డిజిటల్ టూల్స్ ఉపయోగించి సులభమైన యాప్‌లు, వస్తువులు మరియు విజువల్ కంటెంట్‌ను డిజైన్ చేస్తారు.',
    responsibilitiesEn: [
      'Observe how real people use products and sketch clearer alternatives',
      'Create typography, illustrations, wireframes, and physical prototypes',
      'Test designs with users and refine visual clarity and accessibility',
    ],
    responsibilitiesTe: [
      'ప్రజలు వస్తువులు లేదా యాప్‌లను ఎలా ఉపయోగిస్తారో గమనించి మెరుగైన డిజైన్లు గీయడం',
      'టైపోగ్రఫీ, ఇలస్ట్రేషన్లు, వైర్‌ఫ్రేమ్‌లు మరియు ప్రోటోటైప్‌లు తయారు చేయడం',
      'వినియోగదారుల అభిప్రాయంతో డిజైన్లను మెరుగుపరచడం',
    ],
    skills: [
      { id: 'ux_1', careerId: 'visual-ux-product-design', skillNameEn: 'Visual Storytelling & Sketching', skillNameTe: 'విజువల్ స్టోరీటెల్లింగ్ & స్కెచింగ్', skillType: 'core' },
      { id: 'ux_2', careerId: 'visual-ux-product-design', skillNameEn: 'User Empathy & Observation', skillNameTe: 'వినియోగదారు సహానుభూతి', skillType: 'core' },
      { id: 'ux_3', careerId: 'visual-ux-product-design', skillNameEn: 'Digital Prototyping Tools', skillNameTe: 'డిజిటల్ ప్రోటోటైపింగ్ టూల్స్', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Fine Arts / Drawing', 'English', 'Computer Science', 'Social Studies'],
    afterClass10Paths: ['CEC / Humanities', 'MPC (for Industrial/Tech Design)', 'Vocational Media & Design'],
    vocationalAlternativesEn: [
      'Diploma in Animation, Graphic Design, or Fashion/Textile Technology after Class 10/12',
    ],
    vocationalAlternativesTe: [
      'యానిమేషన్, గ్రాఫిక్ డిజైన్ లేదా ఫ్యాషన్ టెక్నాలజీ డిప్లొమాలు',
    ],
    relevantCoursesEn: ['B.Des (NID / UCEED IITs)', 'BFA (Bachelor of Fine Arts)', 'B.Sc. Visual Communication'],
    relevantCoursesTe: ['B.Des (NID / UCEED)', 'BFA (ఫైన్ ఆర్ట్స్)', 'B.Sc. విజువల్ కమ్యూనికేషన్'],
    eligibilityNotesEn:
      'NID and several UCEED institutes accept Class 12 graduates from ANY stream (Arts, Commerce, or Science), though a few B.Des seats specify Math/Science. Always check institute brochures.',
    eligibilityNotesTe:
      'NID మరియు పలు B.Des కోర్సులకు ఏ స్ట్రీమ్ నుండైనా 12వ తరగతి తర్వాత ప్రవేశం ఉంటుంది; కొన్ని సంస్థలకు మాత్రమే ప్రత్యేక నియమాలు ఉంటాయి.',
    approxDurationEn: '2 yrs (11–12) + 4 yrs B.Des / 3–4 yrs BFA',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–4 ఏళ్ల డిజైన్/ఆర్ట్స్ డిగ్రీ',
    resources: [
      { label: 'National Institute of Design', url: 'https://www.nid.edu/' },
      { label: 'UCEED Official Portal', url: 'https://www.uceed.iitb.ac.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://www.nid.edu/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 86, subject_preference: 76, logical: 70, numerical: 58, verbal: 78, creativity: 95, problem_solving: 84, work_style: 80, learning_preferences: 88 },
    interestTags: ['design', 'creativity', 'media', 'arts', 'technology'],
    workStyleTags: ['creative_studio', 'teamwork', 'collaboration', 'hands_on'],
  },
  {
    id: 'public-policy-journalism',
    titleEn: 'Public Policy, Journalism & Humanities Research',
    titleTe: 'పబ్లిక్ పాలసీ, జర్నలిజం & సామాజిక పరిశోధన',
    category: 'Humanities',
    categoryTe: 'హ్యుమానిటీస్',
    summaryEn:
      'Researches social issues, governance, history, and community stories to inform citizens and help shape fair public programs.',
    summaryTe:
      'సామాజిక సమస్యలు, పాలన, చరిత్ర మరియు ప్రజల కథనాలను పరిశోధించి పౌరులకు అవగాహన కల్పిస్తారు మరియు విధాన రూపకల్పనలో తోడ్పడతారు.',
    responsibilitiesEn: [
      'Interview community members and verify primary sources carefully',
      'Write clear articles, policy briefs, or documentary scripts',
      'Analyze civic data and historical context to explain complex topics',
    ],
    responsibilitiesTe: [
      'ప్రజలను ఇంటర్వ్యూ చేసి ఆధారాలను జాగ్రత్తగా పరిశీలించడం',
      'స్పష్టమైన వ్యాసాలు, నివేదికలు లేదా డాక్యుమెంటరీ స్క్రిప్ట్‌లు రాయడం',
      'పౌర గణాంకాలు మరియు చారిత్రక నేపథ్యాన్ని విశ్లేషించడం',
    ],
    skills: [
      { id: 'hm_1', careerId: 'public-policy-journalism', skillNameEn: 'Critical Reading & Fact Checking', skillNameTe: 'విమర్శనాత్మక పఠనం & నిజ నిర్ధారణ', skillType: 'core' },
      { id: 'hm_2', careerId: 'public-policy-journalism', skillNameEn: 'Bilingual Writing & Storytelling', skillNameTe: 'తెలుగు/ఇంగ్లీష్ రచనా నైపుణ్యం', skillType: 'core' },
      { id: 'hm_3', careerId: 'public-policy-journalism', skillNameEn: 'Civic Data Journalism', skillNameTe: 'సివిక్ డేటా జర్నలిజం', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Social Studies', 'English', 'Telugu', 'Economics'],
    afterClass10Paths: ['CEC / Humanities', 'MEC'],
    vocationalAlternativesEn: [
      'Diploma in Digital Journalism, Mass Communication, or Community Radio Production',
    ],
    vocationalAlternativesTe: [
      'డిజిటల్ జర్నలిజం, మాస్ కమ్యూనికేషన్ లేదా కమ్యూనిటీ మీడియా డిప్లొమాలు',
    ],
    relevantCoursesEn: ['B.A. Journalism & Mass Communication', 'B.A. Political Science / Economics / History', 'Integrated M.A. Humanities'],
    relevantCoursesTe: ['B.A. జర్నలిజం & మాస్ కమ్యూనికేషన్', 'B.A. పొలిటికల్ సైన్స్ / ఎకనామిక్స్ / చరిత్ర'],
    eligibilityNotesEn:
      'Open to students from any Class 12 stream via CUET-UG or university admissions; strong reading and communication habits in English/regional languages are valuable.',
    eligibilityNotesTe:
      'ఏ స్ట్రీమ్ విద్యార్థులైనా 12వ తరగతి తర్వాత CUET-UG లేదా విశ్వవిద్యాలయ ప్రవేశాల ద్వారా చేరవచ్చు.',
    approxDurationEn: '2 yrs (11–12) + 3–4 yrs UG',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–4 ఏళ్ల డిగ్రీ',
    resources: [
      { label: 'CUET-UG Information (NTA)', url: 'https://cuet.nta.nic.in/' },
      { label: 'NCERT Social Sciences', url: 'https://ncert.nic.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://cuet.nta.nic.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 82, subject_preference: 80, logical: 78, numerical: 60, verbal: 94, creativity: 80, problem_solving: 78, work_style: 80, learning_preferences: 80 },
    interestTags: ['humanities', 'communication', 'social_impact', 'law_policy', 'media'],
    workStyleTags: ['communication', 'research', 'teamwork', 'people_care'],
  },
  {
    id: 'legal-constitutional-advocacy',
    titleEn: 'Legal Studies & Constitutional Advocacy',
    titleTe: 'న్యాయశాస్త్రం & రాజ్యాంగ న్యాయవాదం',
    category: 'Law',
    categoryTe: 'న్యాయశాస్త్రం',
    summaryEn:
      'Interprets laws, protects citizens’ rights, drafts fair agreements, and represents individuals or public causes in courts and mediation centers.',
    summaryTe:
      'చట్టాలను విశ్లేషించి, పౌరుల హక్కులను కాపాడి, న్యాయమైన ఒప్పందాలు రూపొందించి కోర్టులు మరియు మధ్యవర్తిత్వ కేంద్రాల్లో వాదిస్తారు.',
    responsibilitiesEn: [
      'Read legal texts, rules, and constitutional principles carefully',
      'Construct evidence-backed written and spoken arguments',
      'Mediate disputes ethically and explain legal rights simply',
    ],
    responsibilitiesTe: [
      'చట్టాలు, నియమాలు మరియు రాజ్యాంగ సూత్రాలను లోతుగా చదవడం',
      'ఆధారాలతో కూడిన బలమైన వాదనలు సిద్ధం చేయడం',
      'వివాదాలను నైతికంగా పరిష్కరించడంలో సహాయం చేయడం',
    ],
    skills: [
      { id: 'lw_1', careerId: 'legal-constitutional-advocacy', skillNameEn: 'Logical Argumentation', skillNameTe: 'తార్కిక వాదన నైపుణ్యం', skillType: 'core' },
      { id: 'lw_2', careerId: 'legal-constitutional-advocacy', skillNameEn: 'Comprehension & Precise Writing', skillNameTe: 'లోతైన అవగాహన & రచన', skillType: 'core' },
      { id: 'lw_3', careerId: 'legal-constitutional-advocacy', skillNameEn: 'Cyber & Environmental Law Literacy', skillNameTe: 'సైబర్ & పర్యావరణ చట్టాల అవగాహన', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Civics / Political Science', 'English', 'History', 'Economics'],
    afterClass10Paths: ['CEC / Humanities', 'MEC', 'Any Class 12 Stream'],
    vocationalAlternativesEn: [
      'Paralegal / Legal Documentation Assistant certificates alongside undergraduate study',
    ],
    vocationalAlternativesTe: [
      'డిగ్రీతో పాటు పారాలీగల్ / లీగల్ డాక్యుమెంటేషన్ సర్టిఫికెట్ కోర్సులు',
    ],
    relevantCoursesEn: ['5-year Integrated B.A. LL.B. / BBA LL.B. (via CLAT/LAWCET)', '3-year LL.B. after Graduation'],
    relevantCoursesTe: ['5 ఏళ్ల ఇంటిగ్రేటెడ్ B.A. LL.B. / BBA LL.B. (CLAT/LAWCET ద్వారా)', 'డిగ్రీ తర్వాత 3 ఏళ్ల LL.B.'],
    eligibilityNotesEn:
      'Integrated 5-year law courses accept Class 12 graduates from ANY stream (Arts, Commerce, or Science) subject to minimum percentage and entrance rules (CLAT / State LAWCET).',
    eligibilityNotesTe:
      '5 ఏళ్ల ఇంటిగ్రేటెడ్ లా కోర్సులకు ఏ స్ట్రీమ్ నుండైనా 12వ తరగతి తర్వాత ప్రవేశం పొందవచ్చు (CLAT / LAWCET నియమాలు వర్తిస్తాయి).',
    approxDurationEn: '2 yrs (11–12) + 5 yrs Integrated LL.B.',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 5 ఏళ్ల ఇంటిగ్రేటెడ్ LL.B.',
    resources: [
      { label: 'Consortium of NLUs (CLAT)', url: 'https://consortiumofnlus.ac.in/' },
      { label: 'Bar Council of India', url: 'https://www.barcouncilofindia.org/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://consortiumofnlus.ac.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 80, subject_preference: 78, logical: 92, numerical: 62, verbal: 94, creativity: 68, problem_solving: 86, work_style: 80, learning_preferences: 82 },
    interestTags: ['law_policy', 'humanities', 'communication', 'analytical'],
    workStyleTags: ['communication', 'analytical', 'leadership', 'discipline'],
  },
  {
    id: 'educator-curriculum-mentor',
    titleEn: 'Educator, Curriculum Designer & EdTech Mentor',
    titleTe: 'ఉపాధ్యాయుడు, పాఠ్యప్రణాళిక డిజైనర్ & ఎడ్‌టెక్ మెంటార్',
    category: 'Education',
    categoryTe: 'విద్యా రంగం',
    summaryEn:
      'Empowers learners by teaching school or college subjects, designing accessible bilingual learning materials, and mentoring students’ curiosity.',
    summaryTe:
      'పాఠశాల/కళాశాల విద్యార్థులకు బోధించడం, సులభమైన ద్విభాషా అభ్యాస సామగ్రిని రూపొందించడం మరియు విద్యార్థులకు మార్గదర్శకత్వం చేయడం.',
    responsibilitiesEn: [
      'Explain concepts with patience using stories, activities, and visuals',
      'Create inclusive lesson plans for diverse learning speeds',
      'Support students emotionally and guide academic habits',
    ],
    responsibilitiesTe: [
      'కథలు, కృత్యాలు మరియు చిత్రాలతో విషయాలను ఓపికగా వివరించడం',
      'విభిన్న అభ్యాస వేగాలకు అనుగుణంగా పాఠ్యప్రణాళికలు తయారు చేయడం',
      'విద్యార్థుల మానసిక ఉల్లాసం మరియు చదువు అలవాట్లకు తోడ్పడటం',
    ],
    skills: [
      { id: 'ed_1', careerId: 'educator-curriculum-mentor', skillNameEn: 'Clear Pedagogical Explanation', skillNameTe: 'స్పష్టమైన బోధనా నైపుణ్యం', skillType: 'core' },
      { id: 'ed_2', careerId: 'educator-curriculum-mentor', skillNameEn: 'Patience & Active Listening', skillNameTe: 'ఓపిక & శ్రద్ధగా వినడం', skillType: 'foundational' },
      { id: 'ed_3', careerId: 'educator-curriculum-mentor', skillNameEn: 'Interactive Digital Lesson Creation', skillNameTe: 'డిజిటల్ పాఠాల రూపకల్పన', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Any Subject of Choice', 'English', 'Telugu', 'Psychology'],
    afterClass10Paths: ['MPC', 'BiPC', 'CEC / Humanities', 'MEC'],
    vocationalAlternativesEn: [
      'D.El.Ed. (Diploma in Elementary Education) after Class 12 or Early Childhood Care diplomas',
    ],
    vocationalAlternativesTe: [
      '12వ తరగతి తర్వాత D.El.Ed. (డిప్లొమా ఇన్ ఎలిమెంటరీ ఎడ్యుకేషన్)',
    ],
    relevantCoursesEn: ['4-year Integrated B.A. B.Ed. / B.Sc. B.Ed. (ITEP)', 'B.A./B.Sc. + B.Ed.', 'D.El.Ed.'],
    relevantCoursesTe: ['4 ఏళ్ల ఇంటిగ్రేటెడ్ B.A./B.Sc. B.Ed. (ITEP)', 'డిగ్రీ + B.Ed.', 'D.El.Ed.'],
    eligibilityNotesEn:
      'Teaching eligibility in India follows NCTE norms (such as ITEP 4-year integrated B.Ed. or degree + B.Ed. plus TET/CTET for school teaching).',
    eligibilityNotesTe:
      'భారతదేశంలో బోధనా అర్హతలు NCTE నియమాల ప్రకారం (ITEP / B.Ed. + TET/CTET) ఉంటాయి.',
    approxDurationEn: '2 yrs (11–12) + 4 yrs ITEP (or 3 yrs UG + 2 yrs B.Ed.)',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 4 ఏళ్ల ఇంటిగ్రేటెడ్ B.Ed. (లేదా 3+2 ఏళ్లు)',
    resources: [
      { label: 'NCTE Official Portal', url: 'https://ncte.gov.in/' },
      { label: 'DIKSHA Portal', url: 'https://diksha.gov.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://ncte.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 82, subject_preference: 80, logical: 74, numerical: 68, verbal: 90, creativity: 82, problem_solving: 78, work_style: 88, learning_preferences: 86 },
    interestTags: ['teaching', 'communication', 'social_impact', 'humanities', 'science'],
    workStyleTags: ['people_care', 'teaching', 'communication', 'collaboration'],
  },
  {
    id: 'precision-agritech-specialist',
    titleEn: 'Precision Agriculture & Agri-Tech Specialist',
    titleTe: 'ఆధునిక వ్యవసాయ శాస్త్రం & అగ్రి-టెక్ నిపుణుడు',
    category: 'Agriculture',
    categoryTe: 'వ్యవసాయ రంగం',
    summaryEn:
      'Combines plant science, soil health, smart irrigation sensors, and sustainable farming methods to improve crop resilience and farmer livelihoods.',
    summaryTe:
      'మొక్కల శాస్త్రం, మట్టి ఆరోగ్యం, స్మార్ట్ ఇరిగేషన్ మరియు స్థిరమైన సాగు పద్ధతులను కలిపి రైతుల ఆదాయం మరియు పంట నాణ్యతను పెంచుతారు.',
    responsibilitiesEn: [
      'Test soil nutrients, water efficiency, and organic pest control',
      'Use weather data and sensors to guide sustainable crop planning',
      'Train farming communities on storage, food processing, and agri-business',
    ],
    responsibilitiesTe: [
      'మట్టి పోషకాలు, నీటి వినియోగం మరియు సేంద్రియ సస్యరక్షణను పరీక్షించడం',
      'వాతావరణ డేటా మరియు సెన్సార్లతో పంట ప్రణాళికలు రూపొందించడం',
      'రైతులకు నిల్వ, ఫుడ్ ప్రాసెసింగ్ మరియు అగ్రి-బిజినెస్ పై అవగాహన కల్పించడం',
    ],
    skills: [
      { id: 'ag_1', careerId: 'precision-agritech-specialist', skillNameEn: 'Plant & Soil Science Fundamentals', skillNameTe: 'మొక్కలు & మట్టి శాస్త్ర అవగాహన', skillType: 'core' },
      { id: 'ag_2', careerId: 'precision-agritech-specialist', skillNameEn: 'Field Observation & Problem Solving', skillNameTe: 'క్షేత్ర పరిశీలన & సమస్య పరిష్కారం', skillType: 'foundational' },
      { id: 'ag_3', careerId: 'precision-agritech-specialist', skillNameEn: 'Agri-IoT & Drone Mapping Basics', skillNameTe: 'అగ్రి-IoT & డ్రోన్ మ్యాపింగ్', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Biology', 'Chemistry', 'Geography', 'Mathematics'],
    afterClass10Paths: ['BiPC', 'Vocational Agriculture', 'Polytechnic Agriculture'],
    vocationalAlternativesEn: [
      '2-year Polytechnic Diploma in Agriculture / Seed Technology after Class 10',
      'ITI / Krishi Vigyan Kendra (KVK) skill workshops in organic farming & micro-irrigation',
    ],
    vocationalAlternativesTe: [
      '10వ తరగతి తర్వాత 2 ఏళ్ల వ్యవసాయ/సీడ్ టెక్నాలజీ డిప్లొమా',
      'కృషి విజ్ఞాన కేంద్రం (KVK) ద్వారా సేంద్రియ సాగు శిక్షణ',
    ],
    relevantCoursesEn: ['B.Sc. (Hons.) Agriculture / Horticulture', 'B.Tech Agricultural Engineering', 'Diploma in Agriculture'],
    relevantCoursesTe: ['B.Sc. (Hons.) అగ్రికల్చర్ / హార్టికల్చర్', 'B.Tech అగ్రికల్చరల్ ఇంజనీరింగ్', 'అగ్రికల్చర్ డిప్లొమా'],
    eligibilityNotesEn:
      'B.Sc. Agriculture generally requires Class 12 BiPC (or State Agriculture streams); B.Tech Agricultural Engineering requires MPC. State Agricultural Universities conduct ICAR/EAPCET admissions.',
    eligibilityNotesTe:
      'B.Sc. అగ్రికల్చర్ కు BiPC, అగ్రికల్చరల్ ఇంజనీరింగ్ కు MPC అవసరం (ICAR / రాష్ట్ర పరీక్ష నియమాలను తనిఖీ చేయండి).',
    approxDurationEn: '2 yrs (11–12) + 4 yrs UG (or 2 yrs Agri Diploma)',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 4 ఏళ్ల డిగ్రీ (లేదా 2 ఏళ్ల డిప్లొమా)',
    resources: [
      { label: 'ICAR Official Portal', url: 'https://icar.org.in/' },
      { label: 'PJTSAU / ANGRAU Resources', url: 'https://icar.org.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://icar.org.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 80, subject_preference: 80, logical: 74, numerical: 72, verbal: 68, creativity: 72, problem_solving: 84, work_style: 88, learning_preferences: 86 },
    interestTags: ['agriculture', 'biology', 'sustainability', 'bipc', 'practical'],
    workStyleTags: ['hands_on', 'practical', 'field_defence_sports', 'people_care'],
  },
  {
    id: 'sports-science-coaching',
    titleEn: 'Sports Science, Coaching & Athletic Management',
    titleTe: 'క్రీడా విజ్ఞానం, కోచింగ్ & అథ్లెటిక్ నిర్వహణ',
    category: 'Sports',
    categoryTe: 'క్రీడలు',
    summaryEn:
      'Supports athletes through physical conditioning, biomechanics, sports nutrition, injury prevention, and fair tournament organization.',
    summaryTe:
      'శారీరక దృఢత్వం, స్పోర్ట్స్ న్యూట్రిషన్, గాయాల నివారణ మరియు క్రీడా పోటీల నిర్వహణ ద్వారా క్రీడాకారులకు తోడ్పడతారు.',
    responsibilitiesEn: [
      'Design safe training schedules and warm-up/recovery routines',
      'Track fitness metrics, teamwork, and tactical performance',
      'Promote sportsmanship, youth participation, and inclusion',
    ],
    responsibilitiesTe: [
      'సురక్షితమైన శిక్షణ ప్రణాళికలు మరియు ఫిట్‌నెస్ వ్యాయామాలు రూపొందించడం',
      'క్రీడాకారుల ప్రదర్శన మరియు జట్టు సమన్వయాన్ని మెరుగుపరచడం',
      'క్రీడా స్ఫూర్తి మరియు యువత భాగస్వామ్యాన్ని ప్రోత్సహించడం',
    ],
    skills: [
      { id: 'sp_1', careerId: 'sports-science-coaching', skillNameEn: 'Physical Literacy & Discipline', skillNameTe: 'శారీరక క్రమశిక్షణ & ఫిట్‌నెస్', skillType: 'core' },
      { id: 'sp_2', careerId: 'sports-science-coaching', skillNameEn: 'Team Motivation & Coaching', skillNameTe: 'బృంద ప్రోత్సాహం & కోచింగ్', skillType: 'core' },
      { id: 'sp_3', careerId: 'sports-science-coaching', skillNameEn: 'Sports Analytics & Nutrition Basics', skillNameTe: 'స్పోర్ట్స్ అనలిటిక్స్ & పోషకాహారం', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Physical Education', 'Biology', 'English', 'Social Studies'],
    afterClass10Paths: ['BiPC', 'CEC / Humanities', 'Vocational Physical Education'],
    vocationalAlternativesEn: [
      'NSQF Fitness Trainer / Sports Coaching certificates via SAI & Skill India',
    ],
    vocationalAlternativesTe: [
      'SAI & స్కిల్ ఇండియా ద్వారా ఫిట్‌నెస్ ట్రైనర్ / స్పోర్ట్స్ కోచింగ్ సర్టిఫికెట్లు',
    ],
    relevantCoursesEn: ['B.P.Ed. / B.P.E.S. (Physical Education)', 'B.Sc. Sports Science / Exercise Physiology', 'NIS Coaching Diploma'],
    relevantCoursesTe: ['B.P.E.S. / B.P.Ed.', 'B.Sc. స్పోర్ట్స్ సైన్స్', 'NIS కోచింగ్ డిప్లొమా'],
    eligibilityNotesEn:
      'Physical Education and Sports Science degrees accept Class 12 students from recognized boards; SAI/NSU fitness trials or sports certificates may apply.',
    eligibilityNotesTe:
      '12వ తరగతి తర్వాత B.P.E.S. / స్పోర్ట్స్ సైన్స్ కోర్సుల్లో ప్రవేశం ఉంటుంది; ఫిట్‌నెస్ పరీక్ష నియమాలను తనిఖీ చేయండి.',
    approxDurationEn: '2 yrs (11–12) + 3–4 yrs UG',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–4 ఏళ్ల డిగ్రీ',
    resources: [
      { label: 'Sports Authority of India', url: 'https://sportsauthorityofindia.nic.in/' },
      { label: 'National Sports University', url: 'https://www.nsu.ac.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://sportsauthorityofindia.nic.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 80, subject_preference: 70, logical: 68, numerical: 62, verbal: 76, creativity: 70, problem_solving: 76, work_style: 92, learning_preferences: 88 },
    interestTags: ['sports', 'field_defence_sports', 'people_care', 'practical'],
    workStyleTags: ['field_defence_sports', 'teamwork', 'discipline', 'hands_on'],
  },
  {
    id: 'defence-nda-services',
    titleEn: 'Armed Forces, Defence Engineering & NDA Pathways',
    titleTe: 'రక్షణ దళాలు, డిఫెన్స్ ఇంజనీరింగ్ & NDA మార్గాలు',
    category: 'Defence',
    categoryTe: 'రక్షణ సేవలు',
    summaryEn:
      'Serves national security, disaster relief, aviation, naval/army engineering, and disciplined leadership across the Indian Armed Forces and Coast Guard.',
    summaryTe:
      'భారత త్రివిధ దళాలు, కోస్ట్ గార్డ్, విపత్తు సహాయం మరియు డిఫెన్స్ ఇంజనీరింగ్ రంగాల్లో క్రమశిక్షణ మరియు నాయకత్వంతో దేశ సేవ చేస్తారు.',
    responsibilitiesEn: [
      'Lead teams calmly in challenging outdoor and technical environments',
      'Operate and maintain specialized communications, navigation, or defence equipment',
      'Uphold ethical conduct, physical fitness, and national disaster-relief readiness',
    ],
    responsibilitiesTe: [
      'సవాలుతో కూడిన పరిస్థితుల్లో బృందాలను ధైర్యంగా మరియు ప్రశాంతంగా నడిపించడం',
      'కమ్యూనికేషన్, నావిగేషన్ లేదా రక్షణ పరికరాలను నిర్వహించడం',
      'క్రమశిక్షణ, శారీరక దృఢత్వం మరియు విపత్తు సహాయక సేవలకు సిద్ధంగా ఉండటం',
    ],
    skills: [
      { id: 'df_1', careerId: 'defence-nda-services', skillNameEn: 'Leadership & Team Integrity', skillNameTe: 'నాయకత్వం & సమగ్రత', skillType: 'core' },
      { id: 'df_2', careerId: 'defence-nda-services', skillNameEn: 'Physical Stamina & Situational Awareness', skillNameTe: 'శారీరక దృఢత్వం & అప్రమత్తత', skillType: 'core' },
      { id: 'df_3', careerId: 'defence-nda-services', skillNameEn: 'Applied Math & Technical Readiness', skillNameTe: 'గణితం & సాంకేతిక అవగాహన', skillType: 'foundational' },
    ],
    helpfulSubjects: ['Mathematics', 'Physics', 'English', 'Social Studies'],
    afterClass10Paths: ['MPC (required for Air Force/Navy NDA)', 'CEC/BiPC (eligible for Army NDA)'],
    vocationalAlternativesEn: [
      'Technical entry trades after Class 10/12, NCC Cadet certification, or Coast Guard Navik pathways',
    ],
    vocationalAlternativesTe: [
      'NCC శిక్షణ, టెక్నికల్ ట్రేడ్‌లు లేదా కోస్ట్ గార్డ్ నావిక్ ప్రవేశ మార్గాలు',
    ],
    relevantCoursesEn: ['NDA & NA (UPSC after Class 12)', 'B.Tech Technical Entry Scheme (TES)', 'CDS / AFCAT after Graduation'],
    relevantCoursesTe: ['NDA & NA (12వ తరగతి తర్వాత UPSC ద్వారా)', 'B.Tech టెక్నికల్ ఎంట్రీ', 'డిగ్రీ తర్వాత CDS / AFCAT'],
    eligibilityNotesEn:
      'UPSC NDA Army wing allows any Class 12 stream; Air Force and Navy wings require Class 12 Physics and Mathematics. Age, medical, and SSB interview standards are strictly governed by UPSC/MoD.',
    eligibilityNotesTe:
      'NDA ఆర్మీ విభాగానికి ఏ స్ట్రీమ్ అయినా సరిపోతుంది; ఎయిర్ ఫోర్స్ & నేవీకి 12వ తరగతిలో MPC తప్పనిసరి. వయస్సు మరియు వైద్య ప్రమాణాలు UPSC నియమాల ప్రకారం ఉంటాయి.',
    approxDurationEn: '2 yrs (11–12) + 3–4 yrs Academy Training',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–4 ఏళ్ల అకాడమీ శిక్షణ',
    resources: [
      { label: 'UPSC Official Portal', url: 'https://upsc.gov.in/' },
      { label: 'Join Indian Army / Navy / Air Force', url: 'https://joinindianarmy.nic.in/' },
    ],
    verificationStatus: 'requires_institution_verification',
    sourceUrl: 'https://upsc.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 82, subject_preference: 76, logical: 82, numerical: 78, verbal: 80, creativity: 64, problem_solving: 84, work_style: 94, learning_preferences: 86 },
    interestTags: ['defence', 'field_defence_sports', 'leadership', 'mpc'],
    workStyleTags: ['discipline', 'field_defence_sports', 'leadership', 'teamwork'],
  },
  {
    id: 'renewable-mechatronics-technician',
    titleEn: 'Renewable Energy & Mechatronics Technician',
    titleTe: 'సౌర విద్యుత్ & మెకాట్రానిక్స్ టెక్నీషియన్',
    category: 'Skilled Trades',
    categoryTe: 'నైపుణ్య వృత్తులు',
    summaryEn:
      'Installs, maintains, and troubleshoots solar panels, EV charging stations, industrial robotics, and precision electrical machinery.',
    summaryTe:
      'సోలార్ ప్యానెల్స్, ఎలక్ట్రిక్ వాహన ఛార్జింగ్ స్టేషన్లు మరియు ఆటోమేటెడ్ యంత్రాలను అమర్చి మరమ్మతు చేస్తారు.',
    responsibilitiesEn: [
      'Assemble, wire, and test solar micro-grids and electrical controls safely',
      'Diagnose mechanical or sensor faults using multimeters and tools',
      'Follow electrical safety codes and document maintenance logs',
    ],
    responsibilitiesTe: [
      'సోలార్ మైక్రో-గ్రిడ్లు మరియు ఎలక్ట్రికల్ కంట్రోల్స్ సురక్షితంగా అమర్చడం',
      'మల్టీమీటర్ మరియు టూల్స్ ఉపయోగించి యంత్ర లోపాలను గుర్తించడం',
      'విద్యుత్ భద్రతా నియమాలను పాటిస్తూ నిర్వహణ రికార్డులు రాయడం',
    ],
    skills: [
      { id: 'rt_1', careerId: 'renewable-mechatronics-technician', skillNameEn: 'Electrical Safety & Troubleshooting', skillNameTe: 'విద్యుత్ భద్రత & మరమ్మతు', skillType: 'core' },
      { id: 'rt_2', careerId: 'renewable-mechatronics-technician', skillNameEn: 'Hands-on Tool Precision', skillNameTe: 'పరికరాల వినియోగ నైపుణ్యం', skillType: 'core' },
      { id: 'rt_3', careerId: 'renewable-mechatronics-technician', skillNameEn: 'Solar PV & EV Diagnostics', skillNameTe: 'సోలార్ PV & EV సిస్టమ్స్', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Physics', 'Mathematics', 'Science Lab'],
    afterClass10Paths: ['ITI (Electrician / Solar / Mechatronics)', 'Polytechnic (EEE/ECE/Mechanical)', 'Vocational Electrical'],
    vocationalAlternativesEn: [
      '1–2 yr ITI Electrician / Electronics Mechanic + Surya Mitra Solar Technician certification',
      '3-yr Polytechnic Diploma in Electrical / Mechatronics',
    ],
    vocationalAlternativesTe: [
      '1–2 ఏళ్ల ITI ఎలక్ట్రీషియన్ + సూర్య మిత్ర సోలార్ టెక్నీషియన్ శిక్షణ',
      '3 ఏళ్ల పాలిటెక్నిక్ ఎలక్ట్రికల్ / మెకాట్రానిక్స్ డిప్లొమా',
    ],
    relevantCoursesEn: ['NCVT ITI Electrician / Electronics', 'Polytechnic Diploma in EEE/Mechatronics', 'B.Voc Renewable Energy'],
    relevantCoursesTe: ['NCVT ITI ఎలక్ట్రీషియన్ / ఎలక్ట్రానిక్స్', 'పాలిటెక్నిక్ EEE/మెకాట్రానిక్స్ డిప్లొమా', 'B.Voc రెన్యువబుల్ ఎనర్జీ'],
    eligibilityNotesEn:
      'Accessible directly after Class 10 via Government/Private ITIs or State Polytechnic entrances (POLYCET). Apprenticeship stipends and schedules vary by state and employer.',
    eligibilityNotesTe:
      '10వ తరగతి తర్వాత నేరుగా ITI లేదా పాలిటెక్నిక్ ప్రవేశం ద్వారా ఈ రంగంలోకి ప్రవేశించవచ్చు.',
    approxDurationEn: '1–2 yrs (ITI) or 3 yrs (Polytechnic Diploma)',
    approxDurationTe: '1–2 ఏళ్లు (ITI) లేదా 3 ఏళ్లు (పాలిటెక్నిక్ డిప్లొమా)',
    resources: [
      { label: 'Skill India Digital', url: 'https://www.skillindiadigital.gov.in/' },
      { label: 'NISE Surya Mitra Program', url: 'https://nise.res.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://www.skillindiadigital.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 82, subject_preference: 74, logical: 78, numerical: 74, verbal: 60, creativity: 70, problem_solving: 88, work_style: 90, learning_preferences: 92 },
    interestTags: ['practical_trades', 'engineering', 'vocational', 'sustainability'],
    workStyleTags: ['hands_on', 'practical', 'problem_solving', 'discipline'],
  },
  {
    id: 'social-entrepreneurship-builder',
    titleEn: 'Social Entrepreneurship & Rural Venture Builder',
    titleTe: 'సామాజిక వ్యాపారవేత్త & గ్రామీణ వెంచర్ నిర్మాత',
    category: 'Entrepreneurship',
    categoryTe: 'వ్యాపార ఆవిష్కరణ',
    summaryEn:
      'Starts community-focused enterprises—from craft collectives and clean-tech services to local EdTech or food-processing ventures—combining business sense with social impact.',
    summaryTe:
      'స్థానిక సమస్యలను పరిష్కరించే వ్యాపారాలను (ఫుడ్ ప్రాసెసింగ్, క్లీన్-టెక్, హస్తకళలు, సేవా సంస్థలు) నిర్మించి ఉపాధిని సృష్టిస్తారు.',
    responsibilitiesEn: [
      'Spot unmet local community needs and test small affordable solutions',
      'Manage cash flow, pricing, partnerships, and customer feedback',
      'Coordinate teams and build sustainable business models',
    ],
    responsibilitiesTe: [
      'స్థానిక ప్రజల అవసరాలను గుర్తించి చిన్న స్థాయిలో పరిష్కారాలను పరీక్షించడం',
      'ధర నిర్ణయం, నగదు ప్రవాహం మరియు భాగస్వామ్యాలను నిర్వహించడం',
      'బృందాలను సమన్వయం చేసి స్థిరమైన వ్యాపార నమూనాను నిర్మించడం',
    ],
    skills: [
      { id: 'en_1', careerId: 'social-entrepreneurship-builder', skillNameEn: 'Opportunity Spotting & Budgeting', skillNameTe: 'అవకాశాలను గుర్తించడం & బడ్జెటింగ్', skillType: 'core' },
      { id: 'en_2', careerId: 'social-entrepreneurship-builder', skillNameEn: 'Persuasive Communication', skillNameTe: 'ప్రభావవంతమైన సంభాషణ', skillType: 'core' },
      { id: 'en_3', careerId: 'social-entrepreneurship-builder', skillNameEn: 'Digital Commerce & Operations', skillNameTe: 'డిజిటల్ కామర్స్ & నిర్వహణ', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Economics', 'Mathematics', 'Social Studies', 'English/Telugu'],
    afterClass10Paths: ['MEC', 'CEC', 'MPC', 'Vocational Entrepreneurship'],
    vocationalAlternativesEn: [
      'NSQF Retail/Business Operations or Skill India Entrepreneurship Development Programs (EDP)',
    ],
    vocationalAlternativesTe: [
      'NSQF బిజినెస్ ఆపరేషన్స్ లేదా స్కిల్ ఇండియా ఎంటర్‌ప్రెన్యూర్‌షిప్ శిక్షణ',
    ],
    relevantCoursesEn: ['BBA / B.Com Entrepreneurship', 'B.A. Economics / Social Work', 'Any UG + Startup Incubation'],
    relevantCoursesTe: ['BBA / B.Com ఎంటర్‌ప్రెన్యూర్‌షిప్', 'B.A. ఎకనామిక్స్', 'ఏదైనా డిగ్రీ + ఇంక్యుబేషన్'],
    eligibilityNotesEn:
      'Entrepreneurs come from every educational stream—science, commerce, arts, or ITI/polytechnic trades. Practical budgeting and mentorship matter greatly.',
    eligibilityNotesTe:
      'వ్యాపార ఆవిష్కరణకు ఏ ప్రత్యేక స్ట్రీమ్ పరిమితి లేదు; ఆర్థిక అవగాహన, నైపుణ్యం మరియు మెంటార్‌షిప్ ముఖ్యం.',
    approxDurationEn: 'Flexible (School clubs -> UG / Vocational + Incubation)',
    approxDurationTe: 'సౌకర్యవంతమైన మార్గం (పాఠశాల క్లబ్‌ల నుండి డిగ్రీ/వొకేషనల్ వరకు)',
    resources: [
      { label: 'Atal Innovation Mission (ATL)', url: 'https://aim.gov.in/' },
      { label: 'Startup India Learning', url: 'https://www.startupindia.gov.in/' },
    ],
    verificationStatus: 'verified_general_guidance',
    sourceUrl: 'https://aim.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 86, subject_preference: 74, logical: 78, numerical: 78, verbal: 86, creativity: 86, problem_solving: 88, work_style: 88, learning_preferences: 86 },
    interestTags: ['entrepreneurship', 'leadership', 'social_impact', 'commerce'],
    workStyleTags: ['leadership', 'teamwork', 'problem_solving', 'communication'],
  },
  {
    id: 'climate-sustainability-analyst',
    titleEn: 'Climate Data & Sustainability Analyst',
    titleTe: 'వాతావరణ డేటా & స్థిరత్వ విశ్లేషకుడు',
    category: 'Emerging Careers',
    categoryTe: 'అభివృద్ధి చెందుతున్న రంగాలు',
    summaryEn:
      'Studies local weather, air/water quality, waste reduction, and clean-energy data to help cities, farms, and companies lower environmental impact.',
    summaryTe:
      'స్థానిక వాతావరణం, నీరు/గాలి నాణ్యత మరియు క్లీన్-ఎనర్జీ డేటాను విశ్లేషించి పర్యావరణ రక్షణకు తోడ్పడతారు.',
    responsibilitiesEn: [
      'Collect and analyze environmental datasets (rainfall, energy, emissions)',
      'Create clear charts and maps showing sustainability progress',
      'Collaborate with engineers, planners, and communities on green projects',
    ],
    responsibilitiesTe: [
      'వర్షపాతం, విద్యుత్ మరియు పర్యావరణ డేటాను సేకరించి విశ్లేషించడం',
      'పర్యావరణ పురోగతిని చూపే చార్టులు మరియు మ్యాప్‌లు తయారు చేయడం',
      'ఇంజనీర్లు మరియు ప్రజలతో కలిసి హరిత ప్రాజెక్టులపై పనిచేయడం',
    ],
    skills: [
      { id: 'cl_1', careerId: 'climate-sustainability-analyst', skillNameEn: 'Data Interpretation & Graphing', skillNameTe: 'డేటా విశ్లేషణ & గ్రాఫ్‌లు', skillType: 'core' },
      { id: 'cl_2', careerId: 'climate-sustainability-analyst', skillNameEn: 'Environmental Science Literacy', skillNameTe: 'పర్యావరణ శాస్త్ర అవగాహన', skillType: 'foundational' },
      { id: 'cl_3', careerId: 'climate-sustainability-analyst', skillNameEn: 'GIS Mapping & Python Basics', skillNameTe: 'GIS మ్యాపింగ్ & పైథాన్', skillType: 'emerging' },
    ],
    helpfulSubjects: ['Geography', 'Mathematics', 'Science', 'Economics'],
    afterClass10Paths: ['MPC', 'BiPC', 'MEC'],
    vocationalAlternativesEn: [
      'Diploma in Environmental Monitoring / GIS & Remote Sensing fundamentals after Class 12',
    ],
    vocationalAlternativesTe: [
      '12వ తరగతి తర్వాత GIS & ఎన్విరాన్‌మెంటల్ మానిటరింగ్ డిప్లొమాలు',
    ],
    relevantCoursesEn: ['B.Sc. Environmental Science / Geography / Data Science', 'B.Tech Environmental / Civil Engineering', 'B.A./B.Sc. Economics & Sustainability'],
    relevantCoursesTe: ['B.Sc. ఎన్విరాన్‌మెంటల్ సైన్స్ / డేటా సైన్స్', 'B.Tech ఎన్విరాన్‌మెంటల్ ఇంజనీరింగ్'],
    eligibilityNotesEn:
      'Interdisciplinary field accessible via Science (MPC/BiPC) or quantitative Economics (MEC); exact prerequisites vary by university.',
    eligibilityNotesTe:
      'సైన్స్ (MPC/BiPC) లేదా గణితంతో కూడిన ఎకనామిక్స్ (MEC) ద్వారా ఈ రంగంలోకి వెళ్లవచ్చు; విశ్వవిద్యాలయ నియమాలను తనిఖీ చేయండి.',
    approxDurationEn: '2 yrs (11–12) + 3–4 yrs UG',
    approxDurationTe: '2 ఏళ్లు (ఇంటర్) + 3–4 ఏళ్ల డిగ్రీ',
    resources: [
      { label: 'MoEFCC India', url: 'https://moef.gov.in/' },
      { label: 'NCERT Geography & Ecology', url: 'https://ncert.nic.in/' },
    ],
    verificationStatus: 'requires_institution_verification',
    sourceUrl: 'https://moef.gov.in/',
    lastVerifiedDate: '2026-12-01',
    isActive: true,
    dimensionProfile: { interest: 82, subject_preference: 80, logical: 84, numerical: 82, verbal: 76, creativity: 76, problem_solving: 86, work_style: 80, learning_preferences: 82 },
    interestTags: ['sustainability', 'analytics', 'science', 'research', 'social_impact'],
    workStyleTags: ['analytical', 'research', 'problem_solving', 'teamwork'],
  },
];
