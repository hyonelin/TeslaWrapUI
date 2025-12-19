const mongoose = require('mongoose');

const wrapSurfaceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true // 如: 'hood', 'roof', 'door-left', 'door-right', etc.
  },
  imageUrl: {
    type: String,
    required: true
  },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  },
  scale: {
    x: { type: Number, default: 1 },
    y: { type: Number, default: 1 }
  },
  rotation: {
    type: Number,
    default: 0
  },
  opacity: {
    type: Number,
    default: 1,
    min: 0,
    max: 1
  }
});

const wrapSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  carModel: {
    type: String,
    required: true,
    enum: ['model-s', 'model-3', 'model-x', 'model-y', 'cybertruck']
  },
  surfaces: [wrapSurfaceSchema],
  renderedImages: [{
    angle: String, // 'front', 'back', 'left', 'right', 'top'
    imageUrl: String
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  templateCategory: {
    type: String,
    enum: ['site-created', 'user-uploaded', 'official'],
    default: null
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },
  tags: [String],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  downloads: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// 索引
wrapSchema.index({ creator: 1, createdAt: -1 });
wrapSchema.index({ carModel: 1, isPublic: 1 });
wrapSchema.index({ isTemplate: 1, templateCategory: 1, approvalStatus: 1 });
wrapSchema.index({ tags: 1 });

module.exports = mongoose.model('Wrap', wrapSchema);