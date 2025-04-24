const Maintenance = require('../models/Maintenance');

// Submit a new maintenance issue
exports.submitIssue = async (req, res) => {
  try {
    const { userId, issue } = req.body;

    if (!userId || !issue) {
      return res.status(400).json({
        status: 'failed',
        message: 'userId and issue are required',
      });
    }

    const newIssue = new Maintenance({
      userId,
      issue,
      status: 'pending',
    });

    await newIssue.save();

    res.status(201).json({
      status: 'succeeded',
      data: newIssue,
    });
  } catch (err) {
    res.status(500).json({
      status: 'failed',
      message: err.message,
    });
  }
};

// Get maintenance issues by userId
exports.getIssuesByUserId = async (req, res) => {
  try {
    const userId = req.params.userId;

    const issues = await Maintenance.find({ userId });

    if (issues.length === 0) {
      return res.status(404).json({
        status: 'failed',
        message: 'No maintenance issues found for this user.',
      });
    }

    res.status(200).json({
      status: 'succeeded',
      data: issues,
    });
  } catch (err) {
    res.status(500).json({
      status: 'failed',
      message: err.message,
    });
  }
};
