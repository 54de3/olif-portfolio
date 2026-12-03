
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');

// ================= IMPORT ROUTES =================

const dashboardRoutes = require('./routes/dashboardRoutes');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const messageRoutes = require('./routes/messageRoutes');
const projectRoutes = require('./routes/projectRoutes');
const skillRoutes = require('./routes/skillRoutes');
const experienceRoutes = require('./routes/experienceRoutes');
const educationRoutes = require('./routes/educationRoutes');
const graduateRoutes = require('./routes/graduateRoutes');
const documentRoutes = require('./routes/documentRoutes');

// ================= INITIALIZE APP =================

const app = express();

// ================= MIDDLEWARE =================

app.use(cors());
app.use(express.json());

// Serve uploaded documents
app.use(
  '/uploads/documents',
  express.static('uploads/documents')
);

// ================= API ROUTES =================

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/experiences', experienceRoutes);
app.use('/api/education', educationRoutes);
app.use('/api/graduates', graduateRoutes);
app.use('/api/documents', documentRoutes);

// ================= TEST ROUTE =================

app.get('/', (req, res) => {
  res.send('Olif Portfolio Backend is running!');
});

// ================= START SERVER =================

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error(
      'Server startup failed:',
      error.message
    );

    process.exit(1);
  }
};

startServer();
