import * as chatStore from "../chat/chatStore.js";

export const listMessages = async (_req, res) => {
  const messages = await chatStore.listMessages();
  res.status(200).json(messages);
};
