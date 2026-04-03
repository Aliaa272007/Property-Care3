const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Ticket = require('../models/Ticket');
const Rating = require('../models/Rating');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/technicians
// @desc    Create new technician (Admin only)
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').matches(/^01[0-2,5]{1}[0-9]{8}$/).withMessage('Please enter a valid Egyptian phone number'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('specialization').isIn(['electricity', 'plumbing', 'hvac', 'general', 'carpentry', 'painting']).withMessage('Invalid specialization'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { name, phone, email, password, specialization, property } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Phone number already registered'
      });
    }

    // Create technician
    const technician = await User.create({
      name,
      phone,
      email,
      password,
      role: 'technician',
      specialization,
      property
    });

    res.status(201).json({
      success: true,
      message: 'Technician created successfully',
      data: {
        technician: technician.getProfile()
      }
    });
  } catch (error) {
    console.error('Create technician error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating technician'
    });
  }
});

// @route   GET /api/technicians/performance
// @desc    Get technician performance stats (Admin only)
// @access  Private (Admin only)
router.get('/performance', protect, authorize('admin'), async (req, res) => {
  try {
    const technicians = await User.find({ role: 'technician', isActive: true })
      .select('-password')
      .sort({ name: 1 });

    const performanceData = await Promise.all(
      technicians.map(async (technician) => {
        // Get ticket statistics
        const ticketStats = await Ticket.aggregate([
          { $match: { technicianId: technician._id } },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              avgResolutionTime: {
                $avg: {
                  $cond: {
                    if: { $eq: ['$status', 'completed'] },
                    then: {
                      $divide: [
                        { $subtract: ['$completedAt', '$createdAt'] },
                        1000 * 60 * 60 // Convert to hours
                      ]
                    },
                    else: null
                  }
                }
              }
            }
          }
        ]);

        // Get rating statistics
        const ratingStats = await Rating.getTechnicianAverageRating(technician._id);

        // Format ticket stats
        const stats = {
          total: 0,
          pending: 0,
          in_progress: 0,
          completed: 0,
          avgResolutionTime: 0
        };

        ticketStats.forEach(stat => {
          stats.total += stat.count;
          stats[stat._id] = stat.count;
          if (stat.avgResolutionTime) {
            stats.avgResolutionTime = Math.round(stat.avgResolutionTime * 10) / 10;
          }
        });

        return {
          technician: technician.toObject(),
          stats,
          rating: ratingStats
        };
      })
    );

    res.json({
      success: true,
      data: { performance: performanceData }
    });
  } catch (error) {
    console.error('Get performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching performance data'
    });
  }
});

// @route   GET /api/technicians/:id/stats
// @desc    Get individual technician statistics
// @access  Private (Admin, Self)
router.get('/:id/stats', protect, async (req, res) => {
  try {
    const technicianId = req.params.id;

    // Check permissions
    if (req.user.role === 'technician' && req.user._id.toString() !== technicianId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get ticket statistics
    const ticketStats = await Ticket.aggregate([
      { $match: { technicianId: mongoose.Types.ObjectId(technicianId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgResolutionTime: {
            $avg: {
              $cond: {
                if: { $eq: ['$status', 'completed'] },
                then: {
                  $divide: [
                    { $subtract: ['$completedAt', '$createdAt'] },
                    1000 * 60 * 60
                  ]
                },
                else: null
              }
            }
          }
        }
      }
    ]);

    // Get rating statistics
    const ratingStats = await Rating.getTechnicianAverageRating(technicianId);

    // Get recent tickets
    const recentTickets = await Ticket.find({ technicianId })
      .populate('userId', 'name property')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        ticketStats,
        ratingStats,
        recentTickets
      }
    });
  } catch (error) {
    console.error('Get technician stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching technician statistics'
    });
  }
});

module.exports = router;
