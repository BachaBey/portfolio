// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: 'Mohamed Amine Bacha',
  first: 'Mohamed Amine',
  last: 'Bacha',
  role: 'Computer Systems Engineering Student',
  tagline: 'Robotics · Embedded · AI · Fabrication',
  location: 'Tunis, Tunisia',
  photo: './photo.webp',
  avatar: './avatar.webp',
  resume: './Mohamed_Amine_Bacha_Resume.pdf',
  resumeName: 'Mohamed_Amine_Bacha_Resume.pdf',
  email: 'mohamedamine.bacha24@medtech.tn',
  phone: '+216 94 285 525',
  phoneHref: 'tel:+21694285525',
  linkedin: 'https://www.linkedin.com/in/mohamed-amine-bacha',
  github: 'https://github.com/BachaBey',
}

// rotating words in the hero ("I build ...")
export const heroWords = ['autonomous robots', 'embedded systems', 'IoT devices', 'AI-powered tools', 'communities']

export const about = {
  lead: 'I like building things you can hold, and more and more, things that move on their own.',
  paragraphs: [
    'I study Computer Systems Engineering at MedTech (South Mediterranean University) on a full excellence scholarship.',
    'Robotics is what I care about most, especially autonomous robots: machines that sense their surroundings, decide and act on their own. I am also interested in AI, mainly where it helps a robot perceive and make decisions. I won a swarm robotics hackathon and placed in robotics challenges at TSYP and TRSYP.',
    'I chair the IEEE SMU Student Branch, which has grown from 125 to 300 members. Outside of engineering, I have played the violin since 2010 and taught it to more than 60 students.',
  ],
  languages: ['Arabic · native', 'French · fluent', 'English · C1'],
}

// the two sliding rows under the About section
export const marquee = {
  top: ['Autonomous robots', 'Swarm robotics', 'Embedded AI', 'Sensors to decisions', 'Robots that think'],
  bottom: ['Design', 'Solder', 'Print', 'Code', 'Lead', 'Teach', 'Ship'],
}

// Event photos for a sliding gallery. Drop images in public/gallery/ and list them here, e.g.
// { src: './gallery/ieeextreme.jpg', caption: 'IEEEXtreme 19.0 at SMU' }
// The gallery stays hidden while this list is empty.
export const gallery = []

export const education = [
  {
    school: 'South Mediterranean University · MedTech',
    degree: 'Engineering Degree, Computer Systems Engineering (Year 2)',
    date: '2024 – 2028',
    note: 'Full Excellence Scholarship, covering the full program',
  },
  {
    school: 'Manouba School of Engineering',
    degree: 'Preparatory Cycle, Year 1',
    date: '2023 – 2024',
  },
]

