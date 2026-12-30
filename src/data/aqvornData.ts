export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  details: string;
  capabilities: string[];
  iconKey:
    | 'web'
    | 'ai'
    | 'software'
    | 'robotics'
    | 'iot'
    | 'embedded'
    | 'electronics'
    | 'spatial';
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  statusLabel: 'Concept Demonstration';
  shortDesc: string;
  overview: string;
  architecture: string[];
  serviceLink: string;
  image?: string;
  visualType?: 'software' | 'embedded' | 'spatial';
}

export type ProjectCategory =
  | 'All'
  | 'AI & Intelligent Systems'
  | 'Robotics & Automation'
  | 'Smart Electronics'
  | 'IoT Solutions'
  | 'Web & Software'
  | 'Embedded Systems';

export const COMPANY = {
  name: 'AQVORN',
  tagline: 'Build. Innovate. Transform.',
  industry: 'Technology, Electronics & Innovation',
  founder: 'Abhijith Shettigar',
  founderTitle: 'Founder & Technology Innovator',
  location: 'Bailuru, Karnataka, India',
  shortLocation: 'Bailuru, India',
  email: 'shettigarabhijith7@gmail.com',
  phoneDisplay: '+91 8197208381',
  phoneRaw: '918197208381',
  labImage: '/src/assets/images/aqvorn_innovation_lab_1798644577822.jpg',
  socials: [
    { label: 'LinkedIn', href: '#contact', handle: 'Configure LinkedIn URL' },
    { label: 'GitHub', href: '#contact', handle: 'Configure GitHub URL' },
    { label: 'Instagram', href: '#contact', handle: 'Configure Instagram URL' },
    { label: 'YouTube', href: '#contact', handle: 'Configure YouTube URL' },
  ],
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'web-development',
    number: '01',
    title: 'Web Development',
    shortDesc: 'Responsive web platforms, product portals, and interactive digital interfaces engineered for clarity and speed.',
    details: 'We architect modern, accessible, and fast-loading web platforms tailored for ambitious technology brands, hardware products, and custom enterprise workflows.',
    capabilities: [
      'Static & cloud-ready web applications',
      'Interactive product showcases & portals',
      'Performance optimization & mobile-first UX',
      'Custom design systems & responsive layouts',
    ],
    iconKey: 'web',
  },
  {
    id: 'ai-solutions',
    number: '02',
    title: 'AI Solutions',
    shortDesc: 'Applied machine intelligence, computer vision concepts, and workflow automation built around real operational needs.',
    details: 'From intelligent data classification to visual perception pipelines, we focus on practical AI systems that reduce manual effort and elevate decision-making.',
    capabilities: [
      'Intelligent automation pipelines',
      'Computer vision & spatial perception concepts',
      'Custom data analysis tooling',
      'Human-in-the-loop assistant workflows',
    ],
    iconKey: 'ai',
  },
  {
    id: 'software-engineering',
    number: '03',
    title: 'Software Engineering',
    shortDesc: 'Reliable desktop, cloud, and control software designed with clean architecture and long-term maintainability.',
    details: 'We engineer full-lifecycle software platforms connecting user interfaces, hardware telemetry, APIs, and business logic with disciplined code quality.',
    capabilities: [
      'Modular application architecture',
      'Control dashboards & diagnostics interfaces',
      'System integration & API connectivity',
      'Cross-platform utility software',
    ],
    iconKey: 'software',
  },
  {
    id: 'robotics',
    number: '04',
    title: 'Robotics',
    shortDesc: 'Robotic kinematics, actuator integration, autonomous mobility prototypes, and intelligent control logic.',
    details: 'Bridging mechanical precision with responsive software, our robotics work focuses on modular control architectures, sensor fusion, and motion prototyping.',
    capabilities: [
      'Multi-axis robotic arm control concepts',
      'Autonomous navigation & sensor integration',
      'Servo, motor driver & actuator tuning',
      'Simulation & kinematics prototyping',
    ],
    iconKey: 'robotics',
  },
  {
    id: 'iot-development',
    number: '05',
    title: 'IoT Development',
    shortDesc: 'Connected sensor networks, wireless telemetry gateways, and real-time monitoring systems for physical environments.',
    details: 'We design end-to-end Internet of Things prototypes that connect physical sensors and actuators to crisp digital interfaces over reliable communication protocols.',
    capabilities: [
      'ESP32, LoRa & Wi-Fi connected devices',
      'Live telemetry dashboards & alerts',
      'Low-power field sensor nodes',
      'Edge-to-cloud data architecture',
    ],
    iconKey: 'iot',
  },
  {
    id: 'embedded-systems',
    number: '06',
    title: 'Embedded Systems',
    shortDesc: 'Bare-metal and RTOS firmware, microcontroller programming, and dependable hardware-level control loops.',
    details: 'Our embedded engineering brings silicon to life through deterministic firmware, serial protocols, power management, and hardware-in-the-loop testing.',
    capabilities: [
      'Microcontroller firmware (C/C++)',
      'SPI, I2C, UART & CAN protocol integration',
      'Real-time sensor acquisition & filtering',
      'Hardware diagnostics & boot optimization',
    ],
    iconKey: 'embedded',
  },
  {
    id: 'electronics-innovation',
    number: '07',
    title: 'Electronics Innovation',
    shortDesc: 'Custom circuit design, schematic planning, power electronics, and rapid hardware prototyping.',
    details: 'From initial breadboard validation to clean multi-layer PCB schematics, we craft durable electronics tailored for specialized devices and innovation labs.',
    capabilities: [
      'Custom schematic & circuit architecture',
      'Multi-layer PCB layout planning',
      'Power regulation & thermal considerations',
      'Prototype bring-up & validation',
    ],
    iconKey: 'electronics',
  },
  {
    id: '3d-digital-experiences',
    number: '08',
    title: '3D Digital Experiences',
    shortDesc: 'Real-time WebGL product visualizers, interactive 3D scenes, and spatial storytelling right inside the browser.',
    details: 'We build high-performance Three.js and WebGL experiences that let visitors inspect hardware, robotics concepts, and architectural visions interactively on desktop and mobile.',
    capabilities: [
      'Interactive Three.js & WebGL scenes',
      'Hardware & product 360° visualizers',
      'Procedural PBR materials & lighting',
      'Mobile touch-optimized 3D interfaces',
    ],
    iconKey: 'spatial',
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'AI & Intelligent Systems',
  'Robotics & Automation',
  'Smart Electronics',
  'IoT Solutions',
  'Web & Software',
  'Embedded Systems',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'spatial-vision-core',
    title: 'AQ-V1 Spatial Vision Rig',
    category: 'AI & Intelligent Systems',
    statusLabel: 'Concept Demonstration',
    shortDesc: 'Optical inspection and 3D depth-mapping workstation concept combining laser scanning grids with real-time edge inference.',
    overview: 'A laboratory concept exploring how structured light projection and camera arrays can reconstruct high-precision surface geometry for automated quality inspection and robotic pick-and-place guidance.',
    architecture: [
      'Dual-spectrum optical sensor rig & depth calibration',
      'Structured electric-blue grid projection for edge contrast',
      'Low-latency point cloud visualization workstation',
      'Modular mounting interface for robotic actuators',
    ],
    serviceLink: 'AI Solutions',
    image: '/src/assets/images/project_ai_autonomous_1798644579476.jpg',
  },
  {
    id: 'dexterous-manipulator',
    title: 'Helix 6-Axis Manipulator',
    category: 'Robotics & Automation',
    statusLabel: 'Concept Demonstration',
    shortDesc: 'Precision humanoid robotic forearm and articulated five-finger hand concept featuring brushed alloy links and carbon joints.',
    overview: 'An engineering concept study focused on balanced actuator packaging, tendon-inspired finger articulation, and dark carbon joint housings engineered for high stiffness-to-weight laboratory tasks.',
    architecture: [
      'Articulated multi-jointed finger geometry & thumb opposition',
      'Integrated seam illumination for operational state clarity',
      'High-torque wrist actuator housing with cable routing',
      'Software-ready inverse kinematics joint hierarchy',
    ],
    serviceLink: 'Robotics',
    image: '/src/assets/images/project_robotics_arm_1798644578918.jpg',
  },
  {
    id: 'cyan-core-iot',
    title: 'AQ-Edge Sensor Node Board',
    category: 'Smart Electronics',
    statusLabel: 'Concept Demonstration',
    shortDesc: 'Compact multi-layer IoT hardware architecture concept with wireless links, aluminum thermal sink, and high-speed trace layout.',
    overview: 'A custom electronics concept illustrating a unified edge controller board built for harsh laboratory and industrial environments, bringing power management, RF links, and expansion headers onto one footprint.',
    architecture: [
      'Multi-layer dark solder-mask PCB with RF isolation zones',
      'CNC-style brushed aluminum passive thermal heatsink',
      'Dual USB-C power/data & gold edge expansion contacts',
      'Modular LoRa & Wi-Fi telemetry transceiver layout',
    ],
    serviceLink: 'Electronics Innovation',
    image: '/src/assets/images/project_smart_iot_1798644579478.jpg',
  },
  {
    id: 'telemetry-command-ui',
    title: 'PulseOS Telemetry Portal',
    category: 'Web & Software',
    statusLabel: 'Concept Demonstration',
    shortDesc: 'Clean browser-based command interface concept for monitoring connected devices, sensor streams, and firmware diagnostics.',
    overview: 'A software interface concept designed to give engineers an uncluttered, zero-lag operational overview of field hardware fleets across desktops, tablets, and mobile phones.',
    architecture: [
      'Responsive TypeScript web interface with dark/light modes',
      'Structured telemetry cards with tabular numeric alignment',
      'Device grouping, alert threshold rules & diagnostics views',
      'Static-first architecture ready for API or MQTT bridges',
    ],
    serviceLink: 'Web Development',
    visualType: 'software',
  },
  {
    id: 'embedded-motor-controller',
    title: 'VectorDrive Embedded Core',
    category: 'Embedded Systems',
    statusLabel: 'Concept Demonstration',
    shortDesc: 'Deterministic microcontroller firmware concept for closed-loop stepper and brushless actuator synchronization.',
    overview: 'A firmware and control architecture concept exploring smooth acceleration profiling, encoder feedback sampling, and fault-safe shutdown handling for compact robotics hardware.',
    architecture: [
      'High-frequency PWM timer & quadrature encoder interface',
      'CAN / UART command framing with checksum validation',
      'Thermal and over-current protection state machine',
      'Hardware-in-the-loop diagnostics console output',
    ],
    serviceLink: 'Embedded Systems',
    visualType: 'embedded',
  },
  {
    id: 'iot-mesh-grid',
    title: 'GridLink IoT Mesh Architecture',
    category: 'IoT Solutions',
    statusLabel: 'Concept Demonstration',
    shortDesc: 'Distributed wireless telemetry topology concept linking autonomous environmental and equipment monitoring nodes.',
    overview: 'An IoT system design concept demonstrating resilient local mesh routing, battery-conscious sleep cycles, and clean data aggregation into a central gateway for smart facilities.',
    architecture: [
      'Star-mesh hybrid topology with local gateway buffering',
      'Adaptive sleep scheduling for long battery runtime',
      'Encrypted packet framing between field nodes and hub',
      'Expandable sensor module definitions (climate, motion, power)',
    ],
    serviceLink: 'IoT Development',
    visualType: 'spatial',
  },
];

