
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

const changePassword = async () => {
  try {
    await connectDB();

    const email = (await ask('Enter admin email: '))
      .trim()
      .toLowerCase();

    const newPassword = await ask('Enter new password: ');

    if (!newPassword || newPassword.length < 12) {
      console.log('Password must be at least 12 characters.');
      return;
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      console.log('Admin account not found.');
      return;
    }

    admin.password = newPassword;
    await admin.save();

    console.log('Admin password changed successfully!');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    rl.close();
    process.exit();
  }
};

changePassword();
