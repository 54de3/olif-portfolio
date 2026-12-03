
require('dotenv').config();

const readline = require('readline');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) => {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
};

const createAdmin = async () => {
  try {
    await connectDB();

    const email = (await ask('Enter admin email: '))
      .trim()
      .toLowerCase();

    const password = await ask('Enter admin password: ');

    if (!email || !password) {
      console.log('Email and password are required.');
      return;
    }

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log('This admin account already exists.');
      return;
    }

    const admin = new Admin({
      email,
      password
    });

    await admin.save();

    console.log('Admin account created successfully!');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    rl.close();
    process.exit();
  }
};

createAdmin();
