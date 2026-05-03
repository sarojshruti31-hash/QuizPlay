const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const QuizSession = require('./models/QuizSession');
const Quiz = require('./models/Quiz');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

const { MongoMemoryServer } = require('mongodb-memory-server');

// Connect to MongoDB
const startDB = async () => {
  try {
    console.log('Starting Local In-Memory MongoDB to bypass network blocks...');
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log('✅ Successfully connected to Local In-Memory MongoDB!');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};
startDB();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/quizzes', require('./routes/quizzes'));

// Socket.io for realtime gameplay
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_session', async ({ sessionId, nickname }) => {
    socket.join(sessionId);
    console.log(`User ${nickname || 'Admin'} joined session ${sessionId}`);

    // If it's a participant, broadcast to the room that someone joined
    if (nickname) {
      io.to(sessionId).emit('participant_joined', { nickname });
    }
  });

  socket.on('start_quiz', async ({ sessionId }) => {
    try {
      const session = await QuizSession.findById(sessionId);
      if (session) {
        session.status = 'active';
        session.current_question_index = 0;
        await session.save();
        
        io.to(sessionId).emit('quiz_started', { current_question_index: 0 });
      }
    } catch (error) {
      console.error('Error starting quiz:', error);
    }
  });

  socket.on('next_question', async ({ sessionId, nextIndex }) => {
    try {
      const session = await QuizSession.findById(sessionId);
      if (session) {
        session.current_question_index = nextIndex;
        await session.save();
        
        io.to(sessionId).emit('question_changed', { current_question_index: nextIndex });
      }
    } catch (error) {
      console.error('Error changing question:', error);
    }
  });

  socket.on('submit_answer', async ({ sessionId, nickname, questionIndex, selectedOption, timeTaken }) => {
    try {
      const session = await QuizSession.findById(sessionId).populate('quiz_id');
      if (!session) return;

      const question = session.quiz_id.questions[questionIndex];
      const isCorrect = question.correct_answer_index === selectedOption;
      
      // Calculate points based on time taken (max 1000 per question, minimum 500 if correct)
      // Assuming a 30 second timer
      let pointsEarned = 0;
      if (isCorrect) {
        const timeRatio = Math.max(0, 30 - timeTaken) / 30;
        pointsEarned = Math.round(500 + (500 * timeRatio));
      }

      const participant = session.participants.find(p => p.nickname === nickname);
      if (participant) {
        participant.score += pointsEarned;
        participant.answers.push({
          question_index: questionIndex,
          selected_option: selectedOption,
          is_correct: isCorrect,
          points_earned: pointsEarned,
          time_taken: timeTaken
        });
        await session.save();

        io.to(sessionId).emit('score_updated', { 
          nickname, 
          score: participant.score,
          isCorrect,
          pointsEarned
        });
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  });

  socket.on('end_quiz', async ({ sessionId }) => {
    try {
      const session = await QuizSession.findById(sessionId);
      if (session) {
        session.status = 'finished';
        await session.save();
        
        io.to(sessionId).emit('quiz_ended', { participants: session.participants });
      }
    } catch (error) {
      console.error('Error ending quiz:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
