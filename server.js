import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);

// 🔥 Track online users
const onlineUsers = {};

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://livestock-marketplace-six.vercel.app", // 🔁 replace this
    ],
    methods: ["GET", "POST"],
  },
});

// ✅ Optional route (for testing)
app.get("/", (req, res) => {
  res.send("Socket server running 🚀");
});

// 🚀 SOCKET LOGIC
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // 🟢 Track user online
  socket.on("userOnline", (userId) => {
    onlineUsers[userId] = socket.id;
    io.emit("onlineUsers", onlineUsers);
  });

  // 📍 Join room (listing + buyer)
  socket.on("joinRoom", ({ listingId, buyerId }) => {
    const room = `${listingId}_${buyerId}`;
    socket.join(room);
    console.log("Joined room:", room);
  });

  // 💬 Send message
  socket.on("sendMessage", (data) => {
    const room = `${data.listingId}_${data.buyerId}`;
    io.to(room).emit("receiveMessage", data);
  });

  // ✍️ Typing
  socket.on("typing", ({ listingId, buyerId }) => {
    const room = `${listingId}_${buyerId}`;
    socket.to(room).emit("typing");
  });

  socket.on("stopTyping", ({ listingId, buyerId }) => {
    const room = `${listingId}_${buyerId}`;
    socket.to(room).emit("stopTyping");
  });

  // 👁️ Seen
  socket.on("markSeen", ({ listingId, buyerId }) => {
    const room = `${listingId}_${buyerId}`;
    socket.to(room).emit("seen");
  });

  // 🔴 Disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    // remove user from online list
    for (let userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
        break;
      }
    }

    io.emit("onlineUsers", onlineUsers);
  });
});

// 🚀 Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Socket server running on ${PORT}`);
});