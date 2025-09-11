"use client";
import { useEffect, useRef, useState } from "react";
import { userAvatars, chatEmojis, reactionEmojis } from "@/lib/emojis";
import {
  Search,
  Check,
  CheckCheck,
  RotateCcw,
  Image,
  Send,
  UserX,
  Lightbulb,
  X,
  Loader,
  Sparkles,
} from "@/lib/lucid-icons";
import { io, type Socket } from "socket.io-client";
import { useRouter } from "next/navigation";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "";

type MessageReactions = {
  [messageId: string]: string[]; // messageId -> array of emoji strings
};

interface PartnerInterface {
  commonInterests: any;
  isRandomMatch: any;
}

const Chat = () => {
  const route = useRouter();

  // socket & connection
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // UI / avatars / session
  const [myAvatar, setMyAvatar] = useState("");
  const [partnerAvatar, setPartnerAvatar] = useState("");
  const [isChatConnected, setIsChatConnected] = useState(false);
  const [partnerInfo, setPartnerInfo] = useState<PartnerInterface | null>(null);
  const [partnerOnlineStatus, setPartnerOnlineStatus] = useState(false);
  const [roomId, setRoomId] = useState<string | null>(null);

  // setup modal
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupStep, setSetupStep] = useState(1);
  const [selectedGender, setSelectedGender] = useState("");
  const [genderFilter, setGenderFilter] = useState("both");
  type Interest = string;
  const [selectedInterests, setSelectedInterests] = useState<Interest[]>([]);
  const [customInterest, setCustomInterest] = useState("");
  const [timeoutDuration, setTimeoutDuration] = useState<number>(15);

  // search / matching state
  const [isSearching, setIsSearching] = useState(false);
  const [searchTimeLeft, setSearchTimeLeft] = useState(0);
  const [isRandomSearchPhase, setIsRandomSearchPhase] = useState(false);

  // messages & typing
  const [messages, setMessages] = useState<any[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [partnerTyping, setPartnerTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<any>(null);
  const [myTypingTimeout, setMyTypingTimeout] = useState<any>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [lastTypingTime, setLastTypingTime] = useState(0);

  // pickers
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);

  // gifs, reactions, statuses
  const [gifs, setGifs] = useState<any[]>([]);
  const [isLoadingGifs, setIsLoadingGifs] = useState(false);
  const [selectedGifProvider, setSelectedGifProvider] = useState("both");
  const [messageReactions, setMessageReactions] = useState<MessageReactions>({});
  const [showReactionPicker, setShowReactionPicker] = useState<any>(null);
  const [messageStatuses, setMessageStatuses] = useState<any>({});

  // errors / misc
  const [error, setError] = useState("");

  // scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, partnerTyping]);

  // Initialize socket once on mount
  useEffect(() => {
    if (!SOCKET_URL) {
      setError("Socket URL is not configured (NEXT_PUBLIC_SOCKET_URL).");
      return;
    }

    const newSocket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      autoConnect: true,
    });

    setSocket(newSocket);

    newSocket.on("connect", () => {
      console.log("🔌 Connected to socket server", newSocket.id);
      setIsConnected(true);

      // if a session exists, ask server to restore
      const sessionId = localStorage.getItem("sessionId");
      if (sessionId) {
        newSocket.emit("restore_session", { sessionId });
      } else {
        // let server create session and respond with 'session_created'
      }
    });

    newSocket.on("disconnect", (reason: any) => {
      console.log("🔌 Socket disconnected:", reason);
      setIsConnected(false);
      setIsChatConnected(false);
    });

    newSocket.on("connect_error", (err: any) => {
      console.error("Socket connection error", err);
      setError("Failed to connect to chat server");
    });

    // session created
    newSocket.on("session_created", ({ sessionId }: any) => {
      if (sessionId) {
        localStorage.setItem("sessionId", sessionId);
      }
    });

    // session restored: server can send room/chatHistory if active
    newSocket.on("session_restored", ({ room, chatHistory, sessionId }: any) => {
      if (room && room.roomId) {
        console.log("Session restored, rejoining room", room.roomId);
        setRoomId(room.roomId);
        setIsChatConnected(true);
        setIsSearching(false);
        setIsRandomSearchPhase(false);
        // try to restore avatars
        const storedMyAvatar = localStorage.getItem("myAvatar");
        const storedPartnerAvatar = localStorage.getItem("partnerAvatar");
        if (storedMyAvatar && storedPartnerAvatar) {
          setMyAvatar(storedMyAvatar);
          setPartnerAvatar(storedPartnerAvatar);
        }
        // restore messages
        if (chatHistory && Array.isArray(chatHistory)) {
          setMessages(
            chatHistory.map((msg: any) => ({
              ...msg,
              timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
              type: msg.senderId === sessionId ? "sent" : "received",
              messageType: msg.type || "text",
            }))
          );
        }
        // get partnerInfo
        const partner = room.userInfo?.find((u: any) => u.sessionId !== sessionId);
        if (partner) {
          setPartnerInfo({
            commonInterests: room.commonInterests || [],
            isRandomMatch: !room.commonInterests || room.commonInterests.length === 0,
          });
        }
      }
    });

    // matched event
    newSocket.on("matched", (data: any) => {
      console.log("Matched:", data);
      setIsSearching(false);
      setIsChatConnected(true);
      setRoomId(data.roomId || null);
      setPartnerInfo(data.partnerInfo || null);
      setPartnerOnlineStatus(true);

      // assign avatars
      const available = [...userAvatars];
      const mine = available.splice(Math.floor(Math.random() * available.length), 1)[0];
      const partner = available[Math.floor(Math.random() * available.length)];
      setMyAvatar(mine);
      setPartnerAvatar(partner);
      localStorage.setItem("myAvatar", mine);
      localStorage.setItem("partnerAvatar", partner);

      // system message
      const systemMessage = {
        id: `sys-${Date.now()}`,
        type: "system",
        content: data.partnerInfo?.isRandomMatch
          ? "Connected to someone new! Say hello! 👋"
          : `✨ You both like: ${data.partnerInfo?.commonInterests?.join(" • ")}`,
        timestamp: new Date(),
      };
      setMessages([systemMessage]);
    });

    // new message from partner
    newSocket.on("new_message", (data: any) => {
      const newMsg = {
        id: data.id || `m-${Date.now()}`,
        type: "received",
        content: data.content,
        messageType: data.type || "text",
        timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
      };
      setMessages((prev) => [...prev, newMsg]);
      setPartnerTyping(false);
    });

    // partner typing
    newSocket.on("user_typing", () => {
      setPartnerTyping(true);
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      const t = setTimeout(() => setPartnerTyping(false), 3500);
      setTypingTimeout(t);
    });

    // partner stopped typing
    newSocket.on("user_stopped_typing", () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      setPartnerTyping(false);
    });

    // partner disconnected
    newSocket.on("partner_disconnected", () => {
      const disconnectMessage = {
        id: `sys-${Date.now()}`,
        type: "system",
        content: "Your chat partner has disconnected this chat",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, disconnectMessage]);
      setIsChatConnected(false);
      setRoomId(null);
      setShowSetupModal(true);
      setPartnerOnlineStatus(false);
    });

    // message reaction
    newSocket.on("message_reaction", (data: any) => {
      setMessageReactions((prev: any) => {
        const updated = {
          ...prev,
          [data.messageId]: [...(prev[data.messageId] || []), data.emoji],
        };
        return updated;
      });
    });

    // server-side error events
    newSocket.on("error", (err: any) => {
      if (err && err.message) {
        setError(err.message);
      }
    });

    return () => {
      console.log("Cleaning up socket listeners & connection");
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      if (myTypingTimeout) {
        clearTimeout(myTypingTimeout);
      }
      newSocket.removeAllListeners();
      newSocket.close();
      setSocket(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper: toggle reaction picker
  const toggleReactionPicker = (messageId: any) => {
    setShowReactionPicker(showReactionPicker === messageId ? null : messageId);
  };

  const addReaction = (messageId: any, emoji: any) => {
    setMessageReactions((prev: any) => ({
      ...prev,
      [messageId]: [...(prev[messageId] || []), emoji],
    }));
    setShowReactionPicker(null);

    if (socket && isChatConnected) {
      socket.emit("add_reaction", { messageId, emoji });
    }
  };

  // Typing handler — throttled & emits to socket
  const handleTyping = (e: any) => {
    const value = e.target.value;
    setCurrentMessage(value);

    if (!socket || !isChatConnected) return;

    const now = Date.now();
    if (value.length === 0) {
      if (isTyping) {
        setIsTyping(false);
        socket.emit("user_stopped_typing");
      }
      if (myTypingTimeout) {
        clearTimeout(myTypingTimeout);
        setMyTypingTimeout(null);
      }
      return;
    }

    if (!isTyping) {
      setIsTyping(true);
      socket.emit("user_typing");
      setLastTypingTime(now);
    } else if (now - lastTypingTime > 1000) {
      socket.emit("user_typing");
      setLastTypingTime(now);
    }

    if (myTypingTimeout) clearTimeout(myTypingTimeout);
    const t = setTimeout(() => {
      setIsTyping(false);
      socket.emit("user_stopped_typing");
    }, 2000);
    setMyTypingTimeout(t);
  };

  // Send text message
  const sendMessage = () => {
    if (!currentMessage.trim()) return;
    if (!socket || !isChatConnected) {
      setError("Please connect to a chat first");
      return;
    }

    const messageId = `m-${Date.now()}`;
    const messageData = {
      id: messageId,
      content: currentMessage.trim(),
      type: "text",
      timestamp: new Date().toISOString(),
    };

    socket.emit("send_message", messageData);

    // stop typing
    if (isTyping) {
      setIsTyping(false);
      socket.emit("user_stopped_typing");
    }
    if (myTypingTimeout) {
      clearTimeout(myTypingTimeout);
      setMyTypingTimeout(null);
    }

    // Add locally
    const newMessage = {
      id: messageId,
      type: "sent",
      content: currentMessage.trim(),
      messageType: "text",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setMessageStatuses((prev: any) => ({
      ...prev,
      [messageId]: { status: "sent", timestamp: new Date() },
    }));
    setCurrentMessage("");
    setShowEmojiPicker(false);
    setShowGifPicker(false);
    setShowImagePicker(false);
  };

  // Add gif / image helpers (similar pattern)
  const addGif = (gifUrl: any) => {
    if (!socket || !isChatConnected) {
      setError("Please connect to a chat first");
      return;
    }
    const messageId = `m-${Date.now()}`;
    const messageData = { id: messageId, content: gifUrl, type: "gif", timestamp: new Date().toISOString() };
    socket.emit("send_message", messageData);

    const newMessage = {
      id: messageId,
      type: "sent",
      content: gifUrl,
      messageType: "gif",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setMessageStatuses((prev: any) => ({
      ...prev,
      [messageId]: { status: "sent", timestamp: new Date() },
    }));
    setShowGifPicker(false);
  };

  const addImage = (base64Image: any, fileName = "image") => {
    if (!socket || !isChatConnected) {
      setError("Please connect to a chat first");
      return;
    }
    const messageId = `m-${Date.now()}`;
    const messageData = { id: messageId, content: base64Image, type: "image", fileName, timestamp: new Date().toISOString() };
    socket.emit("send_message", messageData);

    const newMessage = {
      id: messageId,
      type: "sent",
      content: base64Image,
      messageType: "image",
      fileName,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setMessageStatuses((prev: any) => ({
      ...prev,
      [messageId]: { status: "sent", timestamp: new Date() },
    }));
    setShowImagePicker(false);
  };

  const handleImageUpload = (event: any) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      addImage(e.target.result, file.name);
    };
    reader.readAsDataURL(file);
  };

  // search/start logic
  const startSearch = () => {
    if (!socket || !isConnected) {
      setError("Not connected to server");
      return;
    }
    const userInfo = {
      gender: selectedGender,
      genderFilter,
      interests: selectedInterests,
      timeoutDuration,
    };
    socket.emit("start_chat", userInfo);

    if (selectedInterests.length === 0) {
      setSearchTimeLeft(timeoutDuration);
      setIsRandomSearchPhase(true);
      socket.emit("switch_to_random_search");
    } else {
      setSearchTimeLeft(timeoutDuration);
      setIsRandomSearchPhase(false);
    }
    setIsSearching(true);
    setError("");
  };

  const searchAgain = () => {
    // reuse startSearch but attempt to disconnect first
    handleDisconnect();
    setTimeout(() => {
      if (!socket || !isConnected) {
        setError("Not connected to server");
        return;
      }
      startSearch();
    }, 100);
  };

  // simple disconnect handler
  const handleDisconnect = () => {
    if (socket && roomId) {
      socket.emit("leave_room", { roomId });
    }
    setIsChatConnected(false);
    setMessages([]);
    setPartnerInfo(null);
    setRoomId(null);
    setPartnerOnlineStatus(false);
  };

  // interests helpers
  const handleCustomInterestAdd = () => {
    if (customInterest.trim() && !selectedInterests.includes(customInterest.trim())) {
      setSelectedInterests((prev) => [...prev, customInterest.trim()]);
      setCustomInterest("");
    }
  };
  const handleInterestRemove = (interest: any) => {
    setSelectedInterests((prev) => prev.filter((i) => i !== interest));
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col relative overflow-hidden">
      {/* Floating background omitted for brevity (kept in your original) */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Decorative elements kept from original (you can paste them back if needed) */}
      </div>

      {/* Header */}
      <div className="bg-gray-800 p-3 md:p-4 border-b border-gray-700 flex-shrink-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex-1 mr-2">
            <div className="flex items-center gap-2">
              {isSearching ? (
                <>
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-yellow-400 animate-pulse"></div>
                  <span className="text-white font-medium text-sm md:text-base">Finding your chat buddy...</span>
                </>
              ) : isChatConnected ? (
                <>
                  <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${partnerOnlineStatus ? "bg-green-400" : "bg-red-400"}`}></div>
                  <span className={`text-white font-medium text-sm md:text-base ${partnerOnlineStatus ? "text-green-300" : "text-red-300"}`}>
                    {partnerOnlineStatus ? "Online" : "Offline"}
                  </span>
                </>
              ) : partnerInfo ? (
                <>
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-red-400"></div>
                  <span className="text-white font-medium text-sm md:text-base">Partner Disconnected</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-gray-400"></div>
                  <span className="text-white font-medium text-sm md:text-base">Ready to chat</span>
                </>
              )}
            </div>

            {isSearching && (
              <div className="text-xs md:text-sm text-gray-400 mt-1">
                <span className="text-purple-400 font-medium">{searchTimeLeft}s</span> remaining
                {selectedInterests.length > 0 && !isRandomSearchPhase && (
                  <span className="hidden sm:inline"> • Looking for: {selectedInterests.slice(0, 2).join(", ")}{selectedInterests.length > 2 ? "..." : ""}</span>
                )}
                {isRandomSearchPhase && <span className="hidden sm:inline"> • Expanding search...</span>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Message area */}
      <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-3 md:space-y-4 scrollbar-hide" style={{ height: "calc(100vh - 140px)" }}>
        {isSearching && messages.length === 0 && (
          <div className="flex justify-center items-center h-full">
            <div className="text-center text-gray-400 px-4">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mb-3 md:mb-4 flex items-center justify-center animate-pulse">
                <Search className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-medium text-white mb-2 md:mb-3">{isRandomSearchPhase ? "Random Search" : "Interest Search"}</h3>
              <p className="text-sm text-gray-300 mb-3 md:mb-4 leading-relaxed">
                {isRandomSearchPhase
                  ? "Now searching for anyone online to chat with!"
                  : selectedInterests.length > 0
                  ? `Finding someone who shares your interests: ${selectedInterests.slice(0, 2).join(", ")}${selectedInterests.length > 2 ? "..." : ""}`
                  : "🔍 Getting ready to find you someone awesome!"}
              </p>

              <div className="text-purple-400 font-medium mb-3 md:mb-4 text-lg md:text-xl">{searchTimeLeft} seconds remaining</div>

              <div className="w-32 md:w-48 bg-gray-700 rounded-full h-1.5 mt-2 mx-auto">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full transition-all duration-1000"
                  style={{
                    width: `${((timeoutDuration - searchTimeLeft) / Math.max(timeoutDuration, 1)) * 100}%`,
                  }}
                />
              </div>

              <button
                onClick={() => {
                  setIsSearching(false);
                  setIsRandomSearchPhase(false);
                  setShowSetupModal(true);
                }}
                className="text-white/50 hover:text-white/80 text-sm mt-4 md:mt-6 underline"
              >
                Change preferences
              </button>
            </div>
          </div>
        )}

        {/* Messages list */}
        {messages.map((message: any) => (
          <div
            key={message?.id}
            className={`flex ${
              message?.type === "sent" ? "justify-end" : message?.type === "system" ? "justify-center" : "justify-start"
            } ${message?.type === "sent" ? "slide-in-right" : "slide-in-left"}`}
          >
            {message?.type !== "system" && (
              <div className="flex items-end gap-2 md:gap-3 max-w-[85%] md:max-w-[75%] relative">
                {message?.type === "received" && (
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-lg md:text-xl mb-1 border-2 border-white/20 shadow-lg flex-shrink-0">
                    {partnerAvatar}
                  </div>
                )}
                <div className="relative">
                  <div
                    className={`${
                      message?.messageType === "gif" || message?.messageType === "image"
                        ? ""
                        : `message-bubble ${message?.type === "sent" ? "message-sent" : "message-received"}`
                    } text-sm md:text-base group cursor-pointer`}
                    onClick={() => toggleReactionPicker(message?.id)}
                  >
                    {message?.messageType === "gif" ? (
                      <div className="relative inline-block">
                        <img src={message?.content} alt="GIF" className="max-w-[200px] max-h-[200px] rounded-lg" loading="lazy" />
                        {message?.type === "sent" && (
                          <div className="absolute bottom-1 right-1 bg-black/50 rounded-md px-1">
                            {/* MessageStatusIndicator omitted visual; reuse if available */}
                          </div>
                        )}
                      </div>
                    ) : message?.messageType === "image" ? (
                      <div className="relative inline-block">
                        <img src={message?.content} alt="Shared image" className="max-w-[250px] max-h-[250px] rounded-lg cursor-pointer hover:opacity-90 transition-opacity" loading="lazy" />
                      </div>
                    ) : (
                      <div className="flex items-end justify-between gap-2">
                        <span className="flex-1">{message?.content}</span>
                      </div>
                    )}
                  </div>

                  {/* Reactions */}
                  {messageReactions[message?.id] && messageReactions[message?.id].length > 0 && (
                    <div className="absolute -bottom-2 left-0 flex gap-1 bg-gray-800 rounded-full px-2 py-1 shadow-lg border border-gray-600">
                      {[...new Set(messageReactions[message?.id])].map((emoji, index) => {
                        const count = messageReactions[message?.id].filter((r: any) => r === emoji).length;
                        return (
                          <span key={index} className="text-xs flex items-center gap-1">
                            {emoji}
                            {count > 1 && <span className="text-gray-400">{count}</span>}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Reaction picker */}
                  {showReactionPicker === message?.id && (
                    <div data-reaction-picker className={`absolute ${message?.type === "sent" ? "right-0" : "left-0"} -top-12 bg-gray-800 rounded-full px-3 py-2 shadow-xl border border-gray-600 flex gap-2 z-10`}>
                      {reactionEmojis.map((emoji, idx) => (
                        <button
                          key={idx}
                          onClick={(e) => {
                            e.stopPropagation();
                            addReaction(message?.id, emoji);
                          }}
                          className="hover:scale-125 transition-transform duration-150 text-lg"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {message?.type === "sent" && (
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg md:text-xl mb-1 border-2 border-white/20 shadow-lg flex-shrink-0">
                    {myAvatar}
                  </div>
                )}
              </div>
            )}

            {message?.type === "system" && <div className="message-bubble message-system text-sm md:text-base max-w-[90%] md:max-w-[75%]">{message?.content}</div>}
          </div>
        ))}

        {partnerTyping && isChatConnected && (
          <div className="flex justify-start slide-in-left">
            <div className="flex items-end gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-lg md:text-xl mb-1 border-2 border-white/20 shadow-lg">
                {partnerAvatar}
              </div>
              <div className="message-bubble message-received">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full opacity-60"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full opacity-60"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full opacity-60"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom input / controls */}
      <div className="bg-gray-800/90 backdrop-blur-sm p-3 md:p-4 border-t border-gray-700/50 relative shadow-lg flex-shrink-0">
        {isChatConnected ? (
          <div className="flex gap-2 md:gap-3 items-center">
            <button
              onClick={() => {
                const disconnectMessage: any = {
                  id: `sys-${Date.now()}`,
                  type: "system",
                  content: "You disconnected the chat",
                  timestamp: new Date(),
                };
                setMessages((prev) => [...prev, disconnectMessage]);
                handleDisconnect();
                setShowSetupModal(true);
              }}
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 md:px-4 py-2 rounded-lg flex items-center gap-1 md:gap-2 transition-all duration-200 text-sm md:text-base"
            >
              <RotateCcw className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Next</span>
            </button>

            <div className="flex-1 relative">
              <input
                type="text"
                value={currentMessage}
                onChange={handleTyping}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Send a message"
                className="input-field w-full text-sm md:text-base min-w-0"
              />
            </div>

            <div className="flex gap-1 md:gap-2">
              <button
                onClick={() => {
                  if (!isChatConnected) {
                    setError("Please connect to a chat first");
                    return;
                  }
                  setShowEmojiPicker(!showEmojiPicker);
                  setShowGifPicker(false);
                }}
                className="btn-icon btn-secondary group"
                title="Add Emoji"
              >
                <span className="text-base md:text-lg group-hover:scale-110 transition-transform">😀</span>
              </button>

              <button
                onClick={() => {
                  if (!isChatConnected) {
                    setError("Please connect to a chat first");
                    return;
                  }
                  setShowGifPicker(!showGifPicker);
                  setShowEmojiPicker(false);
                  setShowImagePicker(false);
                  if (!showGifPicker) {
                    setGifs([]);
                  }
                }}
                className="btn-icon btn-secondary group"
                title="Send GIF"
              >
                <div className="flex items-center justify-center w-5 h-5 bg-gradient-to-r from-purple-400 to-pink-400 rounded group-hover:scale-110 transition-transform">
                  <span className="text-xs font-bold text-white">GIF</span>
                </div>
              </button>

              <label className="btn-icon btn-secondary group cursor-pointer">
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                <Image className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
              </label>

              <button onClick={sendMessage} disabled={!currentMessage.trim()} className={`btn-icon ${currentMessage.trim() ? "btn-primary" : "bg-gray-600 cursor-not-allowed"} p-2 md:p-3`}>
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        ) : partnerInfo ? (
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-gray-400 mb-3">
              <UserX className="w-4 h-4 md:w-5 md:h-5" />
              <span className="text-sm md:text-base">Partner has left the chat</span>
            </div>
            <button onClick={searchAgain} className="gradient-button text-white px-4 md:px-6 py-2 rounded-lg flex items-center gap-2 mx-auto text-sm md:text-base">
              <RotateCcw className="w-3 h-3 md:w-4 md:h-4" />
              Search Again
            </button>
          </div>
        ) : (
          <div className="text-center">
            <button
              onClick={() => {
                setShowSetupModal(true);
              }}
              className="gradient-button text-white px-4 md:px-6 py-2 rounded-lg flex items-center gap-2 mx-auto text-sm md:text-base"
            >
              <Search className="w-3 h-3 md:w-4 md:h-4" />
              Start Chat
            </button>
          </div>
        )}
      </div>

      {/* Setup Modal */}
      {showSetupModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-lg flex items-center justify-center p-3 z-50 overflow-hidden">
          <div className="modal-card w-full max-w-xs md:max-w-sm text-white max-h-[95vh] animate-fade-in relative flex flex-col overflow-hidden mx-2">
            {/* Step 1: Gender */}
            {setupStep === 1 && !selectedGender && (
              <>
                <h2 className="text-xl md:text-2xl font-bold mb-6 md:mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-secondary-500 relative">
                  What's your gender?
                </h2>
                <div className="mb-8 md:mb-10">
                  <div className="grid grid-cols-2 gap-5 md:gap-6">
                    <button
                      onClick={() => {
                        setSelectedGender("male");
                        setSetupStep(2);
                      }}
                      className="p-6 md:p-8 rounded-xl border border-gray-700/50 hover:border-primary-400 hover:bg-primary-400/10 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      <div className="text-center">
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-primary-500 to-blue-500 rounded-full mx-auto mb-4 md:mb-5 flex items-center justify-center shadow-lg">
                          <span className="text-white text-3xl md:text-4xl">👨</span>
                        </div>
                        <div className="font-medium text-base md:text-lg text-white">Male</div>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedGender("female");
                        setSetupStep(2);
                      }}
                      className="p-6 md:p-8 rounded-xl border border-gray-700/50 hover:border-secondary-400 hover:bg-secondary-400/10 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      <div className="text-center">
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-secondary-500 to-pink-500 rounded-full mx-auto mb-4 md:mb-5 flex items-center justify-center shadow-lg">
                          <span className="text-white text-3xl md:text-4xl">👩</span>
                        </div>
                        <div className="font-medium text-base md:text-lg text-white">Female</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (!selectedGender) {
                        setError("Please select your gender");
                        return;
                      }
                      setSetupStep(2);
                    }}
                    className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 text-white py-3 px-4 rounded-xl"
                  >
                    Continue
                  </button>
                </div>
              </>
            )}

            {/* Step 2: Preferences */}
            {(setupStep === 2 || selectedGender) && setupStep !== 1 && (
              <>
                <div className="flex items-center justify-between mb-4 p-4 pb-0">
                  <h2 className="text-lg md:text-xl font-bold text-center flex-1">Let's Match You Up!</h2>
                  {selectedGender && (
                    <button
                      onClick={() => {
                        setSelectedGender("");
                        setSetupStep(1);
                      }}
                      className="text-gray-400 hover:text-primary-400 text-xs flex items-center ml-2"
                    >
                      Change Gender
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden px-4" style={{ maxHeight: "calc(95vh - 140px)" }}>
                  {/* Gender filter */}
                  <div className="mb-6">
                    <p className="font-medium mb-3 text-sm text-white/90 flex items-center">Match me with:</p>
                    <div className="grid grid-cols-3 gap-3">
                      <button onClick={() => setGenderFilter("male")} className={`p-3 rounded-xl text-sm ${genderFilter === "male" ? "bg-gradient-to-r from-primary-500 to-blue-500 text-white" : "bg-gray-800/80"}`}>
                        Male
                      </button>
                      <button onClick={() => setGenderFilter("both")} className={`p-3 rounded-xl text-sm ${genderFilter === "both" ? "bg-gradient-to-r from-primary-500 to-secondary-500 text-white" : "bg-gray-800/80"}`}>
                        Anyone
                      </button>
                      <button onClick={() => setGenderFilter("female")} className={`p-3 rounded-xl text-sm ${genderFilter === "female" ? "bg-gradient-to-r from-secondary-500 to-pink-500 text-white" : "bg-gray-800/80"}`}>
                        Female
                      </button>
                    </div>
                  </div>

                  {/* Interests */}
                  <div className="mb-6">
                    <p className="font-medium mb-3 text-sm text-white/90 flex items-center">Your Interests:</p>
                    {selectedInterests.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-white/80 mb-2">Selected ({selectedInterests.length}):</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedInterests.map((interest, index) => (
                            <span key={index} className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5">
                              {interest}
                              <button onClick={() => handleInterestRemove(interest)} className="hover:bg-white/20 rounded-full p-0.5">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 mb-4">
                      <input type="text" value={customInterest} onChange={(e) => setCustomInterest(e.target.value)} onKeyPress={(e) => e.key === "Enter" && handleCustomInterestAdd()} placeholder="Gaming, Photography, Travel..." className="flex-1 bg-gray-800/80 border border-gray-700/50 rounded-lg px-3 py-2 text-sm text-white" />
                      <button onClick={handleCustomInterestAdd} disabled={!customInterest.trim()} className="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm">
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Timeout */}
                  <div className="mb-6">
                    <p className="font-medium mb-3 text-sm">Max Wait Duration</p>
                    <div className="flex gap-2">
                      {[{ value: 5, label: "5 sec" }, { value: 15, label: "15 sec" }, { value: 30, label: "30 sec" }].map((option) => (
                        <button key={option.value} onClick={() => setTimeoutDuration(option.value)} className={`flex-1 px-3 py-2 rounded-lg text-xs ${timeoutDuration === option.value ? "bg-purple-500 text-white" : "bg-gray-800/80"}`}>
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-2 border-t border-gray-700/30">
                  <button
                    onClick={() => {
                      if (!selectedGender) {
                        setError("Please select your gender");
                        return;
                      }
                      setShowSetupModal(false);
                      setSetupStep(2);
                      setPartnerInfo(null);
                      setMessages([]);
                      if (isChatConnected) {
                        searchAgain();
                      } else {
                        startSearch();
                      }
                    }}
                    disabled={!selectedGender}
                    className={`w-full py-3 px-4 rounded-xl text-sm md:text-base font-medium ${selectedGender ? "bg-gradient-to-r from-primary-500 to-secondary-500 text-white" : "bg-gray-700 text-gray-400 cursor-not-allowed"}`}
                  >
                    <Search className="w-4 h-4 inline-block mr-2" />
                    {isChatConnected ? "Find New Match" : "Start Chat"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
