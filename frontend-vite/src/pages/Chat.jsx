import Message from "../components/Message";
import { useState, useEffect, useRef } from "react";
import { BeatLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../App.css";

import {
  Plus,
  MessageSquare,
  Send,
  PanelLeftClose,
  Sparkles,
  Menu,
  Trash2,
  LogOut
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

function Chat() {

  const {user, logout} = useAuth();
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const handleLogOut = async() => {
    try {
      setLogoutLoading(true);
      setLogoutError("");

      await logout();

      navigate("/login", {replace: true});
    }
    catch(error) {
      console.error("Logout failed: ", error);
      setLogoutError(error.message || "Unable to logout");
    }
    finally {
      setLogoutLoading(false);
    }
  }

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const response = await fetch(`${API_URL}/api/thread`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Something went wrong");
        }

        setChats(
          data.data.map((thread) => ({
            id: thread.threadId,
            title: thread.title,
            messages: thread.messages || []
          }))
        );
      } catch (error) {
        console.error("Fetch chats error:", error);
      }
    };

    fetchChats();
  }, []);

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();
    setMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    let chatId = activeChat;

    if (!chatId) {
      chatId = Date.now().toString();
      setActiveChat(chatId);

      setChats((prev) => [
        {
          id: chatId,
          title: userMessage,
          messages: []
        },
        ...prev
      ]);
    }

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  role: "user",
                  content: userMessage
                }
              ]
            }
          : chat
      )
    );

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage,
          threadId: chatId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Chat request failed");
      }

      setActiveChat(data.threadId);

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                id: data.threadId,
                messages: [
                  ...chat.messages,
                  {
                    role: "assistant",
                    content: data.reply
                  }
                ]
              }
            : chat
        )
      );
    } catch (error) {
      console.error("Chat error:", error);

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [
                  ...chat.messages,
                  {
                    role: "assistant",
                    content: "Unable to connect to the server. Please try again."
                  }
                ]
              }
            : chat
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteChat = async (threadId) => {
    try {
      const response = await fetch(
        `${API_URL}/api/thread/${encodeURIComponent(threadId)}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete conversation");
      }

      setChats((prev) =>
        prev.filter((chat) => chat.id !== threadId)
      );

      if (activeChat === threadId) {
        setActiveChat(null);
      }
    } catch (error) {
      console.error("Delete chat error:", error);
      alert("Unable to delete conversation. Please try again.");
    }
  };

  const currentChat = chats.find((chat) => chat.id === activeChat);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [currentChat?.messages.length, loading]);

  const newChat = () => {
    setActiveChat(null);
    setMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <div className="app-container">
      {sidebarOpen && (
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="brand">
              <div className="brand-badge">
                <Sparkles size={16} />
              </div>
              <span>Aether GPT</span>
            </div>

            <button
              className="icon-btn"
              onClick={() => setSidebarOpen(false)}
              title="Close sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          </div>

          <button className="new-chat-btn" onClick={newChat}>
            <Plus size={17} />
            <span>New Chat</span>
          </button>

          <div className="history-heading">Your Conversations</div>

          <div className="chat-history">
            {chats.length === 0 ? (
              <div className="chat-history-empty">No conversations yet</div>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`history-item ${
                    activeChat === chat.id ? "active" : ""
                  }`}
                >
                  <button
                    className="history-chat-btn"
                    onClick={() => setActiveChat(chat.id)}
                    title={chat.title}
                  >
                    <MessageSquare size={15} />
                    <span>{chat.title}</span>
                  </button>

                  <button
                    className="delete-chat-btn"
                    onClick={() => deleteChat(chat.id)}
                    title="Delete conversation"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="sidebar-bottom">
            <div className="sidebar-footer">
              <div className="sidebar-avatar">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>

              <div className="user-info">
                <strong>{user?.name || "Souvik"}</strong>
              </div>
            </div>

            {logoutError && <div className="auth-error">{logoutError}</div>}

            <button
              className="logout-btn"
              onClick={handleLogOut}
              disabled={logoutLoading}
            >
              <LogOut size={16} />
              <span>{logoutLoading ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </aside>
      )}

      <main className="main-content">
        <header className="topbar">
          {!sidebarOpen && (
            <button
              className="hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              title="Open sidebar"
            >
              <Menu size={20} />
            </button>
          )}

          <span className="model-name">
            Aether GPT <span>3.6</span>
          </span>
        </header>

        <section className="chat-area">
          {!currentChat ? (
            <div className="welcome-screen">
              <div className="welcome-icon">
                <Sparkles size={26} />
              </div>

              <h1>What can I help you with?</h1>
              <p>Ask anything. Explore ideas. Create something amazing.</p>
            </div>
          ) : (
            <div className="messages-container">
              {currentChat.messages.map((msg, index) => (
                <Message
                  key={index}
                  role={msg.role}
                  content={msg.content}
                  userName={user?.name}
                />
              ))}

              {loading && activeChat === currentChat.id && (
                <div className="message-row assistant">
                  <div className="message-avatar">
                    <Sparkles size={17} />
                  </div>

                  <div className="typing-indicator">
                    <BeatLoader color="#a78bfa" size={7} margin={3} />
                  </div>
                </div>
              )}

              <div ref={bottomRef}></div>
            </div>
          )}
        </section>

        <div className="input-section">
          <div className="input-box">
            <textarea
              ref={textareaRef}
              placeholder="What's the plan?"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
            />

            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={!message.trim() || loading}
              title="Send message"
            >
              <Send size={18} />
            </button>
          </div>

          <p className="disclaimer">
            Aether GPT can make mistakes. Verify important information.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Chat;