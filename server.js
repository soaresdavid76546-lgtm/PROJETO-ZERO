const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 20;
const players = new Map();

app.get("/", (_req, res) => res.json({ name: "PROJETO ZERO BR server", online: true, players: players.size, maxPlayers: MAX_PLAYERS }));

io.on("connection", socket => {
  if (players.size >= MAX_PLAYERS) { socket.emit("full"); socket.disconnect(true); return; }
  socket.on("join", data => {
    players.set(socket.id, { id: socket.id, name: String(data?.name || "Jogador").slice(0,16), x: 0, z: 0, yaw: 0 });
    io.emit("players", players.size);
    io.emit("state", Array.from(players.values()));
  });
  socket.on("move", data => {
    const p = players.get(socket.id);
    if (!p || !data) return;
    p.x = Math.max(-68, Math.min(68, Number(data.x) || 0));
    p.z = Math.max(-68, Math.min(68, Number(data.z) || 0));
    p.yaw = Number(data.yaw) || 0;
    socket.broadcast.emit("playerMoved", p);
  });
  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("players", players.size);
    io.emit("playerLeft", socket.id);
  });
});
server.listen(PORT, "0.0.0.0", () => console.log(`PROJETO ZERO server listening on ${PORT}`));
