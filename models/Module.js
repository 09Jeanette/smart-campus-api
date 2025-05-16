const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema(
    {
      moduleName: {
        type: String,
        required: true,
      },
      description: {
        type: String,
        required: true,
      },
      subjectCode: {
        type: String,
        required: true,
        unique: true
      },
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      createdByRole: {
        type: String,
        enum: ['admin', 'lecturer'],
        required: true,
      },
      registeredUsers: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      content: [
        {
          title: String,
          body: String,
          createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          createdByRole: {
            type: String,
            enum: ['lecturer'],
          },
        },
      ],
      image: {
        type: String,
        default: null,
      },
    },
    { timestamps: true }
  );
  
  moduleSchema.index({ subjectCode: 1 }, { unique: true });

  const Module = mongoose.model('Module', moduleSchema);
  
  module.exports = Module;