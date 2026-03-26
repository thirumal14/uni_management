const Message = require('../models/Message');
const User = require('../models/User');
const Course = require('../models/Course');
const asyncHandler = require('express-async-handler');

// @desc    Send a message
const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, content } = req.body;
  const message = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    content,
  });
  res.status(201).json(message);
});

// @desc    Get messages between two users
const getMessages = asyncHandler(async (req, res) => {
  const otherUserId = req.params.userId;
  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiver: otherUserId },
      { sender: otherUserId, receiver: req.user._id },
    ],
  })
    .sort({ createdAt: 1 })
    .lean();
  
  // Mark as read in background for speed
  Message.updateMany(
    { sender: otherUserId, receiver: req.user._id, isRead: false },
    { isRead: true }
  ).exec();
  
  res.json(messages);
});

// @desc    Get contacts (Students/Lecturers)
const getContacts = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') {
     const users = await User.find({ _id: { $ne: req.user._id } })
        .select('name role studentId email')
        .lean();
     return res.json(users);
  }

  const courses = await Course.find(
    req.user.role === 'lecturer' 
    ? { lecturer: req.user._id } 
    : { students: req.user._id }
  )
    .populate('lecturer students', 'name role studentId email')
    .select('_id lecturer students')
    .lean();

  let contactsMap = new Map();
  courses.forEach(course => {
    if (req.user.role === 'student') {
       if (course.lecturer) contactsMap.set(course.lecturer._id.toString(), course.lecturer);
    } else {
       course.students?.forEach(s => contactsMap.set(s._id.toString(), s));
    }
  });

  res.json(Array.from(contactsMap.values()));
});

// @desc    Get recent conversations
const getConversations = asyncHandler(async (req, res) => {
    const messages = await Message.find({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
      .populate('sender receiver', 'name role studentId')
      .sort({ createdAt: -1 })
      .lean();

    const conversationsMap = new Map();

    messages.forEach(msg => {
        const isSender = msg.sender._id.toString() === req.user._id.toString();
        const otherUser = isSender ? msg.receiver : msg.sender;
        const otherId = otherUser._id.toString();

        if (!conversationsMap.has(otherId)) {
            conversationsMap.set(otherId, {
                otherUser,
                lastMessage: msg,
                unreadCount: !isSender && !msg.isRead ? 1 : 0
            });
        } else if (!isSender && !msg.isRead) {
            conversationsMap.get(otherId).unreadCount++;
        }
    });

    res.json(Array.from(conversationsMap.values()));
});

module.exports = { sendMessage, getMessages, getContacts, getConversations };
