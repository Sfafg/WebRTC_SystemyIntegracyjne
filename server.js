const express = require("express");
const app = express();
app.use(express.static(__dirname));
const server = app.listen(3000, () => console.log("http://localhost:3000"));

const WebSocket = require("ws");
const wss = new WebSocket.Server({ server });
wss.on("connection", (socket) => {
	socket.on("message", (message) => {
		wss.clients.forEach((client) => {
			if (client !== socket && client.readyState === WebSocket.OPEN) {
				client.send(message.toString());
			}
		});
	});
});
