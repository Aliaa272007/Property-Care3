const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketNumber: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'TK' + Date.now().toString().slice(-8);
    }
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    enum: ['electricity', 'plumbing', 'hvac', 'general', 'carpentry', 'painting', 'elevator', 'security'],
    required: [true, 'Category is required']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  technicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  property: {
    building: String,
    apartment: String,
    floor: String
  },
  images: [{
    url: String,
    publicId: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  beforeAfterImages: {
    before: [{
      url: String,
      publicId: String,
      uploadedAt: Date
    }],
    after: [{
      url: String,
      publicId: String,
      uploadedAt: Date
    }]
  },
  estimatedTime: {
    type: Number, // in hours
    default: null
  },
  actualTime: {
    type: Number, // in hours
    default: null
  },
  notes: [{
    text: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  completedAt: {
    type: Date,
    default: null
  },
  cancelledAt: {
    type: Date,
    default: null
  },
  cancelReason: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for better query performance
ticketSchema.index({ userId: 1, status: 1 });
ticketSchema.index({ technicianId: 1, status: 1 });
ticketSchema.index({ category: 1, status: 1 });
ticketSchema.index({ createdAt: -1 });

// Method to calculate response time
ticketSchema.methods.getResponseTime = function() {
  if (this.status === 'pending') return null;
  
  const assignedTime = this.notes.find(note => 
    note.text.includes('assigned') || note.text.includes('تم التعيين')
  )?.addedAt || this.createdAt;
  
  return Math.floor((assignedTime - this.createdAt) / (1000 * 60 * 60)); // in hours
};

// Method to calculate resolution time
ticketSchema.methods.getResolutionTime = function() {
  if (this.status !== 'completed') return null;
  
  return Math.floor((this.completedAt - this.createdAt) / (1000 * 60 * 60)); // in hours
};

module.exports = mongoose.model('Ticket', ticketSchema);