export const experience = [
  {
    role: 'Student Support & Product Liaison',
    org: 'SMU App · Information Systems Dept.',
    type: 'Part-time',
    date: 'Aug 2026 – Present',
    current: true,
    points: [
      'Support 40+ students on the SMU App, troubleshooting issues and walking them through features.',
      'Triage and report bugs to the dev team. I am the link between users and developers.',
      'Run feedback meetings with students and turn recurring pain points into UX proposals.',
    ],
    tags: ['Product', 'UX', 'QA'],
  },
  {
    role: 'VR Development Intern',
    org: 'Mediterranean School of Health (MSH)',
    type: 'Internship',
    date: 'Jun – Jul 2026',
    points: [
      'Designed and built a VR clinical simulation platform for nursing students on Meta Quest 2, with 2 complete scenarios, hand + controller interaction and custom 3D medical assets.',
      'Integrated an AI engine (Python/FastAPI): a professor uploads a procedure document and the simulation adapts to it. New scenarios need no extra development.',
      'Built a React/Vite dashboard for professors and students on a Node.js/Socket.IO backend.',
    ],
    tags: ['Unity', 'C#', 'FastAPI', 'React', 'Socket.IO'],
  },
  {
    role: '3D Printing Trainer & Repair Technician',
    org: '3D Machinery Tunisia',
    type: 'Part-time',
    date: 'Jul 2025 – Jul 2026',
    points: [
      'Trained 50+ people to operate and maintain FDM printers.',
      'Repaired and serviced 40+ printers (Bambu Lab, Artillery, Creality) and advised clients on materials and slicer settings.',
    ],
    tags: ['FDM', 'Hardware', 'Training'],
  },
  {
    role: 'Microcontroller Security Intern',
    org: 'Next Step IT',
    type: 'Internship',
    date: 'May – Jun 2025',
    points: [
      'Simulated 5 attack types on ESP8266/ESP32 devices, including OTA firmware theft and downgrade attacks.',
      'Built a 4-device test network to study wireless vulnerabilities.',
      'Extracted firmware and documented 3 critical flaws allowing unauthorized access.',
    ],
    tags: ['IoT security', 'ESP32', 'Firmware'],
  },
  {
    role: 'Founder',
    org: 'Real Touch 3D Printing',
    type: 'Own business',
    date: 'Mar 2025 – Present',
    current: true,
    points: [
      'Delivered 200+ custom pieces (figurines, trophies, mechanical parts) to 50+ customers, including clubs and tournaments.',
      'Modeled and sliced 100+ unique designs.',
    ],
    tags: ['Business', 'CAD', 'Fabrication'],
  },
  {
    role: 'IT Officer',
    org: 'SMU Student Life Department',
    type: 'Part-time',
    date: 'Dec 2024 – Feb 2026',
    points: [
      'IT and audiovisual setup (sound, mixing consoles, large screens) for 30+ hackathons, 50+ workshops and 20 major events.',
    ],
    tags: ['AV', 'IT support', 'Events'],
  },
  {
    role: 'Web Development Intern',
    org: 'ASQII · HealthTech Startup',
    type: 'Internship',
    date: 'Jun – Jul 2024',
    points: [
      'Designed Figma interfaces and built web dashboards to start, monitor and manage chemotherapy medicine-preparation machines. The project was completed and delivered.',
      'Worked with electronic and mechanical engineers to integrate the software with the machine.',
    ],
    tags: ['Figma', 'Web', 'HealthTech'],
  },
]

export const clubs = {
  featured: {
    role: 'Chair',
    org: 'IEEE SMU Student Branch',
    date: 'Jan 2026 – Present',
    from: 125,
    to: 300,
    points: [
      'Organized 70+ events with the branch since 2024.',
      'Managed every sub-unit: RAS, CS, WIE and the PES × IAS × IES Joint Chapter.',
      'Built a dashboard so members can track events and opportunities across the IEEE community.',
    ],
  },
  roles: [
    {
      role: 'Founding Member',
      org: 'IEEE HKN · Nu Tau Chapter',
      date: 'Feb 2026 – Present',
      text: 'Life member of IEEE-Eta Kappa Nu, the IEEE honor society. Nu Tau is the first HKN chapter in Tunisia.',
      photo: './wins/hkn.webp',
    },
    {
      role: 'Technical Trainer',
      org: 'SMU Clubs',
      date: '2025 – Present',
      text: '10+ workshops across clubs, an Arduino line-follower workshop for kids aged 11–15 (10 teams), and trainer at the TechRevive Hackathon.',
    },
    {
      role: 'Super User',
      org: 'SMU Maker Space',
      date: 'Jan – Dec 2025',
      text: 'Helped students with soldering, 3D modeling and printing, and debugged their end-of-year engineering projects.',
    },
    {
      role: 'Ambassador · Logistics Lead',
      org: 'IEEEXtreme 19.0 & 18.0',
      date: '2024 – 2025',
      text: 'Ambassador for IEEEXtreme 19.0 and logistics lead for the 18.0 edition hosted at SMU.',
    },
    {
      role: 'Technical Lead',
      org: 'GDG SMU',
      date: 'Sep – Nov 2024',
      text: 'Led the technical track of the Google Developer Group on campus.',
    },
  ],
  memberships: ['Securinets SMU', 'SMU Music Club', 'IEEE MSE SB', 'GDSC', 'ENSI Music Club'],
}

