
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const nodemailer = require('nodemailer');

// ================= EMAIL CONFIGURATION =================

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ================= HTML ESCAPE =================

const escapeHtml = (value) => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[character];
  });
};

// ================= CREATE MESSAGE =================

const createMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !subject?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all fields.'
      });
    }

    // Save message to database
    const newMessage = await Message.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim()
    });

    // Create admin notification
    try {
      await Notification.create({
        title: 'New Contact Message',
        message: `${name} sent you a new message.`,
        type: 'message'
      });
    } catch (notificationError) {
      console.error('Notification error:', notificationError);
    }

    // Escape user input for HTML email
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message);

    // ================= PROFESSIONAL EMAIL =================

    try {
      await transporter.sendMail({
        from: `"Olif Portfolio" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER,
        replyTo: email,
        subject: `New Contact Message: ${subject}`,

        text: `
OLIF PORTFOLIO
New Contact Message

Hello Admin,

You have received a new message from your portfolio website.

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

Login to your admin dashboard:
http://localhost:5173/admin/login
        `,

        html: `
          <div style="background:#f4f4f8;padding:30px;font-family:Arial,sans-serif;">
            <div style="max-width:600px;margin:auto;background:white;border-radius:12px;overflow:hidden;">

              <div style="background:#17142b;color:white;padding:25px;text-align:center;">
                <h1 style="margin:0;">OLIF PORTFOLIO</h1>
                <p style="margin-bottom:0;">New Contact Message</p>
              </div>

              <div style="padding:30px;">
                <h2 style="color:#17142b;">Hello Admin!</h2>

                <p>You have received a new message from your portfolio website.</p>

                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>

                <div style="background:#f4f4f8;padding:20px;border-radius:8px;margin-top:20px;">
                  <h3>Full Message</h3>
                  <p style="white-space:pre-wrap;">${safeMessage}</p>
                </div>

                <div style="text-align:center;margin-top:30px;">
                  <a
                    href="http://localhost:5173/admin/login"
                    style="background:#6c4cff;color:white;padding:14px 25px;text-decoration:none;border-radius:7px;display:inline-block;"
                  >
                    Go to Admin Dashboard
                  </a>
                </div>
              </div>

              <div style="background:#17142b;color:white;text-align:center;padding:18px;">
                <p style="margin:0;">Olif Portfolio | Contact Notification</p>
              </div>

            </div>
          </div>
        `
      });

    } catch (emailError) {
      console.error('Email sending error:', emailError);
    }

    // Success response
    return res.status(201).json({
      success: true,
      message: 'Your message has been received successfully.',
      data: newMessage
    });

  } catch (error) {
    console.error('Create message error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to save your message.'
    });
  }
};

// ================= GET ALL MESSAGES =================

const getMessages = async (req, res) => {
  try {
    const messages = await Message.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });

  } catch (error) {
    console.error('Get messages error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve messages.'
    });
  }
};

// ================= MARK MESSAGE AS READ =================

const markMessageAsRead = async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { returnDocument: 'after', runValidators: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message marked as read.',
      data: message
    });

  } catch (error) {
    console.error('Mark message as read error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to mark message as read.'
    });
  }
};

// ================= DELETE MESSAGE =================

const deleteMessage = async (req, res) => {
  try {
    const deletedMessage = await Message.findByIdAndDelete(
      req.params.id
    );

    if (!deletedMessage) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message deleted successfully.'
    });

  } catch (error) {
    console.error('Delete message error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete message.'
    });
  }
};

// ================= EXPORT =================

module.exports = {
  createMessage,
  getMessages,
  markMessageAsRead,
  deleteMessage
};
