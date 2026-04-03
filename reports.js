const express = require('express');
const Ticket = require('../models/Ticket');
const Report = require('../models/Report');
const Rating = require('../models/Rating');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reports/dashboard
// @desc    Get dashboard statistics (Admin only)
// @access  Private (Admin only)
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Build date filter
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Get ticket statistics
    const ticketStats = await Ticket.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get category statistics
    const categoryStats = await Ticket.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get priority statistics
    const priorityStats = await Ticket.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get average resolution time
    const resolutionTimeStats = await Ticket.aggregate([
      { $match: { ...dateFilter, status: 'completed' } },
      {
        $group: {
          _id: null,
          avgResolutionTime: {
            $avg: {
              $divide: [
                { $subtract: ['$completedAt', '$createdAt'] },
                1000 * 60 * 60 // Convert to hours
              ]
            }
          },
          minResolutionTime: {
            $min: {
              $divide: [
                { $subtract: ['$completedAt', '$createdAt'] },
                1000 * 60 * 60
              ]
            }
          },
          maxResolutionTime: {
            $max: {
              $divide: [
                { $subtract: ['$completedAt', '$createdAt'] },
                1000 * 60 * 60
              ]
            }
          }
        }
      }
    ]);

    // Get user counts
    const userCounts = await require('../models/User').aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get average ratings
    const avgRatings = await Rating.aggregate([
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalRatings: { $sum: 1 }
        }
      }
    ]);

    const stats = {
      tickets: {},
      categories: {},
      priorities: {},
      resolutionTime: resolutionTimeStats[0] || { avgResolutionTime: 0, minResolutionTime: 0, maxResolutionTime: 0 },
      users: {},
      ratings: avgRatings[0] || { avgRating: 0, totalRatings: 0 }
    };

    // Format ticket stats
    ticketStats.forEach(stat => {
      stats.tickets[stat._id] = stat.count;
    });

    // Format category stats
    categoryStats.forEach(stat => {
      stats.categories[stat._id] = stat.count;
    });

    // Format priority stats
    priorityStats.forEach(stat => {
      stats.priorities[stat._id] = stat.count;
    });

    // Format user stats
    userCounts.forEach(stat => {
      stats.users[stat._id] = stat.count;
    });

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard statistics'
    });
  }
});

// @route   GET /api/reports/performance
// @desc    Get performance reports (Admin only)
// @access  Private (Admin only)
router.get('/performance', protect, authorize('admin'), async (req, res) => {
  try {
    const { period = 'monthly', startDate, endDate } = req.query;

    // Build date filter based on period
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      const now = new Date();
      switch (period) {
        case 'daily':
          dateFilter.createdAt = {
            $gte: new Date(now.setHours(0, 0, 0, 0))
          };
          break;
        case 'weekly':
          dateFilter.createdAt = {
            $gte: new Date(now.setDate(now.getDate() - 7))
          };
          break;
        case 'monthly':
          dateFilter.createdAt = {
            $gte: new Date(now.setMonth(now.getMonth() - 1))
          };
          break;
        case 'yearly':
          dateFilter.createdAt = {
            $gte: new Date(now.setFullYear(now.getFullYear() - 1))
          };
          break;
      }
    }

    // Get tickets created over time
    const ticketsOverTime = await Ticket.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : 
                     period === 'weekly' ? '%Y-%U' : 
                     period === 'monthly' ? '%Y-%m' : '%Y',
              date: '$createdAt'
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Get tickets completed over time
    const completedOverTime = await Ticket.aggregate([
      { $match: { ...dateFilter, status: 'completed' } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === 'daily' ? '%Y-%m-%d' : 
                     period === 'weekly' ? '%Y-%U' : 
                     period === 'monthly' ? '%Y-%m' : '%Y',
              date: '$completedAt'
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Get top technicians by completed tickets
    const topTechnicians = await Ticket.aggregate([
      { $match: { ...dateFilter, status: 'completed' } },
      {
        $group: {
          _id: '$technicianId',
          completedCount: { $sum: 1 },
          avgResolutionTime: {
            $avg: {
              $divide: [
                { $subtract: ['$completedAt', '$createdAt'] },
                1000 * 60 * 60
              ]
            }
          }
        }
      },
      { $sort: { completedCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'technician'
        }
      },
      { $unwind: '$technician' }
    ]);

    res.json({
      success: true,
      data: {
        ticketsOverTime,
        completedOverTime,
        topTechnicians
      }
    });
  } catch (error) {
    console.error('Performance report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating performance report'
    });
  }
});

// @route   GET /api/reports/export
// @desc    Export tickets data (Admin only)
// @access  Private (Admin only)
router.get('/export', protect, authorize('admin'), async (req, res) => {
  try {
    const { format = 'json', status, category, startDate, endDate } = req.query;

    // Build query
    let query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const tickets = await Ticket.find(query)
      .populate('userId', 'name phone role property')
      .populate('technicianId', 'name phone specialization')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      // Convert to CSV format
      const csv = [
        'Ticket Number,Title,Category,Priority,Status,User Name,Technician Name,Created At,Completed At'
      ];
      
      tickets.forEach(ticket => {
        csv.push([
          ticket.ticketNumber,
          `"${ticket.title}"`,
          ticket.category,
          ticket.priority,
          ticket.status,
          `"${ticket.userId?.name || 'N/A'}"`,
          `"${ticket.technicianId?.name || 'N/A'}"`,
          ticket.createdAt.toISOString(),
          ticket.completedAt ? ticket.completedAt.toISOString() : 'N/A'
        ].join(','));
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=tickets.csv');
      res.send(csv.join('\n'));
    } else {
      // Return JSON format
      res.json({
        success: true,
        data: { tickets }
      });
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting data'
    });
  }
});

module.exports = router;