export const achievements = [
  { place: 1, title: 'TRSYP 3.0 · Non-Technical Challenge', detail: 'Plus 2nd place in the Technical Challenge', date: 'Oct 2026' },
  { place: 1, title: 'MedTech Project Day 2026', detail: 'ThermoGo, a smart wireless thermometer', date: '2026', photo: './wins/projectday2026.webp' },
  { place: 1, title: 'MedTech Project Day 2025', detail: 'SecureFit, a smart bike lock', date: '2025', photo: './wins/projectday2025.webp' },
  { place: 1, title: '“RoboGenesis” Swarm Robotics Hackathon', detail: 'Swarm robotics', date: 'Jun 2025', photo: './wins/robogenesis.webp' },
  { place: 2, title: 'TRSYP 3.0 · Technical Challenge', detail: 'Tunisian Robotics Summit for Young Professionals', date: 'Oct 2026', photo: './wins/trsyp.webp' },
  { place: 2, title: '“WeHelp” Hackathon · IEEE WIE SMU', detail: 'Social-impact hackathon', date: 'Feb 2026', photo: './wins/wehelp.webp' },
  { place: 2, title: 'IEEE RAS × VTS Technical Challenge', detail: 'TSYP Congress', date: 'Dec 2025', photo: './wins/tsyp.webp' },
  { place: 'R', title: 'Rising Star Award', detail: 'IEEE SMU Computer Society Chapter', date: 'Feb 2025' },
  { place: 4, title: 'Top 4 of 14 teams · “WeHelp” 24h Hackathon', detail: 'Finalist', date: 'Feb 2024' },
  { place: 'C', title: 'Winning captain · IEEE MSE SB Debate', detail: 'Led a team of 10', date: 'Oct 2023' },
]

export const projects = [
  {
    title: 'ThermoGo',
    kicker: '1st place · MedTech Project Day 2026',
    text: 'A smart wireless thermometer, built end to end: ESP32 firmware, custom PCB, 3D-printed enclosure, and a React Native app with live readings, charts, alerts and an AI assistant, on Supabase.',
    tags: ['ESP32', 'PCB', 'React Native', 'Supabase', 'Fusion 360'],
    links: [
      { label: 'Live', href: 'https://thermogo-brand.vercel.app' },
      { label: 'App', href: 'https://github.com/BachaBey/ThermoGo' },
      { label: 'Docs', href: 'https://github.com/BachaBey/ThermoGo-Documentation' },
    ],
    accent: '#2aa3c9',
    media: { kind: 'phones', images: ['./projects/thermogo_app_chart.webp', './projects/thermogo_app_status.webp', './projects/thermogo_app_alerts.webp'] },
  },
  {
    title: 'BranchFlow',
    kicker: 'IEEE SMU Student Branch · 190+ accounts',
    text: 'The platform that runs our IEEE student branch. Officers manage tasks, award submissions, events, feedback and member scoring. Members get their own portal with an events calendar, opportunities, badges, a suggestions box and a QR code for event check-in.',
    tags: ['Next.js', 'Supabase', 'Resend', 'Vercel', 'QR check-in'],
    links: [{ label: 'Live', href: 'https://branchflow-ieee-smu.vercel.app' }],
    accent: '#3a8fd6',
    media: { kind: 'browser', images: ['./projects/branchflow_dashboard.webp', './projects/branchflow_member.webp'] },
  },
  {
    title: 'Turbo Kart Arena',
    kicker: 'Computer Networks · CS411',
    text: 'An online kart racer on raw TCP and UDP sockets: pseudo-3D Mode-7 rendering, up to 6 racers per room, split-screen, ghost runs, a persistent leaderboard and a cloud server on Azure.',
    tags: ['Python', 'TCP/UDP', 'Pygame', 'Azure'],
    links: [{ label: 'Code', href: 'https://github.com/BachaBey/Racing-Karts' }],
    accent: '#d94bff',
    media: { kind: 'wide', images: ['./projects/kart_neon.webp', './projects/kart_sunny.webp'] },
  },
  {
    title: 'SecureFit',
    kicker: '1st place · MedTech Project Day 2025',
    text: 'A smart bike lock with two journeys, rent or own, and the web app that unlocks it and tracks rides.',
    tags: ['IoT', 'Hardware', 'Firebase', 'Web'],
    links: [{ label: 'Code', href: 'https://github.com/BachaBey/SecureFit' }],
    accent: '#5b5bff',
    media: { kind: 'phones', images: ['./projects/securefit.webp'] },
  },
  {
    title: 'VR Clinical Simulator',
    kicker: 'Internship · Mediterranean School of Health',
    text: 'Nursing students practise clinical procedures on Meta Quest 2. An AI engine reads a professor’s procedure document and adapts the scenario to it, and a live dashboard tracks grades and feedback.',
    tags: ['Unity', 'C#', 'Meta Quest 2', 'FastAPI', 'Socket.IO'],
    links: [],
    note: 'Internship project · code private',
    accent: '#3ddc97',
  },
  {
    title: 'Chemo-prep Dashboards',
    kicker: 'Internship · ASQII HealthTech',
    text: 'Interfaces designed in Figma, then built as web dashboards to start, monitor and manage chemotherapy medicine-preparation machines. Project completed and delivered.',
    tags: ['Figma', 'Web', 'HealthTech'],
    links: [{ label: 'Code', href: 'https://github.com/BachaBey/internshipInterface' }],
    accent: '#2f6bd8',
    media: { kind: 'browser', images: ['./projects/chemo_login.webp'] },
  },
]

