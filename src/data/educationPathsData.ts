import type { EducationPathRecord } from '@/src/types/career';

export const EDUCATION_PATHS: EducationPathRecord[] = [
  {
    id: 'mpc',
    code: 'MPC',
    nameEn: 'MPC — Mathematics, Physics & Chemistry',
    nameTe: 'MPC — గణితం, భౌతిక శాస్త్రం & రసాయన శాస్త్రం',
    subtitleEn: 'Senior Secondary Science & Quantitative Stream (Classes 11–12)',
    subtitleTe: 'ఇంటర్మీడియట్ సైన్స్ & గణిత విభాగం (11–12 తరగతులు)',
    leadsToEn:
      'Opens pathways toward Engineering (B.Tech/B.E.), Architecture, Data & Computer Sciences, Pure Sciences (B.Sc.), Aviation, Defence (NDA technical entries), Economics/Finance (with math), and Design (B.Des/UCEED).',
    leadsToTe:
      'ఇంజనీరింగ్ (B.Tech/B.E.), ఆర్కిటెక్చర్, కంప్యూటర్ & డేటా సైన్స్, B.Sc. సైన్స్, ఏవియేషన్, NDA రక్షణ సేవలు, ఆర్థిక శాస్త్రం మరియు డిజైన్ రంగాలకు మార్గాలు తెరుస్తుంది.',
    prerequisitesEn:
      'Strong comfort with Class 10 Mathematics and Physical Sciences; specific percentage cutoffs depend on the state board and junior college/school.',
    prerequisitesTe:
      '10వ తరగతి గణితం మరియు భౌతిక శాస్త్రాలపై మంచి ఆసక్తి అవసరం; ప్రవేశ మార్కులు రాష్ట్ర బోర్డు మరియు కళాశాలపై ఆధారపడి ఉంటాయి.',
    alternativesEn:
      'Polytechnic Engineering Diploma (3 yrs directly after Class 10), MEC (if interested in finance + math without Physics/Chemistry), or Vocational IT/Electronics.',
    alternativesTe:
      '10వ తరగతి తర్వాత నేరుగా 3 ఏళ్ల పాలిటెక్నిక్ డిప్లొమా, లేదా ఫిజిక్స్/కెమిస్ట్రీ లేకుండా గణితంతో MEC, లేదా వొకేషనల్ IT మార్గాలు.',
    limitationsEn:
      'Does not include Biology, so MBBS/BDS/B.Sc. Nursing/Agriculture clinical tracks generally require BiPC (or bridge Biology where permitted by state rules).',
    limitationsTe:
      'బయాలజీ ఉండదు కాబట్టి MBBS, నర్సింగ్ లేదా వ్యవసాయ డిగ్రీలకు సాధారణంగా BiPC అవసరం (కొన్ని బోర్డుల్లో అదనపు బ్రిడ్జ్ పరీక్షలు ఉండవచ్చు).',
    stateBoardNoteEn:
      'Availability of Computer Science/Economics as 5th/6th elective varies by CBSE, ICSE, Telangana BIE, and AP BIE institutions.',
    stateBoardNoteTe:
      'CBSE, ICSE, తెలంగాణ మరియు ఆంధ్రప్రదేశ్ ఇంటర్మీడియట్ బోర్డులలో ఐచ్ఛిక విషయాల లభ్యత కళాశాలలను బట్టి మారుతుంది.',
    sampleCareers: ['Software & AI Systems Builder', 'Civil & Sustainable Infrastructure Engineer', 'Armed Forces & NDA'],
    sourceUrl: 'https://www.ncs.gov.in/',
    lastVerifiedDate: '2026-12-01',
  },
  {
    id: 'bipc',
    code: 'BiPC',
    nameEn: 'BiPC — Biology, Physics & Chemistry',
    nameTe: 'BiPC — జీవశాస్త్రం, భౌతిక శాస్త్రం & రసాయన శాస్త్రం',
    subtitleEn: 'Senior Secondary Life Sciences & Health Stream (Classes 11–12)',
    subtitleTe: 'ఇంటర్మీడియట్ జీవశాస్త్ర & ఆరోగ్య విభాగం (11–12 తరగతులు)',
    leadsToEn:
      'Opens pathways toward Medicine & Allied Health (MBBS, BDS, AYUSH, Physiotherapy, Nursing, Pharmacy), Biotechnology, Agriculture & Horticulture, Environmental Sciences, Food Technology, and Psychology/Life Sciences.',
    leadsToTe:
      'వైద్యం & అనుబంధ ఆరోగ్య రంగాలు (MBBS, BDS, ఆయుష్, ఫిజియోథెరపీ, నర్సింగ్, ఫార్మసీ), బయోటెక్నాలజీ, వ్యవసాయ శాస్త్రం, పర్యావరణ శాస్త్రం మరియు ఫుడ్ టెక్నాలజీలకు దారితీస్తుంది.',
    prerequisitesEn:
      'Curiosity in living systems, Class 10 Biology and Chemistry; institutional cutoffs vary by board and state.',
    prerequisitesTe:
      'జీవశాస్త్రం మరియు రసాయన శాస్త్రంపై ఆసక్తి అవసరం; ప్రవేశ నియమాలు బోర్డు మరియు కళాశాల ఆధారంగా మారుతాయి.',
    alternativesEn:
      'Vocational Medical Lab Technology / Agriculture courses after Class 10, or taking Mathematics as an additional subject (PCMB) where schools allow.',
    alternativesTe:
      'మెడికల్ ల్యాబ్ టెక్నాలజీ లేదా వ్యవసాయ వొకేషనల్ కోర్సులు, లేదా పాఠశాల అనుమతిస్తే PCMB (మ్యాథ్స్ + బయాలజీ) తీసుకోవచ్చు.',
    limitationsEn:
      'Without Mathematics, core Engineering (B.Tech CSE/Mechanical) and Architecture entrances usually require separate Math qualification.',
    limitationsTe:
      'గణితం లేకపోవడం వల్ల చాలా ఇంజనీరింగ్ మరియు ఆర్కిటెక్చర్ కోర్సులకు అదనపు గణిత అర్హత అవసరం కావచ్చు.',
    stateBoardNoteEn:
      'Biotechnology/Agriculture options and NEET/EAPCET rules differ by state; verify current notifications with official portals.',
    stateBoardNoteTe:
      'రాష్ట్ర ప్రవేశ పరీక్షలు మరియు బయోటెక్నాలజీ ఐచ్ఛికాలు రాష్ట్రం మరియు బోర్డును బట్టి మారుతాయి.',
    sampleCareers: ['Healthcare & Allied Health', 'Pure Science & Biotechnology Researcher', 'Precision Agriculture & Agri-Tech'],
    sourceUrl: 'https://www.ncs.gov.in/',
    lastVerifiedDate: '2026-12-01',
  },
  {
    id: 'mec',
    code: 'MEC',
    nameEn: 'MEC — Mathematics, Economics & Commerce',
    nameTe: 'MEC — గణితం, ఆర్థిక శాస్త్రం & వాణిజ్యం',
    subtitleEn: 'Quantitative Commerce, Finance & Analytics Stream (Classes 11–12)',
    subtitleTe: 'గణిత ఆధారిత వాణిజ్య, ఆర్థిక & విశ్లేషణ విభాగం',
    leadsToEn:
      'Leads toward Chartered Accountancy (CA), Cost & Management Accounting (CMA), Company Secretary (CS), Economics (B.A./B.Sc. Hons), Actuarial Science, Finance/BBA/B.Com, Data Analytics, and Law (integrated BBA LL.B.).',
    leadsToTe:
      'చార్టర్డ్ అకౌంటెన్సీ (CA), CMA, CS, ఆర్థిక శాస్త్రం (Economics), యాక్చుయేరియల్ సైన్స్, BBA/B.Com, బిజినెస్ అనలిటిక్స్ మరియు లా (BBA LL.B.) మార్గాలకు ఉపయోగపడుతుంది.',
    prerequisitesEn:
      'Interest in numbers, logic, markets, and problem-solving; Class 10 Mathematics comfort helps.',
    prerequisitesTe:
      'సంఖ్యలు, ఆర్థిక విషయాలు మరియు తార్కిక విశ్లేషణపై ఆసక్తి ఉండాలి.',
    alternativesEn:
      'CEC (Commerce without Mathematics) or MPC followed by Commerce/Economics at undergraduate level.',
    alternativesTe:
      'గణితం లేకుండా CEC, లేదా MPC తర్వాత డిగ్రీలో ఎకనామిక్స్/కామర్స్ తీసుకోవచ్చు.',
    limitationsEn:
      'Does not include Physics or Chemistry, so Science/Engineering/Medical degrees are generally not accessible after MEC.',
    limitationsTe:
      'ఫిజిక్స్, కెమిస్ట్రీ లేకపోవడం వల్ల ఇంజనీరింగ్ లేదా వైద్య డిగ్రీలకు ఇది సరిపోదు.',
    stateBoardNoteEn:
      'In CBSE/ICSE, the equivalent is Commerce + Core/Applied Mathematics + Economics + Accountancy.',
    stateBoardNoteTe:
      'CBSE/ICSE లో ఇది కామర్స్ + అప్లైడ్/కోర్ మ్యాథ్స్ + ఎకనామిక్స్ + అకౌంటెన్సీగా ఉంటుంది.',
    sampleCareers: ['Chartered Accountancy, Finance & Analytics', 'Social Entrepreneurship', 'Climate Data & Sustainability Analyst'],
    sourceUrl: 'https://www.ncs.gov.in/',
    lastVerifiedDate: '2026-12-01',
  },
  {
    id: 'cec',
    code: 'CEC',
    nameEn: 'CEC / Humanities — Civics, Economics & Commerce (or Arts)',
    nameTe: 'CEC / హ్యుమానిటీస్ — పౌరశాస్త్రం, ఆర్థిక శాస్త్రం & వాణిజ్యం',
    subtitleEn: 'Commerce, Social Sciences, Policy & Humanities Stream (Classes 11–12)',
    subtitleTe: 'వాణిజ్యం, సామాజిక శాస్త్రాలు, చట్టం & కమ్యూనికేషన్ విభాగం',
    leadsToEn:
      'Leads toward Law (CLAT / 5-year BA LL.B.), Public Policy, Civil Services preparation foundation, Journalism & Mass Communication, Design (B.Des), Teaching/Education, B.Com/BBA, Psychology, and Social Work.',
    leadsToTe:
      'లా (BA LL.B.), పబ్లిక్ పాలసీ, జర్నలిజం & మీడియా, డిజైన్, బోధన, B.Com/BBA, సైకాలజీ మరియు సామాజిక సేవా రంగాలకు మార్గాలు అందిస్తుంది.',
    prerequisitesEn:
      'Interest in reading, society, governance, writing, trade, or creative communication.',
    prerequisitesTe:
      'సమాజం, పరిపాలన, రచన, కమ్యూనికేషన్ లేదా వ్యాపార వ్యవహారాలపై ఆసక్తి.',
    alternativesEn:
      'MEC (adds Mathematics for quantitative economics/finance) or CBSE Humanities (History, Political Science, Sociology, Psychology).',
    alternativesTe:
      'గణితంతో కూడిన MEC, లేదా చరిత్ర/రాజనీతి శాస్త్రం/సైకాలజీతో కూడిన హ్యుమానిటీస్ విభాగం.',
    limitationsEn:
      'Quantitative Economics/Data programs at certain universities require Mathematics in Class 12 — verify specific university eligibility.',
    limitationsTe:
      'కొన్ని విశ్వవిద్యాలయాల్లో ఎకనామిక్స్ లేదా డేటా కోర్సులకు 12వ తరగతిలో గణితం తప్పనిసరి కావచ్చు — తప్పక ధృవీకరించండి.',
    stateBoardNoteEn:
      'Telangana/AP BIE offer CEC and HEC; CBSE/ICSE offer customizable Humanities & Commerce combinations.',
    stateBoardNoteTe:
      'తెలంగాణ/ఆంధ్రప్రదేశ్ బోర్డులలో CEC/HEC అందుబాటులో ఉంటాయి; CBSE/ICSE లో విభిన్న హ్యుమానిటీస్ ఎంపికలు ఉంటాయి.',
    sampleCareers: ['Legal Studies & Constitutional Advocacy', 'Public Policy & Journalism', 'Visual Communication & UI/UX Design'],
    sourceUrl: 'https://www.ncs.gov.in/',
    lastVerifiedDate: '2026-12-01',
  },
  {
    id: 'vocational_nsqf',
    code: 'NSQF / Vocational',
    nameEn: 'Vocational / Skill-Aligned Senior Secondary (NSQF)',
    nameTe: 'వొకేషనల్ / నైపుణ్య ఆధారిత ఇంటర్మీడియట్ (NSQF)',
    subtitleEn: 'Applied Career-Ready Education alongside Class 11–12',
    subtitleTe: '11–12 తరగతులతో పాటు ప్రాక్టికల్ వృత్తి నైపుణ్య విద్య',
    leadsToEn:
      'Builds job-ready skills in IT/Software, Healthcare (MLT/Nursing Assistant), Agriculture, Retail, Tourism, Media, or Electronics while keeping higher-education (B.Voc / Degree) options open.',
    leadsToTe:
      'IT, హెల్త్‌కేర్, వ్యవసాయం, రిటైల్, మీడియా లేదా ఎలక్ట్రానిక్స్ రంగాల్లో ప్రాక్టికల్ నైపుణ్యాలతో పాటు B.Voc/డిగ్రీ ఉన్నత విద్యకు అవకాశం కల్పిస్తుంది.',
    prerequisitesEn:
      'Pass in Class 10 from a recognized board; strong preference for learning by doing.',
    prerequisitesTe:
      'గుర్తింపు పొందిన బోర్డు నుండి 10వ తరగతి ఉత్తీర్ణత; ప్రాక్టికల్ అభ్యాసంపై ఆసక్తి.',
    alternativesEn:
      'Polytechnic Diploma (3 years) or ITI Certificate (1–2 years) or combining an NSQF skill subject in CBSE Class 11–12.',
    alternativesTe:
      '3 ఏళ్ల పాలిటెక్నిక్ డిప్లొమా, 1–2 ఏళ్ల ITI, లేదా CBSE లో వొకేషనల్ ఐచ్ఛిక విషయం.',
    limitationsEn:
      'Vocational streams vary significantly by district and college; some professional degrees require bridge courses in Math/Science.',
    limitationsTe:
      'కోర్సుల లభ్యత జిల్లా మరియు కళాశాలను బట్టి మారుతుంది; కొన్ని వృత్తిపరమైన డిగ్రీలకు బ్రిడ్జ్ కోర్సులు అవసరం కావచ్చు.',
    stateBoardNoteEn:
      'Check State Vocational Education portals (BIEAP/TSBIE) or CBSE Skill Education modules for exact school lists.',
    stateBoardNoteTe:
      'రాష్ట్ర ఇంటర్మీడియట్ వొకేషనల్ బోర్డు లేదా CBSE స్కిల్ ఎడ్యుకేషన్ జాబితాను తనిఖీ చేయండి.',
    sampleCareers: ['Precision Agriculture & Agri-Tech', 'Renewable Energy & Mechatronics Technician', 'Sports Coaching'],
    sourceUrl: 'https://www.skillindiadigital.gov.in/',
    lastVerifiedDate: '2026-12-01',
  },
  {
    id: 'polytechnic',
    code: 'Polytechnic',
    nameEn: 'Polytechnic Engineering / Technical Diploma (3 Years)',
    nameTe: 'పాలిటెక్నిక్ ఇంజనీరింగ్ / టెక్నికల్ డిప్లొమా (3 ఏళ్లు)',
    subtitleEn: 'Hands-On Engineering & Technology Track Immediately After Class 10',
    subtitleTe: '10వ తరగతి తర్వాత నేరుగా ప్రాక్టికల్ టెక్నికల్ డిప్లొమా',
    leadsToEn:
      'Leads to Junior Engineer / Technician roles after 3 years OR lateral entry directly into the 2nd year of B.Tech/B.E. (via state lateral-entry exams like ECET), or specialized fields like Animation, Fashion, or Civil/ECE/CSE.',
    leadsToTe:
      '3 ఏళ్ల తర్వాత జూనియర్ ఇంజనీర్/టెక్నీషియన్ ఉద్యోగాలు లేదా ECET వంటి పరీక్షల ద్వారా నేరుగా B.Tech 2వ సంవత్సరంలో ప్రవేశానికి దారితీస్తుంది.',
    prerequisitesEn:
      'Class 10 pass (often with state polytechnic entrance such as POLYCET in Telangana/AP or state equivalents).',
    prerequisitesTe:
      '10వ తరగతి ఉత్తీర్ణత మరియు రాష్ట్ర పాలిటెక్నిక్ ప్రవేశ పరీక్ష (ఉదా. POLYCET).',
    alternativesEn:
      'MPC (11–12) followed by 4-year B.Tech, or ITI for shorter 1–2 year trade specialization.',
    alternativesTe:
      'MPC తర్వాత 4 ఏళ్ల B.Tech, లేదా 1–2 ఏళ్ల ITI శిక్షణ.',
    limitationsEn:
      'Focuses early on a single technical branch; switching to non-engineering degrees (like MBBS or pure arts) later is less straightforward.',
    limitationsTe:
      'ఒకే సాంకేతిక శాఖపై ప్రారంభంలోనే దృష్టి ఉంటుంది; తర్వాత మెడికల్ వంటి పూర్తి భిన్న రంగాలకు మారడం సులభం కాదు.',
    stateBoardNoteEn:
      'Admissions, branch availability, and lateral entry rules are governed by each state’s State Board of Technical Education (SBTET).',
    stateBoardNoteTe:
      'ప్రవేశాలు మరియు శాఖల లభ్యత రాష్ట్ర సాంకేతిక విద్యా మండలి (SBTET) నియమాలపై ఆధారపడి ఉంటాయి.',
    sampleCareers: ['Civil & Sustainable Infrastructure Engineer', 'Renewable Energy & Mechatronics Technician', 'Software & AI Systems Builder'],
    sourceUrl: 'https://www.aicte-india.org/',
    lastVerifiedDate: '2026-12-01',
  },
  {
    id: 'iti',
    code: 'ITI',
    nameEn: 'ITI — Industrial Training Institute (1–2 Years)',
    nameTe: 'ITI — పారిశ్రామిక శిక్షణ సంస్థ (1–2 ఏళ్లు)',
    subtitleEn: 'Certified Skilled Trades & Apprenticeship Pathway After Class 10',
    subtitleTe: '10వ తరగతి తర్వాత నైపుణ్య వృత్తి శిక్షణ & అప్రెంటిస్‌షిప్',
    leadsToEn:
      'Leads to NCVT/SCVT certified skilled roles (Electrician, Fitter, Solar Technician, Machinist, COPA Computer Operator, Welder, Mechanic), apprenticeships in PSUs/industries, self-employment, and lateral bridge to Polytechnic.',
    leadsToTe:
      'ఎలక్ట్రీషియన్, సోలార్ టెక్నీషియన్, ఫిట్టర్, COPA కంప్యూటర్ ఆపరేటర్ వంటి NCVT/SCVT సర్టిఫైడ్ వృత్తి నిపుణులుగా పరిశ్రమల్లో లేదా స్వయం ఉపాధిలో ఎదగడానికి తోడ్పడుతుంది.',
    prerequisitesEn:
      'Class 8 or Class 10 pass depending on trade; minimum age criteria apply per DGT norms.',
    prerequisitesTe:
      'ట్రేడ్ ఆధారంగా 8వ లేదా 10వ తరగతి ఉత్తీర్ణత మరియు DGT వయస్సు నియమాలు.',
    alternativesEn:
      '3-year Polytechnic Diploma or Senior Secondary Vocational (NSQF) if you want Class 12 equivalency alongside skills.',
    alternativesTe:
      '12వ తరగతి సమానత్వంతో పాటు శిక్షణ కావాలంటే NSQF వొకేషనల్ లేదా పాలిటెక్నిక్ డిప్లొమా.',
    limitationsEn:
      'Does not automatically equal Class 12 unless combined with NIOS/state board language bridge exams; verify equivalency rules.',
    limitationsTe:
      'అదనపు బోర్డు పరీక్షలు లేకుండా స్వయంగా 12వ తరగతికి సమానం కాదు; విశ్వవిద్యాలయ నియమాలను తనిఖీ చేయాలి.',
    stateBoardNoteEn:
      'Trade availability differs across Government and Private ITIs by district; check NCVT MIS / State Employment portals.',
    stateBoardNoteTe:
      'ప్రభుత్వ మరియు ప్రైవేట్ ITI లలో ట్రేడ్‌లు జిల్లాను బట్టి మారుతాయి; NCVT MIS పోర్టల్‌లో చూడండి.',
    sampleCareers: ['Renewable Energy & Mechatronics Technician', 'Social Entrepreneurship & Rural Venture'],
    sourceUrl: 'https://www.ncvtmis.gov.in/',
    lastVerifiedDate: '2026-12-01',
  },
];
