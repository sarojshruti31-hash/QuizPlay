const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  nickname: {
    type: String,
    required: true,
  },
  score: {
    type: Number,
    default: 0,
  },
  has_finished: {
    type: Boolean,
    default: false,
  },
  answers: [{
    question_index: Number,
    selected_option: Number,
    is_correct: Boolean,
    points_earned: Number,
    time_taken: Number
  }]
});

const quizSessionSchema = new mongoose.Schema({
  quiz_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
  },
  code: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['waiting', 'active', 'finished'],
    default: 'waiting',
  },
  participants: [participantSchema],
  current_question_index: {
    type: Number,
    default: -1,
  }
}, { timestamps: true });

module.exports = mongoose.model('QuizSession', quizSessionSchema);