export const moreProjects = [
  { title: 'SmartPlug', meta: 'IoT plug controlled from the web', href: 'https://github.com/BachaBey/SmartPlug', tags: 'Firebase · JS', preview: './projects/smartplug.webp' },
  { title: 'Green House', meta: 'Raspberry Pi greenhouse monitor', href: 'https://github.com/BachaBey/Green-House-project', tags: 'Python · Flask' },
  { title: 'Lakahni', meta: 'Vaccine reminder platform · 24h hackathon', href: 'https://www.behance.net/gallery/202165497/Lakahni-vaccine-reminder-platform', tags: 'Figma' },
  { title: 'optimalTime', meta: 'GenAI healthcare hackathon · speech-to-text', href: 'https://github.com/BachaBey/optimalTime', tags: 'Python · ML' },
]

// the four numbers under the About section (counts follow the lists above automatically)
export const stats = [
  { value: achievements.length, suffix: '', label: 'awards & honors' },
  { value: 120, suffix: '+', label: 'events organized since 2024' },
  { value: experience.length, suffix: '', label: 'professional experiences' },
  { value: projects.length + moreProjects.length, suffix: '+', label: 'projects built' },
]

// the photo reel in the Achievements section (in this order)
export const wins = [
  { photo: './wins/robogenesis.webp', rank: '1st', title: 'RoboGenesis', sub: 'Swarm Robotics Hackathon', date: 'Jun 2025' },
  { photo: './wins/projectday2026.webp', rank: '1st', title: 'Project Day 2026', sub: 'ThermoGo · MedTech', date: '2026' },
  { photo: './wins/trsyp.webp', rank: '1st & 2nd', title: 'TRSYP 3.0', sub: 'Non-Technical & Technical Challenges', date: 'Oct 2026' },
  { photo: './wins/projectday2025.webp', rank: '1st', title: 'Project Day 2025', sub: 'SecureFit · MedTech', date: '2025' },
  { photo: './wins/tsyp.webp', rank: '2nd', title: 'RAS × VTS Challenge', sub: 'TSYP Congress', date: 'Dec 2025' },
  { photo: './wins/wehelp.webp', rank: '2nd', title: 'WeHelp Hackathon', sub: 'IEEE WIE SMU', date: 'Feb 2026' },
]

