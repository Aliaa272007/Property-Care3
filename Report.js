const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: [true, 'Ticket ID is required']
  },
  action: {
    type: String,
    enum: [
      'created',
      'assigned',
      'accepted',
      'in_progress',
      'completed',
      'cancelled',
      'note_added',
      'image_uploaded',
      'rating_given'
    ],
    required: [true, 'Action is required']
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Performed by user ID is required']
  },
  details: {
    text: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    metadata: mongoose.Schema.Types.Mixed
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
reportSchema.index({ ticketId: 1, timestamp: -1 });
reportSchema.index({ performedBy: 1, timestamp: -1 });
reportSchema.index({ action: 1, timestamp: -1 });

// Static method to get ticket history
reportSchema.statics.getTicketHistory = async function(ticketId) {
  return await this.find({ ticketId })
    .populate('performedBy', 'name role')
    .sort({ timestamp: 1 });
};

// Static method to get user activity
reportSchema.statics.getUserActivity = async function(userId, startDate, endDate) {
  const match = { performedBy: mongoose.Types.ObjectId(userId) };
  
  if (startDate && endDate) {
    match.timestamp = {
      $gte: startDate,
      $lte: endDate
    };
  }
  
  return await this.find(match)
    .populate('ticketId', 'ticketNumber title status')
    .sort({ timestamp: -1 });
};

module.exports = mongoose.model('Report', reportSchema);
