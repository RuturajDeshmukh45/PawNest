import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import api from "../../api/axios";
import { connectSocket } from "../../lib/socket";
import { useAuthStore } from "../../store/authStore";
import { EmptyState } from "../../components/ui/Common";
import { format } from "date-fns";

export default function Chat() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activeUserId, setActiveUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [contacts, setContacts] = useState([]);
  const bottomRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    api.get("/messages").then(({ data }) => setConversations(data.data.conversations));

    // Populate a contact list so a conversation can be started fresh
    if (user.role === "owner") {
      api.get("/vets").then(({ data }) => setContacts(data.data.vets.map((v) => v.user)));
    }

    const socket = connectSocket();
    socketRef.current = socket;
    if (socket) {
      socket.on("message:new", (msg) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        setConversations((prev) => {
          const otherId = msg.senderId === user.id ? msg.receiverId : msg.senderId;
          const exists = prev.some((c) => c.otherUserId === otherId);
          if (exists) return prev;
          return [{ conversationId: msg.conversationId, otherUserId: otherId, lastMessage: msg, otherUser: null }, ...prev];
        });
      });
    }
    return () => socket?.off("message:new");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeUserId) return;
    api.get(`/messages/${activeUserId}`).then(({ data }) => setMessages(data.data.messages));
  }, [activeUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim() || !activeUserId) return;
    const content = input;
    setInput("");
    try {
      const { data } = await api.post("/messages", { receiverId: activeUserId, content });
      setMessages((prev) => [...prev, data.data.message]);
    } catch {
      // input already cleared; on failure we simply don't add the message
    }
  }

  const activeContact =
    conversations.find((c) => c.otherUserId === activeUserId)?.otherUser ||
    contacts.find((c) => c.id === activeUserId);

  const combinedList = [
    ...conversations,
    ...contacts
      .filter((c) => !conversations.some((conv) => conv.otherUserId === c.id))
      .map((c) => ({ otherUserId: c.id, otherUser: c, lastMessage: null })),
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500">Chat directly with your {user.role === "owner" ? "vet" : "clients"}.</p>
      </div>

      <div className="card grid grid-cols-1 overflow-hidden md:grid-cols-3" style={{ height: "70vh" }}>
        <div className="border-r border-slate-100 md:col-span-1">
          <div className="h-full overflow-y-auto">
            {combinedList.length === 0 ? (
              <EmptyState icon={MessageCircle} title="No conversations" message="Start a chat once you have an appointment." />
            ) : (
              combinedList.map((c) => (
                <button
                  key={c.otherUserId}
                  onClick={() => setActiveUserId(c.otherUserId)}
                  className={`flex w-full items-center gap-3 border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50 ${
                    activeUserId === c.otherUserId ? "bg-teal-50" : ""
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-800">
                    {(c.otherUser?.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {c.otherUser?.name || "Unknown user"}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {c.lastMessage?.content || "Say hello 👋"}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col md:col-span-2">
          {!activeUserId ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
              Select a conversation to start chatting.
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-800">{activeContact?.name || "Conversation"}</p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.senderId === user.id ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-xs rounded-2xl px-3.5 py-2 text-sm ${
                        m.senderId === user.id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      <p>{m.content}</p>
                      <p className={`mt-1 text-[10px] ${m.senderId === user.id ? "text-teal-100" : "text-slate-400"}`}>
                        {format(new Date(m.createdAt), "p")}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-slate-100 p-3">
                <input
                  className="input"
                  placeholder="Type a message…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className="btn-primary px-3">
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