export const PROCESS_STAGES = [
  {
    step: '01',
    title: 'Discover',
    desc: 'Understand the core challenge, technical goals, operating environment, and user requirements.',
  },
  {
    step: '02',
    title: 'Design',
    desc: 'Develop the system architecture, hardware schematics, visual language, and user experience.',
  },
  {
    step: '03',
    title: 'Engineer',
    desc: 'Build clean software, embedded firmware, custom electronics, and interactive 3D components.',
  },
  {
    step: '04',
    title: 'Innovate',
    desc: 'Test rigorously, refine performance, iterate on edge cases, and optimize reliability.',
  },
  {
    step: '05',
    title: 'Deliver',
    desc: 'Deploy smoothly with documentation, handover clarity, and ongoing technical support.',
  },
];

export const WHY_AQVORN = [
  {
    title: 'Multi-Disciplinary Engineering',
    desc: 'Unified expertise spanning software, AI concepts, robotics, IoT, embedded firmware, and custom electronics.',
  },
  {
    title: 'Custom Technology Solutions',
    desc: 'Every system is architected from first principles around your exact workflow—never forced into generic templates.',
  },
  {
    title: 'Cutting-Edge Technologies',
    desc: 'Thoughtful adoption of modern WebGL, real-time interfaces, edge intelligence, and efficient hardware stacks.',
  },
  {
    title: 'Innovation-Focused Approach',
    desc: 'A laboratory mindset centered on rapid prototyping, practical experimentation, and clean execution.',
  },
  {
    title: 'Dedicated Support',
    desc: 'Direct communication with engineering leadership from discovery through deployment and iteration.',
  },
  {
    title: 'Future-Ready Development',
    desc: 'Modular, maintainable architectures designed to scale cleanly as new hardware and capabilities emerge.',
  },
];

export function buildWhatsAppEnquiryUrl(payload: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}) {
  const lines = [
    'Hello AQVORN,',
    '',
    'I would like to start a project enquiry:',
    payload.name ? `Name: ${payload.name}` : '',
    payload.email ? `Email: ${payload.email}` : '',
    payload.phone ? `Phone: ${payload.phone}` : '',
    payload.service ? `Service: ${payload.service}` : '',
    '',
    payload.message ? `Project Details:\n${payload.message}` : '',
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));

  return `https://wa.me/${COMPANY.phoneRaw}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMailtoEnquiryUrl(payload: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}) {
  const subject = `AQVORN Project Enquiry${payload.service ? ` — ${payload.service}` : ''}`;
  const body = [
    'Hello AQVORN Team,',
    '',
    `Full Name: ${payload.name || 'Not provided'}`,
    `Email Address: ${payload.email || 'Not provided'}`,
    `Phone Number: ${payload.phone || 'Not provided'}`,
    `Service Required: ${payload.service || 'General Technology Enquiry'}`,
    '',
    'Project Description:',
    payload.message || 'Not provided',
  ].join('\n');

  return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
