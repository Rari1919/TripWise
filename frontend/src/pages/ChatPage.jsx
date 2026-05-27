import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../api/config";
import { useAuth } from "../context/AuthContext";
import "../styles/chat.css";

function ChatPage() {
  const { user, token, hasPermission } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  const socket = useMemo(() => {
    if (!user) {
      return null;
    }

    return io(SOCKET_URL, {
      autoConnect: false,
      auth: { token }
    });
  }, [user, token]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleHistory = (history) => setMessages(history);
    const handleMessage = (message) =>
      setMessages((current) => [...current, message]);

    socket.connect();
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("chat:history", handleHistory);
    socket.on("chat:message", handleMessage);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("chat:history", handleHistory);
      socket.off("chat:message", handleMessage);
      socket.disconnect();
    };
  }, [socket]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!hasPermission("CHAT_USE")) {
    return <Navigate to="/trips" replace />;
  }

  const sendMessage = (event) => {
    event.preventDefault();
    if (!text.trim() || !socket) {
      return;
    }

    socket.emit("chat:message", { text });
    setText("");
  };

  return (
    <section className="chat-page">
      <div className="chat-header">
        <div>
          <h2>Real-Time Chat</h2>
          <p>
            {user.displayName} - {user.roles.join(", ")}
          </p>
        </div>
        <span className={`chat-status ${isConnected ? "online" : "offline"}`}>
          {isConnected ? "Connected" : "Connecting"}
        </span>
      </div>

      <div className="chat-shell">
        <div className="messages" aria-label="Chat messages">
          {messages.map((message) => (
            <article
              className={`message ${
                message.username === user.username ? "own" : ""
              }`}
              key={message.id}
            >
              <div className="message-meta">
                <strong>{message.displayName}</strong>
                <span>{new Date(message.createdAt).toLocaleTimeString()}</span>
              </div>
              <p>{message.text}</p>
            </article>
          ))}
        </div>

        <form className="message-form" onSubmit={sendMessage}>
          <input
            aria-label="Message"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a message..."
          />
          <button className="button primary" type="submit">
            Send
          </button>
        </form>
      </div>
    </section>
  );
}

export default ChatPage;
