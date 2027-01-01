/**
 * Optional database seed script to populate realistic sample accounts, skills,
 * exchange requests, learning sessions, and reviews in MongoDB Atlas.
 *
 * Usage:
 *   cd server
 *   npm run seed
 *
 * NOTE: Credentials below are ONLY for local/demo testing. Change passwords immediately
 * if you ever run this against a shared database.
 */
const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const LearningSession = require('../models/LearningSession');
const Review = require('../models/Review');

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing sample collections...');
  await Promise.all([
    Review.deleteMany({}),
    LearningSession.deleteMany({}),
    ExchangeRequest.deleteMany({}),
    Skill.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Creating demo users...');
  const [admin, aarav, priya, rohan, meera, karthik] = await User.create([
    {
      name: 'SkillBridge Admin',
      email: 'admin@skillbridge.dev',
      password: 'Password@123',
      role: 'admin',
      location: 'Bengaluru, India',
      bio: 'Platform administrator keeping the SkillBridge learning community safe and helpful.',
      experienceLevel: 'Expert',
      availability: ['Weekday Evenings', 'Weekend Mornings'],
    },
    {
      name: 'Aarav Sharma',
      email: 'aarav@skillbridge.dev',
      password: 'Password@123',
      location: 'Bengaluru, India',
      bio: 'Final-year CSE student passionate about Python automation, APIs, and mentoring beginners.',
      experienceLevel: 'Advanced',
      availability: ['Weekday Evenings', 'Weekend Mornings', 'Weekend Afternoons'],
    },
    {
      name: 'Priya Nair',
      email: 'priya@skillbridge.dev',
      password: 'Password@123',
      location: 'Kochi, India',
      bio: 'Business analyst specializing in Excel modeling, dashboards, and financial reporting.',
      experienceLevel: 'Advanced',
      availability: ['Weekday Evenings', 'Weekend Mornings'],
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@skillbridge.dev',
      password: 'Password@123',
      location: 'Pune, India',
      bio: 'UI/UX designer crafting accessible SaaS interfaces in Figma and learning frontend code.',
      experienceLevel: 'Intermediate',
      availability: ['Weekend Afternoons', 'Weekend Evenings'],
    },
    {
      name: 'Meera Iyer',
      email: 'meera@skillbridge.dev',
      password: 'Password@123',
      location: 'Chennai, India',
      bio: 'Full-stack React & Node.js engineer happy to help with web dev while improving public speaking.',
      experienceLevel: 'Expert',
      availability: ['Weekday Mornings', 'Weekday Evenings'],
    },
    {
      name: 'Karthik Rao',
      email: 'karthik@skillbridge.dev',
      password: 'Password@123',
      location: 'Hyderabad, India',
      bio: 'Public speaking coach and product marketer exploring data analytics and SQL.',
      experienceLevel: 'Advanced',
      availability: ['Weekday Evenings', 'Weekend Afternoons'],
    },
  ]);

  console.log('Creating demo skills...');
  const skills = await Skill.create([
    // Aarav: teaches Python, Git | learns Excel, UI/UX Design
    {
      user: aarav._id,
      name: 'Python',
      category: 'Programming',
      type: 'teach',
      proficiency: 'Advanced',
      description: 'Core Python, scripting, OOP, and building automation tools.',
    },
    {
      user: aarav._id,
      name: 'Git & GitHub',
      category: 'Cloud & DevOps',
      type: 'teach',
      proficiency: 'Intermediate',
      description: 'Branching workflows, pull requests, and resolving merge conflicts.',
    },
    {
      user: aarav._id,
      name: 'Excel',
      category: 'Data & Analytics',
      type: 'learn',
      proficiency: 'Beginner',
      description: 'Looking to learn pivot tables, VLOOKUP/XLOOKUP, and dashboards.',
    },
    {
      user: aarav._id,
      name: 'Figma UI Design',
      category: 'Design & UI/UX',
      type: 'learn',
      proficiency: 'Beginner',
      description: 'Want to design cleaner wireframes and component systems.',
    },

    // Priya: teaches Excel, SQL | learns Python, Public Speaking
    {
      user: priya._id,
      name: 'Excel',
      category: 'Data & Analytics',
      type: 'teach',
      proficiency: 'Expert',
      description: 'Pivot tables, macros, dynamic formulas, and executive dashboards.',
    },
    {
      user: priya._id,
      name: 'SQL',
      category: 'Data & Analytics',
      type: 'teach',
      proficiency: 'Advanced',
      description: 'Joins, CTEs, window functions, and query optimization.',
    },
    {
      user: priya._id,
      name: 'Python',
      category: 'Programming',
      type: 'learn',
      proficiency: 'Beginner',
      description: 'Want to automate spreadsheet reports using Python and pandas.',
    },
    {
      user: priya._id,
      name: 'Public Speaking',
      category: 'Communication',
      type: 'learn',
      proficiency: 'Intermediate',
      description: 'Improving confidence during stakeholder presentations.',
    },

    // Rohan: teaches Figma UI Design | learns React.js, Python
    {
      user: rohan._id,
      name: 'Figma UI Design',
      category: 'Design & UI/UX',
      type: 'teach',
      proficiency: 'Advanced',
      description: 'Auto-layout, prototyping, design tokens, and responsive grids.',
    },
    {
      user: rohan._id,
      name: 'React.js',
      category: 'Web Development',
      type: 'learn',
      proficiency: 'Beginner',
      description: 'Turning my Figma designs into interactive React components.',
    },
    {
      user: rohan._id,
      name: 'Python',
      category: 'Programming',
      type: 'learn',
      proficiency: 'Beginner',
      description: 'Interested in scripting and light backend development.',
    },

    // Meera: teaches React.js, Node.js | learns Public Speaking, SQL
    {
      user: meera._id,
      name: 'React.js',
      category: 'Web Development',
      type: 'teach',
      proficiency: 'Expert',
      description: 'Hooks, state architecture, performance tuning, and REST APIs.',
    },
    {
      user: meera._id,
      name: 'Node.js',
      category: 'Web Development',
      type: 'teach',
      proficiency: 'Expert',
      description: 'Express REST APIs, authentication, and MongoDB schema design.',
    },
    {
      user: meera._id,
      name: 'Public Speaking',
      category: 'Communication',
      type: 'learn',
      proficiency: 'Intermediate',
      description: 'Preparing to deliver technical talks at college meetups.',
    },
    {
      user: meera._id,
      name: 'SQL',
      category: 'Data & Analytics',
      type: 'learn',
      proficiency: 'Intermediate',
      description: 'Strengthening relational query skills alongside MongoDB.',
    },

    // Karthik: teaches Public Speaking, SEO Marketing | learns SQL, Excel
    {
      user: karthik._id,
      name: 'Public Speaking',
      category: 'Communication',
      type: 'teach',
      proficiency: 'Expert',
      description: 'Storytelling, slide design, vocal pacing, and Q&A handling.',
    },
    {
      user: karthik._id,
      name: 'Digital Marketing',
      category: 'Marketing',
      type: 'teach',
      proficiency: 'Advanced',
      description: 'SEO fundamentals, content funnels, and campaign analytics.',
    },
    {
      user: karthik._id,
      name: 'SQL',
      category: 'Data & Analytics',
      type: 'learn',
      proficiency: 'Beginner',
      description: 'Querying product metrics directly without waiting for analysts.',
    },
    {
      user: karthik._id,
      name: 'Excel',
      category: 'Data & Analytics',
      type: 'learn',
      proficiency: 'Intermediate',
      description: 'Building better cohort and attribution spreadsheets.',
    },
  ]);

  const byUserAndName = (userId, name, type) =>
    skills.find(
      (s) =>
        s.user.toString() === userId.toString() &&
        s.name.toLowerCase() === name.toLowerCase() &&
        s.type === type
    );

  console.log('Creating demo exchange requests...');
  const completedEx = await ExchangeRequest.create({
    sender: aarav._id,
    receiver: priya._id,
    offeredSkill: byUserAndName(aarav._id, 'Python', 'teach')._id,
    requestedSkill: byUserAndName(priya._id, 'Excel', 'teach')._id,
    message: 'Hi Priya! I can help you automate reports with Python in exchange for Excel dashboards.',
    status: 'accepted',
    isCompleted: true,
    respondedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  });

  const acceptedEx = await ExchangeRequest.create({
    sender: meera._id,
    receiver: karthik._id,
    offeredSkill: byUserAndName(meera._id, 'React.js', 'teach')._id,
    requestedSkill: byUserAndName(karthik._id, 'Public Speaking', 'teach')._id,
    message: 'Hey Karthik, would love to practice tech talk delivery!',
    status: 'accepted',
    isCompleted: false,
    respondedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  });

  await ExchangeRequest.create({
    sender: rohan._id,
    receiver: aarav._id,
    offeredSkill: byUserAndName(rohan._id, 'Figma UI Design', 'teach')._id,
    requestedSkill: byUserAndName(aarav._id, 'Python', 'teach')._id,
    message: 'Hi Aarav! I see you want to learn Figma and I am starting with Python. Shall we swap?',
    status: 'pending',
  });

  console.log('Creating demo learning sessions...');
  await LearningSession.create([
    {
      exchangeRequest: completedEx._id,
      participants: [aarav._id, priya._id],
      createdBy: aarav._id,
      title: 'Python Basics & Excel Pivot Tables',
      topic: 'Variables, loops, pandas intro + dynamic Excel pivot tables',
      scheduledDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      durationMinutes: 60,
      meetingLink: 'https://meet.google.com/demo-skillbridge-1',
      notes: 'Completed first mutual session successfully!',
      status: 'completed',
    },
    {
      exchangeRequest: acceptedEx._id,
      participants: [meera._id, karthik._id],
      createdBy: karthik._id,
      title: 'Tech Talk Storytelling Workshop',
      topic: 'Structuring a 10-minute developer talk with engaging openings',
      scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      durationMinutes: 45,
      meetingLink: 'https://meet.google.com/demo-skillbridge-2',
      notes: 'Bring draft slide outline.',
      status: 'scheduled',
    },
  ]);

  console.log('Creating demo reviews...');
  await Review.create([
    {
      exchangeRequest: completedEx._id,
      reviewer: aarav._id,
      reviewee: priya._id,
      rating: 5,
      comment: 'Priya explained pivot tables and XLOOKUP so clearly. Built my first dashboard in one evening!',
    },
    {
      exchangeRequest: completedEx._id,
      reviewer: priya._id,
      reviewee: aarav._id,
      rating: 5,
      comment: 'Aarav is a super patient teacher. My first Python script automated a 2-hour weekly report.',
    },
  ]);

  await User.findByIdAndUpdate(priya._id, { averageRating: 5, reviewCount: 1 });
  await User.findByIdAndUpdate(aarav._id, { averageRating: 5, reviewCount: 1 });

  console.log('\nSeed completed successfully!');
  console.log('Demo Accounts (all use password: Password@123):');
  console.log(`  Admin: ${admin.email}`);
  console.log(`  User : ${aarav.email} (Teaches Python, Git | Learns Excel, Figma)`);
  console.log(`  User : ${priya.email} (Teaches Excel, SQL | Learns Python, Public Speaking)`);
  console.log(`  User : ${rohan.email} (Teaches Figma | Learns React.js, Python)`);
  console.log(`  User : ${meera.email} (Teaches React.js, Node.js | Learns Public Speaking, SQL)`);
  console.log(`  User : ${karthik.email} (Teaches Public Speaking, Digital Marketing | Learns SQL, Excel)`);

  await mongoose.disconnect();
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
