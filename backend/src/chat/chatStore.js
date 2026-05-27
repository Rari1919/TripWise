import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../../data");
const file = path.resolve(dataDir, "chat-messages.json");

fs.mkdirSync(dataDir, { recursive: true });

const adapter = new JSONFile(file);
const db = new Low(adapter, { messages: [] });

export const initializeChatStore = async () => {
  await db.read();
  db.data ||= { messages: [] };
  await db.write();
};

export const listMessages = async () => {
  await db.read();
  return db.data.messages.slice(-100);
};

export const addMessage = async ({ userId, username, displayName, text }) => {
  await db.read();

  const message = {
    id: crypto.randomUUID(),
    userId,
    username,
    displayName,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  db.data.messages.push(message);
  await db.write();
  return message;
};

export const resetMessages = async () => {
  db.data = { messages: [] };
  await db.write();
};
