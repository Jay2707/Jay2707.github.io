/* Projects, tools and path. The words on the other pages are in index.html. */
const GH = 'https://github.com/Jay2707/';
const PROJECTS = [
  {id:'stadiumpulse', title:'StadiumPulse', kind:'AI assistant', stack:'Next.js, Gemini, Groq', y:2026, m:7,
   text:'One AI assistant for a World Cup stadium. Fans, volunteers and staff each get their own role, and it still answers when the AI services are down. Built solo for the GenAI Exchange Hackathon.',
   points:['Six roles share a single API route','Tries Gemini, then Groq, then a built-in answer','25 passing tests; gate and shuttle numbers are simulated'],
   links:[['Open the live app','https://stadium-pulse-8.vercel.app/'],['View on GitHub',GH+'Stadium-Pulse']]},
  {id:'clarus', title:'Clarus', kind:'Insurance policy reader', stack:'React, TypeScript, ONNX Runtime', y:2026, m:12,
   text:'Ask your insurance policy a question. Clarus finds the clause that pays, then the limits, waiting periods and exclusions that cut it down, and marks each one on the PDF page.',
   points:['Runs in the browser, so the PDF is never uploaded','Follows the clauses each answer points to, not just similar words','Found every clause needed for 24 of 28 unseen questions on a made-up travel policy'],
   links:[['Open the live app','https://jay2707.github.io/clarus/'],['View on GitHub',GH+'clarus']]},
  {id:'hunch', title:'Hunch', kind:'AI writing checker', stack:'JavaScript, ONNX Runtime', y:2026, m:12,
   text:'Check what an AI wrote before you send it. Hunch ties each sentence to its line in the source document, and shows which ones hold, which say something else and which aren’t there at all.',
   points:['Runs in the browser, with no account and no server','Caught 99% of changed numbers and dates in a test on real AI summaries','Still misses subtle mistakes, such as two names swapped'],
   links:[['Open the live app','https://jay2707.github.io/hunch/'],['View on GitHub',GH+'hunch']]},
  {id:'brics', title:'BRICS Climate', kind:'Early-warning web app', stack:'React, TypeScript, MySQL', y:2026, m:8,
   text:'A warning desk for smoke and bad air that crosses borders. Local reports are checked, turned into a briefing, and sent only after a person approves them. A hackathon prototype.',
   points:['Five cities and five roles, checked on the server','No alert goes out without a recorded approval','Typed from the database to the screen'],
   links:[['View on GitHub',GH+'brics-climate-intelligence']]},
  {id:'agriculture', title:'Precision Agriculture', kind:'Plant health web app', stack:'React, Express, MySQL', y:2026, m:9,
   text:'Upload a photo of a sick plant, find out what is wrong and how to treat it. A university project by a team of six, started from a credited open-source app.',
   points:['Plant.id identifies the disease from the photo','A language model writes natural and organic treatments','Includes a voice assistant and a weather dashboard'],
   links:[['View on GitHub',GH+'Precision-Agriculture']]},
  {id:'edusimplify', title:'EduSimplify AI', kind:'Study assistant', stack:'IBM watsonx, Express', y:2026, m:9,
   text:'Paste in a hard piece of course text and get it back at the level you need, from elementary school to graduate. It then quizzes you on what you read.',
   points:['Five education levels','Writes multiple-choice questions from the simplified text','Caches access tokens and limits requests to keep costs down'],
   links:[['View on GitHub',GH+'CourseContentSimplificationAgent']]},
  {id:'fintrack', title:'FinTrack', kind:'Desktop finance app', stack:'Java, Swing', y:2026, m:9,
   text:'Tracks income, spending and budgets, and warns you the moment you go over a limit. Built for my Programming in Java course.',
   points:['A command line and a desktop app share the same logic','Budget alerts built with the observer pattern','Salted password hashing, and a simple forecast of next month'],
   links:[['View on GitHub',GH+'fintrack']]},
  {id:'chatwithcode', title:'Chat with Code', kind:'Code search with AI', stack:'Python, LlamaIndex, Streamlit', y:2026, m:3,
   text:'Point it at a GitHub repository and ask questions about the code in plain English. It finds the right files first, then answers from them.',
   points:['Splits code by its structure, not by line count','Searches by meaning and answers with Qwen3-Coder','Checks each answer with Cleanlab Codex'],
   links:[['View on GitHub',GH+'Chat-with-Code']]},
  {id:'jarvis', title:'Jarvis', kind:'Voice assistant', stack:'Python, OpenAI API', y:2025, m:11,
   text:'Say its name and it wakes up. Jarvis opens websites, plays songs, reads the news and answers questions out loud.',
   points:['Listens for a wake word','Google speech recognition in, gTTS voice out','Hands open questions to the OpenAI API'],
   links:[['View on GitHub',GH+'Jarvis']]}
];
const TOOLS = [
  ['Languages','Python, Java, C, C++, JavaScript, TypeScript'],
  ['AI and ML','Gemini, Groq, OpenAI, watsonx, LlamaIndex, TensorFlow, ONNX Runtime'],
  ['Web','HTML, CSS, React, Next.js, Tailwind CSS, Framer Motion'],
  ['Backend','Node.js, Express, REST APIs, SQL, MySQL'],
  ['Tools','Git, GitHub, Vite, Vercel, Streamlit, IBM Cloud']
];
const PATH = [
  ['Experience',[
    ['Intern','InAmigos Foundation','Data analytics and web development'],
    ['Dec 2026','ICPC Huawei Challenge','Solo, on Codeforces'],
    ['Aug 2026','Build with AI: Code for Communities','Clean air track'],
    ['Jul 2026','GenAI Exchange Hackathon','Google and Hack2Skill, solo'],
    ['2026','Smart VIT Hackathon','CROPIC, crop evidence for insurance claims'],
    ['Club','UI/UX Club','PR and outreach team']]],
  ['Education',[
    ['2029','B.Tech, CSE (AI-ML)','VIT Bhopal University'],
    ['Study','Coursework','Java and OOP, operating systems, digital logic, discrete mathematics']]],
  ['Certifications',[
    ['Sep 2026','Internship in Emerging Technologies','4 weeks, Edunet Foundation with AICTE and IBM SkillsBuild'],
    ['Intern','VOIS internship','Certificate of completion'],
    ['Course','Cloud Computing','NPTEL, IIT Kharagpur'],
    ['Course','AI-ML','VITyarthi'],
    ['Course','Python Programming','VITyarthi']]]
];
