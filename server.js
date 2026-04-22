import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 5000;

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://livestock-marketplace-six.vercel.app",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", ({ listingId, buyerId }) => {
    const room = `${listingId}_${buyerId}`;
    socket.join(room);
  });

  socket.on("sendMessage", (data) => {
    const room = `${data.listingId}_${data.buyerId}`;
    io.to(room).emit("receiveMessage", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(PORT, () => {
  console.log(`Socket server running on port ${PORT}`);
});
