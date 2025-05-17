const Module = require('../models/Module');
const User = require('../models/User');

// Controller for admin to create a module
exports.createModule = async (req, res) => {
    const { moduleName, description, subjectCode } = req.body;
    const user = req.user;  // User object from middleware (authenticated user)
  
    // Ensure the user is an admin
    if (user.role !== 'admin') {
      return res.status(403).json({
        status: 'failed',
        message: 'Only admins can create a module.',
      });
    }
  
    // Ensure all required fields are provided
    if (!moduleName || !description || !subjectCode) {
      return res.status(400).json({
        status: 'failed',
        message: 'Module name, description, and subject code are required.',
      });
    }
  
    try {
      // Create a new module
      const newModule = new Module({
        moduleName,
        description,
        subjectCode,
        createdBy: user._id,
        createdByRole: user.role,
      });
  
      // Save the module
      await newModule.save();
  
      res.status(201).json({
        status: 'succeeded',
        message: 'Module created successfully.',
        module: newModule,
      });
    } catch (err) {
      console.error(err);
      if (err.code === 11000 && err.keyPattern && err.keyPattern.subjectCode) {
        return res.status(400).json({
          status: 'failed',
          message: `A module with the subject code "${subjectCode}" already exists.`,
        });
      }
      res.status(500).json({ status: 'failed', message: 'Server error' });
    }
  };

// Controller for students and lecturers to register for a module
exports.registerModule = async (req, res) => {
  const { moduleId } = req.body;
  const user = req.user;  // User object from middleware (authenticated user)

  // Ensure the module ID is provided
  if (!moduleId) {
    return res.status(400).json({ status: 'failed', message: 'Module ID is required.' });
  }

  try {
    // Find the module by its ID
    const module = await Module.findById(moduleId);

    if (!module) {
      return res.status(404).json({ status: 'failed', message: 'Module not found.' });
    }

    // Register the user for the module
    // Check if user is already registered
    if (module.registeredUsers.includes(user._id)) {
      return res.status(400).json({ status: 'failed', message: 'You are already registered for this module.' });
    }

    // Add the user to the registered users list
    module.registeredUsers.push(user._id);

    // Save the updated module
    await module.save();

    res.status(200).json({
      status: 'succeeded',
      message: 'Module registered successfully.',
      module,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'failed', message: 'Server error' });
  }
};

// Controller for lecturers to add content to their modules
exports.addContentToModule = async (req, res) => {
  const { moduleId, title, body } = req.body;
  const user = req.user;  // User object from middleware (authenticated user)

  // Ensure that the user is a lecturer
  if (user.role !== 'lecturer') {
    return res.status(403).json({
      status: 'failed',
      message: 'Only lecturers can add content to modules.',
    });
  }

  try {
    // Find the module by its ID
    const module = await Module.findById(moduleId);

    if (!module) {
      return res.status(404).json({
        status: 'failed',
        message: 'Module not found.',
      });
    }

    // Ensure that the lecturer is registered for the module
    if (!module.registeredUsers.includes(user._id)) {
      return res.status(403).json({
        status: 'failed',
        message: 'You must be registered for this module to add content.',
      });
    }

    // Add content to the module
    module.content.push({
      title,
      body,
      createdBy: user._id,
      createdByRole: user.role,
    });

    // Save the module with new content
    await module.save();

    res.status(200).json({
      status: 'succeeded',
      message: 'Content added to module successfully.',
      module,
    });
  } catch (err) {
    console.error(err);
    if (err.code === 11000 && err.keyPattern && err.keyPattern.subjectCode) {
    return res.status(400).json({
      status: 'failed',
      message: `A module with the subject code "${subjectCode}" already exists.`,
    });
  }

  res.status(500).json({ status: 'failed', message: 'An unexpected server error occurred.' });
  }
};

// Controller for viewing modules (students and lecturers)
exports.viewModules = async (req, res) => {
  const user = req.user;  // User object from middleware (authenticated user)

  try {
    // Find modules that the logged-in user is registered for
    const modules = await Module.find({
      registeredUsers: user._id,
    });

    if (modules.length === 0) {
      return res.status(404).json({
        status: 'failed',
        message: 'You are not registered for any modules.',
      });
    }

    // Students can only view content added by lecturers
    if (user.role === 'student') {
      const modulesWithContent = modules.map((module) => ({
        moduleName: module.moduleName,
        description: module.description,
        content: module.content.filter((content) => content.createdByRole === 'lecturer'),
      }));

      res.status(200).json({
        status: 'succeeded',
        modules: modulesWithContent,
      });
    } else {
      // Lecturers can view all modules and content
      res.status(200).json({
        status: 'succeeded',
        modules,
      });
    }
  } catch (err) {
    console.error(err);
    if (err.code === 11000 && err.keyPattern && err.keyPattern.subjectCode) {
        return res.status(400).json({
          status: 'failed',
          message: `A module with the subject code "${subjectCode}" already exists.`,
        });
      }
    
      res.status(500).json({ status: 'failed', message: 'An unexpected server error occurred.' });
  }
};


// Controller for admin to delete a module
exports.deleteModule = async (req, res) => {
    const { moduleId } = req.params;
    const user = req.user;
  
    // Ensure the user is an admin
    if (user.role !== 'admin') {
      return res.status(403).json({
        status: 'failed',
        message: 'Only admins can delete modules.',
      });
    }
  
    try {
      // Find and delete the module
      const module = await Module.findByIdAndDelete(moduleId);
      
      if (!module) {
        return res.status(404).json({
          status: 'failed',
          message: 'Module not found.',
        });
      }
  
      // Remove the module from all registered users
      await User.updateMany(
        { _id: { $in: module.registeredUsers } },
        { $pull: { registeredModules: moduleId } }
      );
  
      res.status(200).json({
        status: 'succeeded',
        message: 'Module deleted successfully.',
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ status: 'failed', message: 'Server error' });
    }
  };


  // Controller for admin to view all modules
exports.viewAllModulesByAdmin = async (req, res) => {
    const user = req.user;
  
 
    try {
      const modules = await Module.find().populate('createdBy', 'name email');
  
      if (!modules.length) {
        return res.status(404).json({
          status: 'failed',
          message: 'No modules found.',
        });
      }
  
      res.status(200).json({
        status: 'succeeded',
        modules,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        status: 'failed',
        message: 'An unexpected server error occurred.',
      });
    }
  };


exports.editModule = async (req, res) => {
  const { moduleId } = req.params;
  const { moduleName, description, subjectCode } = req.body;
  const user = req.user;

  // Ensure the user is an admin
  if (user.role !== 'admin') {
    return res.status(403).json({
      status: 'failed',
      message: 'Only admins can edit modules.',
    });
  }

  try {
    // Find the module by ID
    const module = await Module.findById(moduleId);

    if (!module) {
      return res.status(404).json({
        status: 'failed',
        message: 'Module not found.',
      });
    }

    // Update fields if provided
    if (moduleName) module.moduleName = moduleName;
    if (description) module.description = description;
    if (subjectCode) module.subjectCode = subjectCode;

    // Save updated module
    await module.save();

    res.status(200).json({
      status: 'succeeded',
      message: 'Module updated successfully.',
      module,
    });
  } catch (err) {
    console.error(err);
    if (err.code === 11000 && err.keyPattern && err.keyPattern.subjectCode) {
      return res.status(400).json({
        status: 'failed',
        message: `A module with the subject code "${subjectCode}" already exists.`,
      });
    }

    res.status(500).json({ status: 'failed', message: 'Server error' });
  }
};



  