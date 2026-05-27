import http from "node:http";
import https from "node:https";
import app from "./app.js";
import { initializeDatabase } from "./database/initDatabase.js";
import { initializeChatStore } from "./chat/chatStore.js";
import { attachChatSocket } from "./chat/chatSocket.js";
import selfsigned from "selfsigned";

const PORT = process.env.PORT || 8080;
const USE_HTTPS = process.env.HTTPS === "true";

await initializeDatabase();
await initializeChatStore();

const createServer = () => {
  if (!USE_HTTPS) {
    return http.createServer(app);
  }

  const certificate = selfsigned.generate(
    [{ name: "commonName", value: "TripWise LAN Development" }],
    { days: 30, keySize: 2048 }
  );

  return https.createServer(
    {
      key: certificate.private,
      cert: certificate.cert
    },
    app
  );
};

const httpServer = createServer();
attachChatSocket(httpServer);

httpServer.listen(PORT, "0.0.0.0", () => {
  // Keep startup output intentionally minimal for lab use.
  const protocol = USE_HTTPS ? "https" : "http";
  console.log(`TripWise backend running on ${protocol}://0.0.0.0:${PORT}`);
});
