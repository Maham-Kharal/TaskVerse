const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  completed: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  dueDate: {
    type: Date
  },
  // ✅ NEW: Category for your 5 pages
  category: {
    type: String,
    enum: ['student', 'home', 'business', 'personal', 'fitness', 'general'],
    default: 'general'
  },
  // ✅ NEW: Which specific tool created this
  toolType: {
    type: String,
    enum: [
      'studyPlanner',
      'assignmentChecklist',
      'examCountdown',
      'groceryList',
      'cleaningChecklist',
      'mealPrepList',
      'meetingNotes',
      'projectToDo',
      'expenseList',
      'moodTracker',
      'smallJournal',
      'visionBoard',
      'waterTracker',
      'workoutRoutines',
      'mealCalories',
      'generalTask'
    ],
    default: 'generalTask'
  },
  // ✅ NEW: Flexible data storage for different tools
  toolData: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);