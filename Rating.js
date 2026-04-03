const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: [true, 'Ticket ID is required'],
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  technicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Technician ID is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [300, 'Comment cannot exceed 300 characters']
  },
  aspects: {
    punctuality: {
      type: Number,
      min: 1,
      max: 5
    },
    quality: {
      type: Number,
      min: 1,
      max: 5
    },
    communication: {
      type: Number,
      min: 1,
      max: 5
    },
    cleanliness: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  wouldRecommend: {
    type: Boolean,
    default: null
  }
}, {
  timestamps: true
});

// Index for better query performance
ratingSchema.index({ technicianId: 1, rating: -1 });
ratingSchema.index({ ticketId: 1 });

// Static method to get technician average rating
ratingSchema.statics.getTechnicianAverageRating = async function(technicianId) {
  const result = await this.aggregate([
    { $match: { technicianId: mongoose.Types.ObjectId(technicianId) } },
    {
      $group: {
        _id: '$technicianId',
        averageRating: { $avg: '$rating' },
        totalRatings: { $sum: 1 }
      }
    }
  ]);
  
  return result[0] || { averageRating: 0, totalRatings: 0 };
};

module.exports = mongoose.model('Rating', ratingSchema);