// project close-ups (opened by clicking a project card): problem → what I built → result
export const closeups = {
  ThermoGo: {
    problem: 'Keep an eye on a room’s temperature and humidity from anywhere, and get warned the moment a reading leaves its range or the sensor runs low on battery.',
    built: [
      'ESP32 firmware that reads the sensor and streams the data wirelessly.',
      'A custom PCB and a 3D-printed enclosure designed in Fusion 360.',
      'A React Native app with live readings, history charts, alerts and an AI assistant you can ask about your device.',
      'Supabase as the backend for devices, readings and accounts.',
    ],
    result: '1st place at MedTech Project Day 2026. The brand site, the app code and the full documentation are online.',
    gallery: [
      { src: './projects/thermogo_app_status.webp', caption: 'Live status: temperature and humidity', tall: true },
      { src: './projects/thermogo_app_chart.webp', caption: 'Temperature history', tall: true },
      { src: './projects/thermogo_app_alerts.webp', caption: 'Alerts: out-of-range readings and low battery', tall: true },
      { src: './wins/projectday2026.webp', caption: '1st place, MedTech Project Day 2026' },
    ],
  },
  BranchFlow: {
    problem: 'A 300-member IEEE student branch has many officers, events, tasks and award submissions to keep track of, and members need one place to follow everything.',
    built: [
      'An officer dashboard for tasks, events, award submissions, feedback and member scoring.',
      'A member portal with an events calendar, opportunities, badges and a suggestions box.',
      'QR codes for event check-in, and email notifications through Resend.',
      'Next.js and Supabase, deployed on Vercel.',
    ],
    result: 'In daily use by IEEE SMU Student Branch, with 190+ accounts.',
    gallery: [
      { src: './projects/branchflow_dashboard.webp', caption: 'Officer dashboard' },
      { src: './projects/branchflow_member.webp', caption: 'Member portal' },
    ],
  },
  'Turbo Kart Arena': {
    problem: 'Computer Networks course project (CS411): a real-time multiplayer game built directly on sockets, without a game-networking library.',
    built: [
      'Networking on raw TCP and UDP sockets.',
      'A pseudo-3D Mode-7 renderer in Pygame.',
      'Rooms of up to 6 racers, split-screen, ghost runs and a persistent leaderboard.',
      'A cloud server hosted on Azure.',
    ],
    result: 'A playable online racer. The code is public on GitHub.',
    gallery: [
      { src: './projects/kart_neon.webp', caption: 'Neon track' },
      { src: './projects/kart_sunny.webp', caption: 'Sunny track' },
    ],
  },
  SecureFit: {
    problem: 'A bike lock that works for two kinds of riders: people who rent a bike and people who own one.',
    built: [
      'The lock hardware (IoT).',
      'A web app that unlocks the bike and tracks rides, on Firebase.',
      'Two user journeys in the app: rent or own.',
    ],
    result: '1st place at MedTech Project Day 2025.',
    gallery: [
      { src: './projects/securefit.webp', caption: 'Choosing a journey: rent or own', tall: true },
      { src: './wins/projectday2025.webp', caption: '1st place, MedTech Project Day 2025' },
    ],
  },
  'VR Clinical Simulator': {
    problem: 'Nursing students need to practise clinical procedures many times, and every new scenario normally means new development work.',
    built: [
      'A VR simulation on Meta Quest 2 (Unity, C#) with 2 complete scenarios, hand and controller interaction and custom 3D medical assets.',
      'An AI engine (Python, FastAPI): a professor uploads a procedure document and the simulation adapts to it.',
      'A React/Vite dashboard for professors and students on a Node.js/Socket.IO backend.',
    ],
    result: 'New scenarios need no extra development. Built during my internship at the Mediterranean School of Health. The code is private.',
    gallery: [],
  },
  'Chemo-prep Dashboards': {
    problem: 'Operators needed clear interfaces to start, monitor and manage chemotherapy medicine-preparation machines.',
    built: [
      'Interfaces designed in Figma.',
      'Web dashboards built from those designs.',
      'Worked with the electronic and mechanical engineers to integrate the software with the machine.',
    ],
    result: 'Completed and delivered during my internship at ASQII HealthTech.',
    gallery: [
      { src: './projects/chemo_login.webp', caption: 'Login screen' },
    ],
  },
}
