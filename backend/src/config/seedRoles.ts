import { Role } from '../models/Role';

/**
 * Seed Roles
 * Automatically seeds roles if the database is empty
 */
const defaultRoles = [
  {
    roleId: 'data-analyst',
    roleName: 'Data Analyst',
    description: 'Analyze data, create dashboards, and support business decisions.',
    category: 'Data',
    requiredSkills: [
      'Python',
      'SQL',
      'Pandas',
      'Data Visualization',
      'Power BI',
      'Tableau',
      'Statistics'
    ]
  },
  {
    roleId: 'ml-engineer',
    roleName: 'ML Engineer',
    description: 'Build and deploy machine learning models in production.',
    category: 'Machine Learning',
    requiredSkills: [
      'Python',
      'NumPy',
      'Scikit-learn',
      'TensorFlow',
      'PyTorch',
      'Machine Learning',
      'Deep Learning',
      'Docker',
      'REST APIs',
      'Git'
    ]
  },
  {
    roleId: 'backend-developer',
    roleName: 'Backend Developer',
    description: 'Design and implement backend services and APIs.',
    category: 'Software Engineering',
    requiredSkills: [
      'Node.js',
      'JavaScript',
      'TypeScript',
      'Express',
      'MongoDB',
      'REST APIs',
      'Git',
      'Linux',
      'Docker'
    ]
  },
  {
    roleId: 'frontend-developer',
    roleName: 'Frontend Developer',
    description: 'Build user interfaces and client-side applications.',
    category: 'Software Engineering',
    requiredSkills: [
      'JavaScript',
      'TypeScript',
      'React',
      'HTML',
      'CSS',
      'Git',
      'REST APIs'
    ]
  },
  {
    roleId: 'full-stack-developer',
    roleName: 'Full Stack Developer',
    description: 'Develop both frontend and backend applications.',
    category: 'Software Engineering',
    requiredSkills: [
      'JavaScript',
      'TypeScript',
      'Node.js',
      'React',
      'Express',
      'MongoDB',
      'REST APIs',
      'Git',
      'Docker'
    ]
  },
  {
    roleId: 'devops-engineer',
    roleName: 'DevOps Engineer',
    description: 'Manage infrastructure, CI/CD pipelines, and deployment automation.',
    category: 'Infrastructure',
    requiredSkills: [
      'Docker',
      'Kubernetes',
      'Linux',
      'Git',
      'CI/CD',
      'AWS',
      'Terraform',
      'Jenkins'
    ]
  },
  {
    roleId: 'data-scientist',
    roleName: 'Data Scientist',
    description: 'Extract insights from data using statistical and ML methods.',
    category: 'Data',
    requiredSkills: [
      'Python',
      'R',
      'SQL',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'Machine Learning',
      'Statistics',
      'Data Visualization'
    ]
  },
  {
    roleId: 'software-engineer',
    roleName: 'Software Engineer',
    description: 'Design, develop, and maintain software systems.',
    category: 'Software Engineering',
    requiredSkills: [
      'Python',
      'JavaScript',
      'Git',
      'REST APIs',
      'Docker',
      'Linux',
      'System Design'
    ]
  },
  {
    roleId: 'cloud-engineer',
    roleName: 'Cloud Engineer',
    description: 'Design and manage cloud infrastructure and services.',
    category: 'Infrastructure',
    requiredSkills: [
      'AWS',
      'Docker',
      'Kubernetes',
      'Terraform',
      'Linux',
      'CI/CD',
      'Git'
    ]
  },
  {
    roleId: 'mobile-developer',
    roleName: 'Mobile Developer',
    description: 'Develop mobile applications for iOS and Android.',
    category: 'Software Engineering',
    requiredSkills: [
      'JavaScript',
      'React Native',
      'Git',
      'REST APIs',
      'Mobile Development'
    ]
  }
  ,
  {
    roleId: 'data-engineer',
    roleName: 'Data Engineer',
    description: 'Design, build, and maintain data pipelines and warehouses.',
    category: 'Data',
    requiredSkills: [
      'Python',
      'SQL',
      'ETL',
      'Spark',
      'Airflow',
      'Data Modeling',
      'AWS',
      'Kafka',
      'Docker'
    ]
  },
  {
    roleId: 'site-reliability-engineer',
    roleName: 'Site Reliability Engineer',
    description: 'Ensure system reliability, observability and scalability.',
    category: 'Infrastructure',
    requiredSkills: [
      'Linux',
      'Monitoring',
      'Kubernetes',
      'Terraform',
      'CI/CD',
      'Python',
      'Networking',
      'Incident Response'
    ]
  },
  {
    roleId: 'qa-engineer',
    roleName: 'QA Engineer',
    description: 'Test software, create automation and ensure quality.',
    category: 'Quality',
    requiredSkills: [
      'Testing',
      'Selenium',
      'API Testing',
      'Automation',
      'JavaScript',
      'Python',
      'CI/CD'
    ]
  },
  {
    roleId: 'security-engineer',
    roleName: 'Security Engineer',
    description: 'Protect systems and data by designing and enforcing security controls.',
    category: 'Security',
    requiredSkills: [
      'Security',
      'Network Security',
      'Linux',
      'Cloud Security',
      'Penetration Testing',
      'IAM',
      'SIEM'
    ]
  },
  {
    roleId: 'product-manager',
    roleName: 'Product Manager',
    description: 'Define product vision, prioritize features and work with cross-functional teams.',
    category: 'Product',
    requiredSkills: [
      'Roadmapping',
      'Stakeholder Management',
      'User Research',
      'Data Analysis',
      'Communication',
      'Prioritization'
    ]
  },
  {
    roleId: 'ux-designer',
    roleName: 'UX Designer',
    description: 'Design user experiences, wireframes and prototypes.',
    category: 'Design',
    requiredSkills: [
      'User Research',
      'Wireframing',
      'Prototyping',
      'Figma',
      'Usability Testing',
      'Interaction Design'
    ]
  },
  {
    roleId: 'nlp-engineer',
    roleName: 'NLP Engineer',
    description: 'Work on natural language processing models and applications.',
    category: 'Machine Learning',
    requiredSkills: [
      'Python',
      'NLP',
      'Transformers',
      'PyTorch',
      'TensorFlow',
      'Text Preprocessing',
      'Embeddings'
    ]
  },
  {
    roleId: 'database-administrator',
    roleName: 'Database Administrator',
    description: 'Manage and optimize databases and ensure data availability.',
    category: 'Data',
    requiredSkills: [
      'SQL',
      'Database Tuning',
      'Replication',
      'Backup/Restore',
      'PostgreSQL',
      'MySQL',
      'MongoDB'
    ]
  },
  {
    roleId: 'solutions-architect',
    roleName: 'Solutions Architect',
    description: 'Design high-level architecture and technical solutions for products.',
    category: 'Architecture',
    requiredSkills: [
      'System Design',
      'Cloud',
      'APIs',
      'Scalability',
      'Security',
      'Networking',
      'DevOps'
    ]
  },
  {
    roleId: 'technical-program-manager',
    roleName: 'Technical Program Manager',
    description: 'Coordinate large technical programs and drive execution.',
    category: 'Management',
    requiredSkills: [
      'Program Management',
      'Stakeholder Management',
      'Roadmapping',
      'Communication',
      'Risk Management'
    ]
  },
  {
    roleId: 'embedded-developer',
    roleName: 'Embedded Developer',
    description: 'Develop firmware and software for embedded systems.',
    category: 'Software Engineering',
    requiredSkills: [
      'C',
      'C++',
      'Embedded Systems',
      'RTOS',
      'Hardware Integration',
      'Debugging'
    ]
  },
  {
    roleId: 'business-analyst',
    roleName: 'Business Analyst',
    description: 'Bridge business needs and technical teams; analyze requirements.',
    category: 'Business',
    requiredSkills: [
      'Requirements Gathering',
      'Data Analysis',
      'Stakeholder Management',
      'Process Modeling',
      'Communication'
    ]
  },
  {
    roleId: 'ml-researcher',
    roleName: 'ML Researcher',
    description: 'Conduct research in machine learning and develop novel models.',
    category: 'Research',
    requiredSkills: [
      'Machine Learning',
      'Research',
      'PyTorch',
      'TensorFlow',
      'Mathematics',
      'Statistics',
      'Papers and Experimentation'
    ]
  },
  {
    roleId: 'cloud-architect',
    roleName: 'Cloud Architect',
    description: 'Design comprehensive enterprise cloud solutions and architectures.',
    category: 'Architecture',
    requiredSkills: [
      'AWS',
      'Azure',
      'System Design',
      'Cloud Security',
      'Networking',
      'Scalability'
    ]
  },
  {
    roleId: 'systems-engineer',
    roleName: 'Systems Engineer',
    description: 'Design and manage complex, integrated operating systems and networks.',
    category: 'Infrastructure',
    requiredSkills: [
      'Linux',
      'Networking',
      'Bash',
      'System Administration',
      'Hardware Setup'
    ]
  },
  {
    roleId: 'sql-developer',
    roleName: 'SQL Developer',
    description: 'Write complex queries, stored procedures, and optimize database schemas.',
    category: 'Data',
    requiredSkills: [
      'SQL',
      'PostgreSQL',
      'MySQL',
      'Query Optimization',
      'Schema Design'
    ]
  },
  {
    roleId: 'python-developer',
    roleName: 'Python Developer',
    description: 'Craft robust server-side applications, scripts, and automations strictly in Python.',
    category: 'Software Engineering',
    requiredSkills: [
      'Python',
      'Django',
      'FastAPI',
      'REST APIs',
      'Scripting'
    ]
  }
];

export const seedRolesIfEmpty = async (): Promise<void> => {
  try {
    let addedCount = 0;
    const roleCount = await Role.countDocuments();

    // Upsert each role to ensure we add any new ones
    for (const roleDef of defaultRoles) {
      const result = await Role.updateOne(
        { roleId: roleDef.roleId },
        { $set: roleDef },
        { upsert: true }
      );
      if (result.upsertedCount > 0) {
        addedCount++;
      }
    }

    if (addedCount > 0) {
      console.log(`✅ Seeded ${addedCount} new roles to the database.`);
    }
  } catch (error: any) {
    console.error('⚠️  Error seeding roles:', error.message);
    // Don't throw - allow server to start even if seeding fails
  }
};

