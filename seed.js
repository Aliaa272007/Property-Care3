const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Ticket = require('../models/Ticket');

// Sample data
const sampleUsers = [
  {
    name: 'أحمد محمد',
    phone: '01234567890',
    email: 'ahmed@example.com',
    password: '123456',
    role: 'admin',
    property: {
      building: 'أ',
      apartment: '1',
      floor: '1'
    }
  },
  {
    name: 'محمد علي',
    phone: '01123456789',
    email: 'mohamed@example.com',
    password: '123456',
    role: 'resident',
    property: {
      building: 'أ',
      apartment: '2',
      floor: '1'
    }
  },
  {
    name: 'عمر خالد',
    phone: '01098765432',
    email: 'omar@example.com',
    password: '123456',
    role: 'technician',
    specialization: 'electricity',
    property: {
      building: 'ب',
      apartment: '10',
      floor: '3'
    }
  },
  {
    name: 'سارة أحمد',
    phone: '01567891234',
    email: 'sara@example.com',
    password: '123456',
    role: 'resident',
    property: {
      building: 'أ',
      apartment: '3',
      floor: '1'
    }
  },
  {
    name: 'محمود حسن',
    phone: '01234567891',
    email: 'mahmoud@example.com',
    password: '123456',
    role: 'technician',
    specialization: 'plumbing',
    property: {
      building: 'ب',
      apartment: '11',
      floor: '3'
    }
  }
];

const sampleTickets = [
  {
    title: 'انقطاع التيار الكهربائي',
    description: 'انقطعت الكهرباء عن الشقة بالكامل ولا تعمل الأجهزة الكهربائية',
    category: 'electricity',
    priority: 'high',
    property: {
      building: 'أ',
      apartment: '2',
      floor: '1'
    }
  },
  {
    title: 'تسريب في المياه',
    description: 'يوجد تسريب في المطبخ من تحت الحوض',
    category: 'plumbing',
    priority: 'medium',
    property: {
      building: 'أ',
      apartment: '3',
      floor: '1'
    }
  },
  {
    title: 'صيانة مكيف الهواء',
    description: 'مكيف الهواء لا يعمل بشكل جيد ويحتاج إلى صيانة',
    category: 'hvac',
    priority: 'low',
    property: {
      building: 'أ',
      apartment: '1',
      floor: '1'
    }
  }
];

// Connect to database and seed data
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Ticket.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = await User.create(sampleUsers);
    console.log(`Created ${createdUsers.length} users`);

    // Create tickets with user references
    const ticketsWithUsers = sampleTickets.map((ticket, index) => ({
      ...ticket,
      userId: createdUsers[index + 1]?._id // Skip admin user (index 0)
    }));

    const createdTickets = await Ticket.create(ticketsWithUsers);
    console.log(`Created ${createdTickets.length} tickets`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
