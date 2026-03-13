import express from "express";
import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import axios from "axios";

dotenv.config();
const app = express();

const server = http.createServer(app);
const port = process.env.PORT || 5000;

const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_BASE_URL,
  },
});

//event ke emit korle io.emit use korte hoy
io.on("connection", (socket) => {
  //============= Identity API fetch start ================== //
  socket.on("identity", async (userId) => {
    await axios.post(`${process.env.NEXT_BASE_URL}/api/socket/connect`, {
      userId,
      socketId: socket.id,
    });
  });
  //============= Identity API fetch End ================== //

  //============= Update Location API fetch Start ================== //

  socket.on("update-location", async ({ userId, latitude, longitude }) => {
    const location = {
      type: "Point",
      coordinates: [longitude, latitude],
    };
    await axios.post(
      `${process.env.NEXT_BASE_URL}/api/socket/update_location`,
      { userId, location },
    );
  });
  //============= Update Location API fetch End ================== //

  //kono kisu listen korle socket.io use korte hoy
  socket.on("disconnect", () => {
    console.log("User disconnected", socket.id);
  });
});

server.listen(port, () => {
  console.log("Server Started at", port);
});
