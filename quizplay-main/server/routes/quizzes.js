const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const QuizSession = require('../models/QuizSession');

// Helper to generate a 6-digit code
function generateQuizCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Create a new quiz
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, questions } = req.body;

    const quiz = new Quiz({
      admin_id: req.user.id,
      title,
      description,
      category,
      questions
    });

    await quiz.save();
    res.json(quiz);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get user's quizzes
router.get('/', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ admin_id: req.user.id }).sort({ createdAt: -1 });
    
    // Add questionCount to each quiz for the frontend
    const quizzesWithCount = quizzes.map(q => ({
      ...q.toObject(),
      questionCount: q.questions.length
    }));
    
    res.json(quizzesWithCount);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get specific quiz
router.get('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ msg: 'Quiz not found' });
    }
    // ensure the requester is the admin
    if (quiz.admin_id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    res.json(quiz);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Create a new session for a quiz
router.post('/:id/sessions', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ msg: 'Quiz not found' });
    }

    if (quiz.admin_id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    let code;
    let isUnique = false;
    // ensure unique code
    while (!isUnique) {
      code = generateQuizCode();
      const existing = await QuizSession.findOne({ code });
      if (!existing) {
        isUnique = true;
      }
    }

    const session = new QuizSession({
      quiz_id: quiz._id,
      code,
      status: 'waiting'
    });

    await session.save();
    res.json(session);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Join a session (no auth required)
router.post('/sessions/join', async (req, res) => {
  try {
    const { code, nickname } = req.body;
    
    const session = await QuizSession.findOne({ code });
    
    if (!session) {
      return res.status(404).json({ msg: 'Session not found' });
    }
    
    if (session.status !== 'waiting') {
      return res.status(400).json({ msg: 'Quiz has already started or finished' });
    }

    // Check if nickname exists
    if (session.participants.some(p => p.nickname === nickname)) {
      return res.status(400).json({ msg: 'Nickname already taken in this session' });
    }

    const newParticipant = {
      nickname,
      score: 0,
      has_finished: false,
      answers: []
    };

    session.participants.push(newParticipant);
    await session.save();

    res.json({ sessionId: session._id, nickname });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get session details (for participants and admin)
router.get('/sessions/:id', async (req, res) => {
  try {
    const session = await QuizSession.findById(req.params.id).populate('quiz_id');
    if (!session) {
      return res.status(404).json({ msg: 'Session not found' });
    }

    // Don't send full quiz with correct answers to participants if it hasn't started or is ongoing?
    // We'll manage this through socket.io, but providing basic info here
    const response = session.toObject();
    
    // Hide correct answers from the response
    if (response.quiz_id && response.quiz_id.questions) {
      response.quiz_id.questions.forEach(q => {
         delete q.correct_answer_index;
         delete q.explanation;
      });
    }

    res.json(response);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
