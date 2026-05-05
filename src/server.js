const express = require('express');
const cors = require('cors');
const http = require('http');
const multer = require('multer');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});

const PORT = process.env.PORT || 3000;
const API_PREFIX = '/api';

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const upload = multer({ storage: multer.memoryStorage() });

const nowIso = () => new Date().toISOString();

const users = [
  {
    _id: 'u_me',
    name: 'Aman Bisht',
    dob: '1997-04-14T00:00:00.000Z',
    gender: 'male',
    religion: 'Hindu',
    caste: 'Rajput',
    district: 'Dehradun',
    city: 'Dehradun',
    nativeVillage: 'Kempty',
    education: 'B.Tech',
    profession: 'Software Engineer',
    annualIncome: '8-12 LPA',
    height: 174,
    photos: ['https://picsum.photos/seed/u_me/500/700'],
    profilePhoto: 'https://picsum.photos/seed/u_me/500/700',
    isVerified: true,
    isPremium: false,
    swipesLeft: 50,
    aboutMe: 'Simple, family-oriented and values Uttarakhand culture.',
    phone: '9999999999',
  },
  {
    _id: 'u_2',
    name: 'Anjali Rawat',
    dob: '1999-09-10T00:00:00.000Z',
    gender: 'female',
    religion: 'Hindu',
    caste: 'Brahmin',
    district: 'Pauri Garhwal',
    city: 'Kotdwar',
    nativeVillage: 'Yamkeshwar',
    education: 'MBA',
    profession: 'HR Manager',
    annualIncome: '6-10 LPA',
    height: 162,
    photos: ['https://picsum.photos/seed/u_2/500/700'],
    profilePhoto: 'https://picsum.photos/seed/u_2/500/700',
    isVerified: true,
    isPremium: true,
    swipesLeft: 100,
    aboutMe: 'Looking for a respectful and grounded life partner.',
    phone: '8888888888',
  },
  {
    _id: 'u_3',
    name: 'Kavya Negi',
    dob: '1998-12-01T00:00:00.000Z',
    gender: 'female',
    religion: 'Hindu',
    caste: 'Rajput',
    district: 'Almora',
    city: 'Almora',
    nativeVillage: 'Ranikhet',
    education: 'M.Sc',
    profession: 'Teacher',
    annualIncome: '4-6 LPA',
    height: 158,
    photos: ['https://picsum.photos/seed/u_3/500/700'],
    profilePhoto: 'https://picsum.photos/seed/u_3/500/700',
    isVerified: false,
    isPremium: false,
    swipesLeft: 30,
    aboutMe: 'I value family traditions and meaningful connections.',
    phone: '7777777777',
  },
  {
    _id: 'u_4',
    name: 'Rhea Joshi',
    dob: '1996-07-18T00:00:00.000Z',
    gender: 'female',
    religion: 'Hindu',
    caste: 'Brahmin',
    district: 'Nainital',
    city: 'Haldwani',
    nativeVillage: 'Bhimtal',
    education: 'B.Com',
    profession: 'Business Analyst',
    annualIncome: '7-9 LPA',
    height: 165,
    photos: ['https://picsum.photos/seed/u_4/500/700'],
    profilePhoto: 'https://picsum.photos/seed/u_4/500/700',
    isVerified: true,
    isPremium: false,
    swipesLeft: 40,
    aboutMe: 'Open-minded, caring and career-focused.',
    phone: '6666666666',
  },
];

const swipes = [];
const matches = [];
const messagesByRoom = {};

function makeId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function getUserById(userId) {
  return users.find((u) => u._id === userId);
}

function authMiddleware(req, _res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  req.userId = token ? 'u_me' : 'u_me';
  next();
}

function ensureRoomMessages(roomId) {
  if (!messagesByRoom[roomId]) {
    messagesByRoom[roomId] = [];
  }
  return messagesByRoom[roomId];
}

app.get('/', (_req, res) => {
  res.json({ ok: true, name: 'uttarakhand-shaadi-backend' });
});

app.post(`${API_PREFIX}/auth/send-otp`, (_req, res) => {
  res.json({
    success: true,
    message: 'OTP sent (dev mode)',
    otp: '123456',
  });
});

app.post(`${API_PREFIX}/auth/verify-otp`, (req, res) => {
  const { otp } = req.body || {};
  if (!otp) {
    return res.status(400).json({ message: 'otp is required' });
  }
  res.json({
    token: 'dev-token',
    refreshToken: 'dev-refresh-token',
    user: getUserById('u_me'),
  });
});

app.post(`${API_PREFIX}/auth/register`, authMiddleware, (req, res) => {
  const me = getUserById(req.userId);
  Object.assign(me, req.body || {});
  return res.json({
    message: 'Profile registered successfully',
    user: me,
  });
});

app.post(`${API_PREFIX}/auth/login`, (_req, res) => {
  res.json({
    token: 'dev-token',
    refreshToken: 'dev-refresh-token',
    user: getUserById('u_me'),
  });
});

app.post(`${API_PREFIX}/auth/refresh-token`, (_req, res) => {
  res.json({ token: 'dev-token' });
});

app.get(`${API_PREFIX}/profile/me`, authMiddleware, (req, res) => {
  const me = getUserById(req.userId);
  if (!me) return res.status(404).json({ message: 'User not found' });
  return res.json({ user: me });
});

app.put(`${API_PREFIX}/profile/me`, authMiddleware, (req, res) => {
  const me = getUserById(req.userId);
  if (!me) return res.status(404).json({ message: 'User not found' });
  Object.assign(me, req.body || {});
  return res.json({ user: me });
});

app.get(`${API_PREFIX}/profile/:id`, authMiddleware, (req, res) => {
  const user = getUserById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json({ user });
});

