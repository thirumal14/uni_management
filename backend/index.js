const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const compression = require('compression');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

// Connect to database
connectDB();

const app = express();

// Performance and Security Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  hsts: false,
}));
app.use(compression());
app.use(cors());
app.use(express.json());

// Only log when developing
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/enrollments', require('./routes/enrollmentRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));
app.use('/api/submissions', require('./routes/submissionRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/classrooms', require('./routes/classroomRoutes'));

app.get('/', (req, res) => {
  res.send('UniManage API is running...');
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[CORE] UniManage System Active`);
  console.log(`[NETWORK] Target: http://localhost:${PORT}`);
});
