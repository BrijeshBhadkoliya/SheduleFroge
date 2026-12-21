// socket/chatSocket.js

const onlineUsers = new Map();
const chatMessages = [];

const initChatSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('register', (userId) => {
      if (!userId) return;
      socket.userId = userId;
      onlineUsers.set(userId, socket.id);

      io.emit('online_users', Array.from(onlineUsers.keys()));
    });

    socket.on('get_messages', ({ userId, partnerId }) => {
      const history = chatMessages.filter(
        (msg) =>
          (msg.senderId === userId && msg.receiverId === partnerId) ||
          (msg.senderId === partnerId && msg.receiverId === userId)
      );
      socket.emit('messages_history', { partnerId, messages: history });
    });

    socket.on('send_message', ({ senderId, receiverId, text, time }) => {
      const newMsg = {
        id: Date.now(),
        senderId,
        receiverId,
        text,
        time,
      };

      chatMessages.push(newMsg);

      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('receive_message', newMsg);
      }

      socket.emit('message_sent', newMsg);
    });

    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('online_users', Array.from(onlineUsers.keys()));
      }
      console.log('User disconnected:', socket.id);
    });
  });
};

module.exports = initChatSocket;