app.post(
  `${API_PREFIX}/profile/photos`,
  authMiddleware,
  upload.array('photos'),
  (req, res) => {
    const me = getUserById(req.userId);
    if (!me) return res.status(404).json({ message: 'User not found' });
    const files = req.files || [];
    const photoUrls = files.map(
      (_f, i) => `https://picsum.photos/seed/${makeId(`upload${i}`)}/500/700`
    );
    me.photos = [...me.photos, ...photoUrls];
    if (!me.profilePhoto && me.photos.length) {
      me.profilePhoto = me.photos[0];
    }
    return res.json({ photoUrls });
  }
);

app.delete(`${API_PREFIX}/profile/photos/:id`, authMiddleware, (req, res) => {
  const me = getUserById(req.userId);
  if (!me) return res.status(404).json({ message: 'User not found' });
  me.photos = me.photos.filter((p) => p !== req.params.id);
  if (me.profilePhoto === req.params.id) {
    me.profilePhoto = me.photos[0] || '';
  }
  return res.json({ success: true });
});

app.post(`${API_PREFIX}/users/:id/block`, authMiddleware, (_req, res) => {
  res.json({ success: true, message: 'User blocked' });
});

app.post(`${API_PREFIX}/users/:id/report`, authMiddleware, (_req, res) => {
  res.json({ success: true, message: 'User reported' });
});

app.get(`${API_PREFIX}/match/profiles`, authMiddleware, (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const me = getUserById(req.userId);
  const list = users.filter((u) => u._id !== me._id);
  const start = (page - 1) * limit;
  const end = start + limit;
  return res.json({ profiles: list.slice(start, end) });
});

app.post(`${API_PREFIX}/match/swipe`, authMiddleware, (req, res) => {
  const { targetUserId, action } = req.body || {};
  const me = getUserById(req.userId);
  const target = getUserById(targetUserId);

  if (!targetUserId || !action) {
    return res.status(400).json({ message: 'targetUserId and action required' });
  }
  if (!target) {
    return res.status(404).json({ message: 'Target user not found' });
  }

  swipes.push({
    _id: makeId('swipe'),
    userId: me._id,
    targetUserId,
    action,
    createdAt: nowIso(),
  });

  if (action !== 'like') {
    return res.json({ isMatch: false });
  }

  const alreadyMatched = matches.find(
    (m) =>
      (m.user1._id === me._id && m.user2._id === targetUserId) ||
      (m.user1._id === targetUserId && m.user2._id === me._id)
  );
  if (alreadyMatched) return res.json({ isMatch: false });

  const shouldMatch = Math.random() < 0.45;
  if (!shouldMatch) return res.json({ isMatch: false });

  const chatRoomId = makeId('room');
  const match = {
    _id: makeId('match'),
    user1: me,
    user2: target,
    matchedAt: nowIso(),
    chatRoomId,
    unreadCount: 0,
    lastMessage: null,
  };
  matches.unshift(match);
  ensureRoomMessages(chatRoomId);

  return res.json({
    isMatch: true,
    matchedUser: target,
  });
});

app.get(`${API_PREFIX}/match/matches`, authMiddleware, (req, res) => {
  const me = getUserById(req.userId);
  const list = matches.filter(
    (m) => m.user1._id === me._id || m.user2._id === me._id
  );
  return res.json({ matches: list });
});

app.get(`${API_PREFIX}/chat/rooms`, authMiddleware, (req, res) => {
  const me = getUserById(req.userId);
  const rooms = matches
    .filter((m) => m.user1._id === me._id || m.user2._id === me._id)
    .map((m) => ({
      chatRoomId: m.chatRoomId,
      users: [m.user1, m.user2],
      lastMessage: m.lastMessage,
      updatedAt: m.matchedAt,
      unreadCount: m.unreadCount || 0,
    }));
  return res.json({ rooms });
});

app.get(`${API_PREFIX}/chat/messages/:roomId`, authMiddleware, (req, res) => {
  const roomId = req.params.roomId;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 30);
  const roomMessages = ensureRoomMessages(roomId);
  const start = Math.max(0, roomMessages.length - page * limit);
  const end = roomMessages.length - (page - 1) * limit;
  const paged = roomMessages.slice(start, Math.max(start, end));
  return res.json({ messages: paged });
});

io.on('connection', (socket) => {
  socket.on('join_room', (chatRoomId) => {
    if (!chatRoomId) return;
    socket.join(chatRoomId);
  });

  socket.on('typing', (payload) => {
    const { chatRoomId, isTyping } = payload || {};
    if (!chatRoomId) return;
    socket.to(chatRoomId).emit('user_typing', {
      chatRoomId,
      isTyping: !!isTyping,
      userId: 'u_me',
    });
  });

  socket.on('mark_read', (payload) => {
    const { chatRoomId, messageIds } = payload || {};
    if (!chatRoomId) return;
    socket.to(chatRoomId).emit('messages_read', {
      chatRoomId,
      messageIds: messageIds || [],
    });
  });

  socket.on('send_message', (payload) => {
    const { chatRoomId, receiverId, content, type = 'text' } = payload || {};
    if (!chatRoomId || !receiverId || !content) return;

    const message = {
      _id: makeId('msg'),
      chatRoomId,
      sender: 'u_me',
      receiver: receiverId,
      content,
      type,
      isRead: false,
      createdAt: nowIso(),
    };

    const roomMessages = ensureRoomMessages(chatRoomId);
    roomMessages.push(message);
    io.to(chatRoomId).emit('new_message', message);

    const match = matches.find((m) => m.chatRoomId === chatRoomId);
    if (match) {
      match.lastMessage = content;
      match.unreadCount = (match.unreadCount || 0) + 1;
    }
  });
});

server.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
