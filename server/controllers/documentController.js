
const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');

// GET ALL DOCUMENTS
const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      data: documents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch documents.'
    });
  }
};

// UPLOAD DOCUMENT
const createDocument = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !category || !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Title, category and file are required.'
      });
    }

    const document = await Document.create({
      title,
      description: description || '',
      category,
      fileName: req.file.originalname,
      filePath: `/uploads/documents/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully.',
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to upload document.'
    });
  }
};

// UPDATE DOCUMENT
const updateDocument = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.'
      });
    }

    if (title !== undefined) document.title = title;
    if (description !== undefined) {
      document.description = description;
    }
    if (category !== undefined) document.category = category;

    if (req.file) {
      document.fileName = req.file.originalname;
      document.filePath = `/uploads/documents/${req.file.filename}`;
      document.fileType = req.file.mimetype;
      document.fileSize = req.file.size;
    }

    await document.save();

    res.status(200).json({
      success: true,
      message: 'Document updated successfully.',
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update document.'
    });
  }
};

// DELETE DOCUMENT
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.'
      });
    }

    const fileName = path.basename(document.filePath);
    const filePath = path.join(
      __dirname,
      '../uploads/documents',
      fileName
    );

    await Document.findByIdAndDelete(req.params.id);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete document.'
    });
  }
};

module.exports = {
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument
};
