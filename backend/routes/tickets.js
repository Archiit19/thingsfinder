const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const Item = require('../models/Item');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/tickets
// @desc    Get all tickets (admin) or user's tickets
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    // If not admin, only show user's tickets
    if (req.user.role !== 'admin') {
      query.claimant = req.user._id;
    }

    // Filter by status if provided
    if (req.query.status) {
      query.status = req.query.status;
    }

    const tickets = await Ticket.find(query)
      .populate('item', 'name photo status location')
      .populate('claimant', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tickets.length,
      data: tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/tickets/:id
// @desc    Get single ticket
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('item')
      .populate('claimant', 'name email')
      .populate('reviewedBy', 'name');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check access
    if (req.user.role !== 'admin' && ticket.claimant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this ticket'
      });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/tickets
// @desc    Create a claim ticket
// @access  Private
router.post('/', protect, upload.single('proofImage'), async (req, res) => {
  try {
    const { itemId, proofDescription } = req.body;

    // Check if item exists
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Check if item is already resolved
    if (item.status === 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'This item has already been resolved'
      });
    }

    // Check if user already has a pending ticket for this item
    const existingTicket = await Ticket.findOne({
      item: itemId,
      claimant: req.user._id,
      status: 'Pending'
    });

    if (existingTicket) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending claim for this item'
      });
    }

    const ticketData = {
      item: itemId,
      claimant: req.user._id,
      proofDescription
    };

    if (req.file) {
      ticketData.proofImage = `/uploads/${req.file.filename}`;
    }

    const ticket = await Ticket.create(ticketData);

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('item', 'name photo status')
      .populate('claimant', 'name email');

    res.status(201).json({
      success: true,
      data: populatedTicket
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/tickets/:id
// @desc    Update ticket status (admin only)
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    let ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Update ticket
    ticket.status = status;
    ticket.adminNotes = adminNotes || ticket.adminNotes;
    ticket.reviewedBy = req.user._id;
    ticket.reviewedAt = Date.now();

    await ticket.save();

    // If approved, update the item status to Resolved
    if (status === 'Approved') {
      await Item.findByIdAndUpdate(ticket.item, {
        status: 'Resolved',
        claimedBy: ticket.claimant,
        resolvedAt: Date.now()
      });
    }

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate('item', 'name photo status')
      .populate('claimant', 'name email')
      .populate('reviewedBy', 'name');

    res.json({
      success: true,
      data: updatedTicket
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @route   DELETE /api/tickets/:id
// @desc    Delete ticket
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Only claimant or admin can delete
    if (ticket.claimant.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ticket'
      });
    }

    await Ticket.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/tickets/stats/overview
// @desc    Get tickets statistics (admin only)
// @access  Private/Admin
router.get('/stats/overview', protect, authorize('admin'), async (req, res) => {
  try {
    const stats = await Ticket.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      total: 0,
      Pending: 0,
      Approved: 0,
      Rejected: 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
      formattedStats.total += stat.count;
    });

    res.json({
      success: true,
      data: formattedStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
