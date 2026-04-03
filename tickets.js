const express = require('express');
const { body, validationResult } = require('express-validator');
const Ticket = require('../models/Ticket');
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/tickets
// @desc    Create a new ticket
// @access  Private (Residents only)
router.post('/', protect, authorize('resident', 'admin'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').isIn(['electricity', 'plumbing', 'hvac', 'general', 'carpentry', 'painting', 'elevator', 'security']).withMessage('Invalid category'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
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

    const { title, description, category, priority = 'medium', property } = req.body;

    // Create ticket
    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority,
      userId: req.user._id,
      property: property || req.user.property
    });

    // Log the action
    await Report.create({
      ticketId: ticket._id,
      action: 'created',
      performedBy: req.user._id,
      details: {
        text: `Ticket created by ${req.user.name}`,
        metadata: { category, priority }
      }
    });

    // Populate user data for response
    await ticket.populate('userId', 'name phone role property');

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: { ticket }
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating ticket'
    });
  }
});

// @route   GET /api/tickets
// @desc    Get tickets based on user role
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    // Build query based on user role
    if (req.user.role === 'resident') {
      query.userId = req.user._id;
    } else if (req.user.role === 'technician') {
      query.technicianId = req.user._id;
    }
    // Admin can see all tickets

    // Apply filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ticketNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const tickets = await Ticket.find(query)
      .populate('userId', 'name phone role property')
      .populate('technicianId', 'name phone specialization')
      .populate('assignedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Ticket.countDocuments(query);

    res.json({
      success: true,
      data: {
        tickets,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching tickets'
    });
  }
});

// @route   GET /api/tickets/:id
// @desc    Get single ticket by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('userId', 'name phone role property')
      .populate('technicianId', 'name phone specialization')
      .populate('assignedBy', 'name role')
      .populate('notes.addedBy', 'name role');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check access permissions
    if (req.user.role === 'resident' && ticket.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (req.user.role === 'technician' && ticket.technicianId?._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { ticket }
    });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching ticket'
    });
  }
});

// @route   PUT /api/tickets/:id/assign
// @desc    Assign ticket to technician
// @access  Private (Admin only)
router.put('/:id/assign', protect, authorize('admin'), [
  body('technicianId').notEmpty().withMessage('Technician ID is required'),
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

    const { technicianId } = req.body;

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    if (ticket.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Ticket can only be assigned if status is pending'
      });
    }

    // Update ticket
    ticket.technicianId = technicianId;
    ticket.assignedBy = req.user._id;
    ticket.status = 'assigned';
    await ticket.save();

    // Log the action
    await Report.create({
      ticketId: ticket._id,
      action: 'assigned',
      performedBy: req.user._id,
      details: {
        text: `Ticket assigned to technician`,
        newValue: { technicianId }
      }
    });

    // Populate updated data
    await ticket.populate('technicianId', 'name phone specialization');

    res.json({
      success: true,
      message: 'Ticket assigned successfully',
      data: { ticket }
    });
  } catch (error) {
    console.error('Assign ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning ticket'
    });
  }
});

// @route   PUT /api/tickets/:id/status
// @desc    Update ticket status
// @access  Private
router.put('/:id/status', protect, [
  body('status').isIn(['pending', 'assigned', 'in_progress', 'completed', 'cancelled']).withMessage('Invalid status'),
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

    const { status } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check permissions
    const canUpdate = 
      (req.user.role === 'admin') ||
      (req.user.role === 'technician' && ticket.technicianId?.toString() === req.user._id.toString()) ||
      (req.user.role === 'resident' && ticket.userId.toString() === req.user._id.toString() && status === 'cancelled');

    if (!canUpdate) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const oldStatus = ticket.status;
    ticket.status = status;

    // Set completion/cancellation timestamps
    if (status === 'completed') {
      ticket.completedAt = new Date();
    } else if (status === 'cancelled') {
      ticket.cancelledAt = new Date();
      ticket.cancelReason = req.body.cancelReason || null;
    }

    await ticket.save();

    // Log the action
    await Report.create({
      ticketId: ticket._id,
      action: status,
      performedBy: req.user._id,
      details: {
        text: `Status changed from ${oldStatus} to ${status}`,
        oldValue: { status: oldStatus },
        newValue: { status }
      }
    });

    res.json({
      success: true,
      message: `Ticket status updated to ${status}`,
      data: { ticket }
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating status'
    });
  }
});

// @route   POST /api/tickets/:id/notes
// @desc    Add note to ticket
// @access  Private
router.post('/:id/notes', protect, [
  body('text').trim().notEmpty().withMessage('Note text is required'),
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

    const { text } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check access permissions
    const hasAccess = 
      (req.user.role === 'admin') ||
      (req.user.role === 'technician' && ticket.technicianId?.toString() === req.user._id.toString()) ||
      (req.user.role === 'resident' && ticket.userId.toString() === req.user._id.toString());

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Add note
    ticket.notes.push({
      text,
      addedBy: req.user._id
    });

    await ticket.save();

    // Log the action
    await Report.create({
      ticketId: ticket._id,
      action: 'note_added',
      performedBy: req.user._id,
      details: {
        text: `Note added: ${text}`
      }
    });

    // Populate the new note
    await ticket.populate('notes.addedBy', 'name role');

    res.json({
      success: true,
      message: 'Note added successfully',
      data: { note: ticket.notes[ticket.notes.length - 1] }
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding note'
    });
  }
});

// @route   GET /api/tickets/:id/history
// @desc    Get ticket history
// @access  Private
router.get('/:id/history', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check access permissions
    const hasAccess = 
      (req.user.role === 'admin') ||
      (req.user.role === 'technician' && ticket.technicianId?.toString() === req.user._id.toString()) ||
      (req.user.role === 'resident' && ticket.userId.toString() === req.user._id.toString());

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const history = await Report.getTicketHistory(req.params.id);

    res.json({
      success: true,
      data: { history }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching history'
    });
  }
});

module.exports = router;
