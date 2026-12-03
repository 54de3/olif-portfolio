
const Profile = require('../models/Profile');

// ================= GET PROFILE (ADMIN) =================

const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ================= GET PUBLIC PROFILE =================

const getPublicProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne().select(
      'fullName title about'
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve public profile.'
    });
  }
};

// ================= CREATE OR UPDATE PROFILE =================

const saveProfile = async (req, res) => {
  try {
    const {
      fullName,
      title,
      email,
      phone,
      location,
      about
    } = req.body;

    let profile = await Profile.findOne();

    if (profile) {
      profile.fullName = fullName;
      profile.title = title;
      profile.email = email;
      profile.phone = phone;
      profile.location = location;
      profile.about = about;

      await profile.save();

    } else {
      profile = await Profile.create({
        fullName,
        title,
        email,
        phone,
        location,
        about
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile saved successfully',
      data: profile
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ================= EXPORT CONTROLLERS =================

module.exports = {
  getProfile,
  getPublicProfile,
  saveProfile
};
