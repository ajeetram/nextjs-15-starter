"use client";
import { useEffect, useRef, useState } from "react";
import { userAvatars } from "@/lib/emojis";
import { chatEmojis } from "@/lib/emojis";
import { reactionEmojis } from "@/lib/emojis";
import { Search, Check, CheckCheck, RotateCcw, Image, Send, UserX, Lightbulb, X, Loader, Sparkles } from "@/lib/lucid-icons"
import { io, type Socket } from "socket.io-client";
import { useRouter } from "next/navigation";
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

interface PartnerInterface {
  commonInterests: any,
  isRandomMatch: any
}
const Chat = () => {

  const [socket, setSocket] = useState<Socket>();
  const [myAvatar, setMyAvatar] = useState('');
  const [partnerAvatar, setPartnerAvatar] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupStep, setSetupStep] = useState(1); // 1: gender, 2: preferences
  const [selectedGender, setSelectedGender] = useState('');
  const [genderFilter, setGenderFilter] = useState('both');
  type Interest = string;
  const [selectedInterests, setSelectedInterests] = useState<Interest[]>([]);
  const [customInterest, setCustomInterest] = useState('');
  const [timeoutDuration, setTimeoutDuration] = useState(15);
  const [searchTimeLeft, setSearchTimeLeft] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [isRandomSearchPhase, setIsRandomSearchPhase] = useState(false);
  const [isChatConnected, setIsChatConnected] = useState(false);
  const [partnerInfo, setPartnerInfo] = useState<PartnerInterface | null>(null);
  const [messages, setMessages] = useState([null]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [roomId, setRoomId] = useState(null);
  const [error, setError] = useState('');
  const [showNextPopup, setShowNextPopup] = useState(false);
  const [popupCustomInterest, setPopupCustomInterest] = useState('');
  const [gifSearchQuery, setGifSearchQuery] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [myTypingTimeout, setMyTypingTimeout] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [lastTypingTime, setLastTypingTime] = useState(0);
  const [gifs, setGifs] = useState([]);
  const [isLoadingGifs, setIsLoadingGifs] = useState(false);
  const [gifSearchMode, setGifSearchMode] = useState('trending'); // 'trending' or 'search'
  const [selectedGifProvider, setSelectedGifProvider] = useState('both'); // 'giphy', 'tenor', or 'both'
  const [messageReactions, setMessageReactions] = useState<MessageReactions>({});
  const [showReactionPicker, setShowReactionPicker] = useState(null);
  const route = useRouter();

  // Message status tracking - production ready implementation
  const [messageStatuses, setMessageStatuses] = useState({}); // { messageId: { status: 'sent' | 'delivered' | 'read', timestamp: Date } }
  const [isWindowFocused, setIsWindowFocused] = useState(true);
  const [unreadMessages, setUnreadMessages] = useState([]); // Track unread received messages

  // Online status tracking
  const [partnerOnlineStatus, setPartnerOnlineStatus] = useState(false);

  // Message reactions
  // Define type for message reactions
  type MessageReactions = {
    [messageId: string]: string[]; // messageId -> array of emoji strings
  };


  // Refs
  const searchTimerRef = useRef<any>(null);
  const messagesEndRef = useRef<any>(null);

  // const toggleReactionPicker = (messageId:any) => {
  //     setShowReactionPicker(showReactionPicker === messageId ? null : messageId);
  //   };

  const MessageStatusIndicator = ({ messageId, messageStatuses }: { messageId: string; messageStatuses: any }) => {
    const status = messageStatuses[messageId];

    if (!status) return null;

    const getStatusIcon = () => {
      switch (status.status) {
        case 'sent':
          return <Check className="w-4 h-4 text-gray-300" />;
        case 'delivered':
          return <CheckCheck className="w-4 h-4 text-gray-300" />;
        case 'read':
          return <CheckCheck className="w-4 h-4 text-green-300" />;
        default:
          return null;
      }
    };
  }

  const resetChatState = () => {
    setIsChatConnected(false);
    setMessages([null]);
    setPartnerInfo(null);
    setRoomId(null);
    setIsSearching(false);
    setIsRandomSearchPhase(false);
    setPartnerTyping(false);
    setMyAvatar('');
    setPartnerAvatar('');
    setIsTyping(false);
    setLastTypingTime(0);
    setMessageReactions({});

    // Clear stored avatars from localStorage
    localStorage.removeItem('myAvatar');
    localStorage.removeItem('partnerAvatar');
    setShowReactionPicker(null);
    setMessageStatuses({}); // Clear message statuses
    setUnreadMessages([]); // Clear unread messages
    setPartnerOnlineStatus(false); // Reset partner online status
    if (typingTimeout) {
      clearTimeout(typingTimeout);
      setTypingTimeout(null);
    }
    if (myTypingTimeout) {
      clearTimeout(myTypingTimeout);
      setMyTypingTimeout(null);
    }
  };


  // Search countdown timer
  useEffect(() => {
    if (isSearching && searchTimeLeft > 0) {
      searchTimerRef.current = setTimeout(() => {
        setSearchTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isSearching && searchTimeLeft === 0 && !isRandomSearchPhase) {
      // Interest-based search timeout - switch to random search
      console.log('Interest-based search timeout - switching to random search with user selected duration');
      setIsRandomSearchPhase(true);
      setSearchTimeLeft(timeoutDuration); // Use user's selected timeout duration for random search too

      // CRITICAL: Tell backend to switch this user to random search
      if (socket) {
        socket.emit('switch_to_random_search');
      }
    } else if (isSearching && searchTimeLeft === 0 && isRandomSearchPhase) {
      // Random search phase expired - no match found
      console.log('🚫 SEARCH COMPLETE: Random search timeout - no match found');
      // Tell backend to clean up this user from waiting queue
      if (socket) {
        socket.emit('search_timeout');
        // Wait for confirmation before showing setup modal
        socket.once('search_timeout_confirmed', () => {
          setIsSearching(false);
          setIsRandomSearchPhase(false);
          // Clear any existing chat state
          if (isChatConnected || partnerInfo) {
            setMessages([]);
            setIsChatConnected(false);
            setPartnerInfo(null);
            setRoomId(null);
          }
          setShowSetupModal(true);
        });
      }
    }

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [isSearching, searchTimeLeft, isRandomSearchPhase, socket]);



  // Initialize socket connection
  useEffect(() => {
    const newSocket: any = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('🔌 Connected to server');
      setIsConnected(true);
      setError('');

      // Set socket immediately when connected
      setSocket(newSocket);

      // Try to restore session immediately after connection
      const sessionId = localStorage.getItem('sessionId');
      if (sessionId) {
        console.log(`📱 Found sessionId: ${sessionId}, attempting restore...`);
        newSocket.emit('restore_session', { sessionId });

        // Set a timeout for session restoration
        const restorationTimeout = setTimeout(() => {
          console.log('⏰ Session restoration timeout, going to home screen');
          route.push("/")
        }, 5000); // 5 second timeout

        // Store timeout ID to clear it if restoration succeeds
        newSocket.restorationTimeout = restorationTimeout;
      } else {
        console.log('📱 No existing sessionId found');
        // If no sessionId, go to home screen
        route.push("/");
      }
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
      setIsConnected(false);
      resetChatState();
    });

    newSocket.on('connect_error', (error: any) => {
      console.error('Connection error:', error);
      setError('Failed to connect to server');
      setIsConnected(false);
    });

    // Session restoration event handlers
    newSocket.on('session_restored', ({ session, room, chatHistory, sessionId }: { session: any, room: any, chatHistory: any, sessionId: any }) => {
      console.log('✅ Session restored:', { session, room, chatHistory, sessionId });

      // Clear restoration timeout
      if (newSocket.restorationTimeout) {
        clearTimeout(newSocket.restorationTimeout);
        delete newSocket.restorationTimeout;
      }

      if (room && room.roomId) {
        route.push("/chat")
        setRoomId(room.roomId);
        setIsChatConnected(true);
        setIsSearching(false);
        setIsRandomSearchPhase(false);

        // Restore avatars from localStorage if available
        const storedMyAvatar = localStorage.getItem('myAvatar');
        const storedPartnerAvatar = localStorage.getItem('partnerAvatar');

        if (storedMyAvatar && storedPartnerAvatar) {
          setMyAvatar(storedMyAvatar);
          setPartnerAvatar(storedPartnerAvatar);
        } else {
          // Fallback: generate new avatars if none stored
          const availableAvatars = [...userAvatars];
          const myRandomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];
          availableAvatars.splice(availableAvatars.indexOf(myRandomAvatar), 1);
          const partnerRandomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];

          setMyAvatar(myRandomAvatar);
          setPartnerAvatar(partnerRandomAvatar);

          // Store the new avatars
          localStorage.setItem('myAvatar', myRandomAvatar);
          localStorage.setItem('partnerAvatar', partnerRandomAvatar);
        }

        // Restore chat history
        if (chatHistory && chatHistory.length > 0) {
          console.log(`📜 Restoring ${chatHistory.length} messages`);
          setMessages(chatHistory.map((msg: any) => {
            // Convert server message format to frontend format
            const isOwn = msg.senderId === sessionId;

            // Handle special message types (image, gif)
            if (msg.type === 'image' || msg.type === 'gif') {
              return {
                ...msg,
                type: isOwn ? 'sent' : 'received',
                messageType: msg.type, // Store original type as messageType
                timestamp: new Date(msg.timestamp)
              };
            }

            // Handle regular text messages
            return {
              ...msg,
              type: isOwn ? 'sent' : 'received',
              timestamp: new Date(msg.timestamp)
            };
          }));
        } else {
          setMessages([null]);
        }

        // Find partner info from room
        const partnerInfo = room.userInfo?.find((u: any) => u.sessionId !== sessionId);
        if (partnerInfo) {
          setPartnerInfo({
            commonInterests: room.commonInterests || [],
            isRandomMatch: !room.commonInterests || room.commonInterests.length === 0
          });
        }

        console.log('🏠 Rejoined chat room:', room.roomId);
      } else {
        console.log('⚠️ Session restored but no active room found');

        setMessages([null]); // Clear messages if no room
      }
    });

    newSocket.on('session_invalid', () => {
      console.log('❌ Session invalid, clearing localStorage');

      // Clear restoration timeout
      if (newSocket.restorationTimeout) {
        clearTimeout(newSocket.restorationTimeout);
        delete newSocket.restorationTimeout;
      }

      localStorage.removeItem('sessionId');
      localStorage.removeItem('myAvatar');
      localStorage.removeItem('partnerAvatar');
      setIsChatConnected(false);
      setRoomId(null);
      setPartnerInfo(null);
      setMessages([null]);
      setIsSearching(false);
      setIsRandomSearchPhase(false);
      setMyAvatar('');
      setPartnerAvatar('');
      route.push("/");
    });

    newSocket.on('session_created', ({ sessionId }: any) => {
      console.log('💾 Saving new sessionId:', sessionId);
      localStorage.setItem('sessionId', sessionId);
    });

    // Chat event listeners
    newSocket.on('waiting', () => {
      console.log('Added to waiting queue');
      setIsSearching(true);
    });

    newSocket.on('matched', (data: any) => {
      console.log('Matched with user:', data);
      setIsSearching(false);
      setIsChatConnected(true);
      setRoomId(data.roomId);
      setPartnerInfo(data.partnerInfo);
      route.push("/chat")

      // Initialize partner as online when first connected
      setPartnerOnlineStatus(true);

      // Assign random avatars and store them
      const availableAvatars = [...userAvatars];
      const myRandomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];
      availableAvatars.splice(availableAvatars.indexOf(myRandomAvatar), 1);
      const partnerRandomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];

      setMyAvatar(myRandomAvatar);
      setPartnerAvatar(partnerRandomAvatar);

      // Store avatars in localStorage for session restoration
      localStorage.setItem('myAvatar', myRandomAvatar);
      localStorage.setItem('partnerAvatar', partnerRandomAvatar);

      // Add system message
      const systemMessage: any = {
        id: Date.now(),
        type: 'system',
        content: data.partnerInfo.isRandomMatch
          ? "Connected to someone new! Say hello! 👋"
          : `✨ You both like: ${data.partnerInfo.commonInterests.join(' • ')}`,
        timestamp: new Date()
      };
      setMessages([systemMessage]);
    });

    newSocket.on('new_message', (data: any) => {
      const newMessage: any = {
        id: data.id,
        type: 'received',
        content: data.content,
        messageType: data.type || 'text',
        timestamp: new Date(data.timestamp)
      };
      setMessages(prev => [...prev, newMessage]);
      setPartnerTyping(false); // Stop typing indicator when message received
    });

    newSocket.on('user_typing', () => {
      console.log('Partner started typing');
      setPartnerTyping(true);

      // Clear existing timeout
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }

      // Set timeout to hide typing indicator after 4 seconds
      // This is longer to account for network delays and natural pauses
      const timeout: any = setTimeout(() => {
        console.log('Partner typing timeout');
        setPartnerTyping(false);
      }, 4000);
      setTypingTimeout(timeout);
    });

    newSocket.on('user_stopped_typing', () => {
      console.log('Partner stopped typing');
      // Clear the timeout since we got explicit stop signal
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }

      // Add a small delay to make the transition smoother
      setTimeout(() => {
        setPartnerTyping(false);
      }, 500);
    });

    newSocket.on('partner_disconnected', () => {
      console.log('Partner disconnected, cleaning up chat state');
      const disconnectMessage = {
        id: Date.now(),
        type: 'system',
        content: 'Your chat partner has disconnected this chat',
        timestamp: new Date()
      };
      setMessages((prev: any) => [...prev, disconnectMessage]);
      setIsChatConnected(false);
      // Don't clear partnerInfo immediately - keep it to show "Partner has left" state
      setRoomId(null);
      // Show setup modal immediately when partner disconnects for fast UX
      setShowSetupModal(true);
      // Reset partner online status
      setPartnerOnlineStatus(false);
    });

    newSocket.on('partner_online_status', (data: any) => {
      console.log('Partner online status changed:', data.isOnline);
      setPartnerOnlineStatus(data.isOnline);
    });

    // Handle backend error events (e.g., image too large)
    newSocket.on('error', (err: any) => {
      if (err && err.message) {
        setError(err.message);
        console.error('Socket error:', err.message);
      }
    });

    newSocket.on('message_reaction', (data: any) => {
      console.log('🎭 Frontend: Received reaction from partner:', data);
      console.log('🎭 Frontend: Current messageReactions state:', messageReactions);
      setMessageReactions((prev: any) => {
        const newReactions = {
          ...prev,
          [data.messageId]: [...(prev[data.messageId] || []), data.emoji]
        };
        console.log('🎭 Frontend: Updated messageReactions state:', newReactions);
        return newReactions;
      });
    });

    // Removed no_match_found handler - frontend controls timeout completely

    return () => {
      console.log('Cleaning up socket connection');
      if (newSocket.roomId) {
        newSocket.emit('leave_room');
      }
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      if (myTypingTimeout) {
        clearTimeout(myTypingTimeout);
      }
      newSocket.close();
    }

    //return ;
  }, []);


  const addReaction = (messageId: any, emoji: any) => {
    setMessageReactions((prev: any) => ({
      ...prev,
      [messageId]: [...(prev[messageId] || []), emoji]
    }));
    setShowReactionPicker(null);

    // Emit reaction to partner via socket
    if (socket && isChatConnected) {
      socket.emit('add_reaction', {
        messageId: messageId,
        emoji: emoji
      });
    }
  };

  const toggleReactionPicker = (messageId: any) => {
    setShowReactionPicker(showReactionPicker === messageId ? null : messageId);
  };


  const handleDisconnect = () => {
    console.log('Initiating disconnect, roomId:', roomId);
    if (socket && roomId) {
      console.log('Emitting leave_room for roomId:', roomId);
      socket.emit('leave_room');
    }
    // Clear all chat-related state immediately
    setIsChatConnected(false);
    setMessages([]);
    setPartnerInfo(null);
    setRoomId(null);
  };


  const handleTyping = (e: any) => {
    setCurrentMessage(e.target.value);

    if (socket && isChatConnected) {
      const now = Date.now();

      // If input becomes empty, stop typing immediately
      if (e.target.value.length === 0) {
        if (isTyping) {
          setIsTyping(false);
          socket.emit('user_stopped_typing');
          console.log('Stopped typing - empty input');
        }
        if (myTypingTimeout) {
          clearTimeout(myTypingTimeout);
          setMyTypingTimeout(null);
        }
        return;
      }

      // If user starts typing and we're not in typing state, start typing
      // But only if enough time has passed since last typing event (throttle)
      if (!isTyping) {
        setIsTyping(true);
        socket.emit('user_typing');
        setLastTypingTime(now);
        console.log('Started typing');
      } else {
        // If we're already typing, only emit if significant time has passed
        if (now - lastTypingTime > 1000) { // 1 second throttle
          socket.emit('user_typing');
          setLastTypingTime(now);
          console.log('Refreshed typing');
        }
      }

      // Clear existing timeout and set new one
      if (myTypingTimeout) {
        clearTimeout(myTypingTimeout);
      }

      // Set timeout to stop typing after 2 seconds of inactivity
      const timeout: any = setTimeout(() => {
        setIsTyping(false);
        socket.emit('user_stopped_typing');
        console.log('Stopped typing - timeout');
      }, 2000);
      setMyTypingTimeout(timeout);
    }
  };


  const sendMessage = () => {
    if (currentMessage.trim() && socket && isChatConnected) {
      const messageId = Date.now();
      const messageData = {
        id: messageId,
        content: currentMessage.trim(),
        timestamp: new Date()
      };

      socket.emit('send_message', messageData);

      // Stop typing indicator immediately when sending
      if (isTyping) {
        setIsTyping(false);
        socket.emit('user_stopped_typing');
        console.log('Stopped typing - message sent');
      }
      if (myTypingTimeout) {
        clearTimeout(myTypingTimeout);
        setMyTypingTimeout(null);
      }

      // Add to local messages
      const newMessage: any = {
        id: messageId,
        type: 'sent',
        content: currentMessage.trim(),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newMessage]);

      // Initialize message status as 'sent'
      setMessageStatuses(prev => ({
        ...prev,
        [messageId]: {
          status: 'sent',
          timestamp: new Date()
        }
      }));

      setCurrentMessage('');
      setShowEmojiPicker(false); // Close emoji picker after sending
      setShowGifPicker(false); // Close GIF picker after sending
      setShowImagePicker(false); // Close image picker after sending
    }
  };

  const searchAgain = () => {
    handleDisconnect();

    // Small delay to ensure disconnect is processed
    setTimeout(() => {
      if (!socket || !isConnected) {
        setError('Not connected to server');
        return;
      }

      const userInfo = {
        gender: selectedGender,
        genderFilter: genderFilter,
        interests: selectedInterests,
        timeoutDuration: timeoutDuration
      };

      console.log('Starting search again with:', userInfo);
      socket.emit('start_chat', userInfo);

      // Apply same logic as startSearch
      if (selectedInterests.length === 0) {
        console.log('   🎲 Search Again: No interests - starting random search with full timeout duration');
        setSearchTimeLeft(timeoutDuration); // Use full timeout duration, not 5 seconds
        setIsRandomSearchPhase(true);
        // Tell backend this is a random search from the start
        socket.emit('switch_to_random_search');
      } else {
        console.log(`   💖 Search Again: Interest-based search for ${timeoutDuration} seconds, then random for ${timeoutDuration} seconds`);
        setSearchTimeLeft(timeoutDuration);
        setIsRandomSearchPhase(false);
      }

      setIsSearching(true);
      setError('');
    }, 100);
  };

  const addEmoji = (emoji: any) => {
    setCurrentMessage(prev => prev + emoji);
  };

  const addGif = (gifUrl: any) => {
    if (socket && isChatConnected) {
      const messageId = Date.now();
      const messageData = {
        id: messageId,
        content: gifUrl,
        type: 'gif',
        timestamp: new Date()
      };

      socket.emit('send_message', messageData);

      // Add to local messages
      const newMessage: any = {
        id: messageId,
        type: 'sent',
        content: gifUrl,
        messageType: 'gif',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newMessage]);

      // Initialize message status as 'sent'
      setMessageStatuses(prev => ({
        ...prev,
        [messageId]: {
          status: 'sent',
          timestamp: new Date()
        }
      }));

      setShowGifPicker(false);
    }
  };

  const handleImageUpload = (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (limit to 5MB for performance)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const base64Image = e.target.result;
      addImage(base64Image, file.name);
    };
    reader.readAsDataURL(file);
  };


  const addImage = (base64Image: any, fileName = 'image') => {
    if (socket && isChatConnected) {
      const messageId = Date.now();
      const messageData = {
        id: messageId,
        content: base64Image,
        type: 'image',
        fileName: fileName,
        timestamp: new Date()
      };

      socket.emit('send_message', messageData);

      // Add to local messages
      const newMessage: any = {
        id: messageId,
        type: 'sent',
        content: base64Image,
        messageType: 'image',
        fileName: fileName,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newMessage]);

      // Initialize message status as 'sent'
      setMessageStatuses(prev => ({
        ...prev,
        [messageId]: {
          status: 'sent',
          timestamp: new Date()
        }
      }));

      setShowImagePicker(false);

      // Clear the file input
      const fileInput: any = document.getElementById('image-upload');
      if (fileInput) {
        fileInput.value = '';
      }
    }
  };


  // // const handleInterestSelect = (interest) => {
  // //   if (!selectedInterests.includes(interest)) {
  // //     setSelectedInterests([...selectedInterests, interest]);
  // //   }
  // // };

  const handleInterestRemove = (interest: any) => {
    setSelectedInterests(selectedInterests.filter(i => i !== interest));
  };

  const handleCustomInterestAdd = () => {
    if (customInterest.trim() && !selectedInterests.includes(customInterest.trim())) {
      setSelectedInterests([...selectedInterests, customInterest.trim()]);
      setCustomInterest('');
    }
  };


  const startSearch = () => {
    if (!socket || !isConnected) {
      setError('Not connected to server');
      return;
    }

    const userInfo = {
      gender: selectedGender,
      genderFilter: genderFilter,
      interests: selectedInterests,
      timeoutDuration: timeoutDuration
    };

    console.log('Starting search with:', userInfo);
    socket.emit('start_chat', userInfo);

    // If no interests selected, go directly to random search with full timeout duration
    if (selectedInterests.length === 0) {
      console.log('   🎲 No interests selected - starting random search with full timeout duration');
      setSearchTimeLeft(timeoutDuration); // Use full timeout duration, not 5 seconds
      setIsRandomSearchPhase(true);
      // Tell backend this is a random search from the start
      socket.emit('switch_to_random_search');
    } else {
      console.log(`   💖 Interest-based search for ${timeoutDuration} seconds, then random for ${timeoutDuration} seconds`);
      setSearchTimeLeft(timeoutDuration);
      setIsRandomSearchPhase(false);
    } setIsSearching(true);
    setError('');
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col relative overflow-hidden">
      {/* Enhanced Floating Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Glowing Orbs */}
        <div className="absolute top-20 left-10 w-40 h-40 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-10 w-60 h-60 bg-secondary-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/3 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl animate-pulse-slow" style={{ animationDelay: '4s' }}></div>

        {/* Floating Lines */}
        <div className="absolute top-20 left-10 w-32 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent animate-pulse" style={{ animationDelay: '0s', animationDuration: '4s' }}></div>
        <div className="absolute top-40 right-16 w-24 h-px bg-gradient-to-r from-transparent via-secondary-500/30 to-transparent animate-pulse" style={{ animationDelay: '1s', animationDuration: '5s' }}></div>
        <div className="absolute bottom-32 left-20 w-28 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent animate-pulse" style={{ animationDelay: '2s', animationDuration: '6s' }}></div>

        {/* Floating Dots */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-primary-400/40 rounded-full animate-ping" style={{ animationDelay: '0.5s', animationDuration: '3s' }}></div>
        <div className="absolute bottom-40 right-20 w-2.5 h-2.5 bg-secondary-400/40 rounded-full animate-ping" style={{ animationDelay: '1.5s', animationDuration: '4s' }}></div>
        <div className="absolute top-72 left-16 w-2 h-2 bg-primary-400/40 rounded-full animate-ping" style={{ animationDelay: '2.5s', animationDuration: '3.5s' }}></div>

        {/* Subtle Geometric Shapes */}
        <div className="absolute top-24 right-40 w-10 h-10 border border-primary-500/30 rotate-45 animate-pulse" style={{ animationDelay: '1s', animationDuration: '8s' }}></div>
        <div className="absolute bottom-28 left-32 w-8 h-8 border border-secondary-500/30 rounded-full animate-pulse" style={{ animationDelay: '3s', animationDuration: '7s' }}></div>
      </div>

      {/* <ConnectionStatus />
      <ErrorMessage /> */}

      {/* Fixed Header */}
      <div className="bg-gray-800 p-3 md:p-4 border-b border-gray-700 flex-shrink-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex-1 mr-2">
            <div className="flex items-center gap-2">
              {isSearching ? (
                <>
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-yellow-400 animate-pulse"></div>
                  <span className="text-white font-medium text-sm md:text-base">
                    Finding your chat buddy...
                  </span>
                </>
              ) : isChatConnected ? (
                <>
                  <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${partnerOnlineStatus ? 'bg-green-400' : 'bg-red-400'}`}></div>
                  <span className={`text-white font-medium text-sm md:text-base ${partnerOnlineStatus ? 'text-green-300' : 'text-red-300'}`}>
                    {partnerOnlineStatus ? 'Online' : 'Offline'}
                  </span>
                </>
              ) : partnerInfo ? (
                <>
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-red-400"></div>
                  <span className="text-white font-medium text-sm md:text-base">
                    Partner Disconnected
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-gray-400"></div>
                  <span className="text-white font-medium text-sm md:text-base">
                    Ready to chat
                  </span>
                </>
              )}
            </div>

            {isSearching && (
              <div className="text-xs md:text-sm text-gray-400 mt-1">
                <span className="text-purple-400 font-medium">{searchTimeLeft}s</span> remaining
                {selectedInterests.length > 0 && !isRandomSearchPhase && (
                  <span className="hidden sm:inline"> • Looking for: {selectedInterests.slice(0, 2).join(', ')}{selectedInterests.length > 2 ? '...' : ''}</span>
                )}
                {isRandomSearchPhase && <span className="hidden sm:inline"> • Expanding search...</span>}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-3 md:space-y-4 scrollbar-hide" style={{ height: 'calc(100vh - 140px)' }}>
        {/* Debug info - remove this later
          {console.log('Render states:', { isSearching, isChatConnected, messagesLength: messages.length })} */}

        {isSearching && messages.length === 0 && (
          <div className="flex justify-center items-center h-full">
            <div className="text-center text-gray-400 px-4">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mb-3 md:mb-4 flex items-center justify-center animate-pulse">
                <Search className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-medium text-white mb-2 md:mb-3">
                {isRandomSearchPhase ? 'Random Search' : 'Interest Search'}
              </h3>
              <p className="text-sm text-gray-300 mb-3 md:mb-4 leading-relaxed">
                {isRandomSearchPhase
                  ? 'Now searching for anyone online to chat with!'
                  : selectedInterests.length > 0
                    ? `Finding someone who shares your interests: ${selectedInterests.slice(0, 2).join(', ')}${selectedInterests.length > 2 ? '...' : ''}`
                    : '🔍 Getting ready to find you someone awesome!'
                }
              </p>

              {/* Simple countdown */}
              <div className="text-purple-400 font-medium mb-3 md:mb-4 text-lg md:text-xl">
                {searchTimeLeft} seconds remaining
              </div>

              {/* Progress bar */}
              <div className="w-32 md:w-48 bg-gray-700 rounded-full h-1.5 mt-2 mx-auto">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full transition-all duration-1000"
                  style={{
                    width: isRandomSearchPhase
                      ? `${((timeoutDuration - searchTimeLeft) / timeoutDuration) * 100}%`
                      : `${((timeoutDuration - searchTimeLeft) / timeoutDuration) * 100}%`
                  }}
                ></div>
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

        {messages?.map((message: any) => (
          <div
            key={message?.id}
            className={`flex ${message?.type === 'sent' ? 'justify-end' :
                message?.type === 'system' ? 'justify-center' : 'justify-start'
              } ${message?.type === 'sent' ? 'slide-in-right' : 'slide-in-left'}`}
          >
            {message?.type !== 'system' && (
              <div className="flex items-end gap-2 md:gap-3 max-w-[85%] md:max-w-[75%] relative">
                {message?.type === 'received' && (
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-lg md:text-xl mb-1 border-2 border-white/20 shadow-lg flex-shrink-0">
                    {partnerAvatar}
                  </div>
                )}
                <div className="relative">
                  <div
                    className={`${message?.messageType === 'gif' || message?.messageType === 'image'
                        ? ''
                        : `message-bubble ${message?.type === 'sent'
                          ? 'message-sent'
                          : 'message-received'
                        }`
                      } text-sm md:text-base group cursor-pointer`}
                    onClick={() => toggleReactionPicker(message?.id)}
                  >
                    {message?.messageType === 'gif' ? (
                      <div className="relative inline-block">
                        <img
                          src={message?.content}
                          alt="GIF"
                          className="max-w-[200px] max-h-[200px] rounded-lg"
                          loading="lazy"
                          onError={(e) => {
                            // If GIF fails to load, show the URL as fallback
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            (target.nextSibling as HTMLElement)?.style.setProperty('display', 'block');
                          }}
                        />
                        {message?.type === 'sent' && (
                          <div className="absolute bottom-1 right-1 bg-black/50 rounded-md px-1">
                            <MessageStatusIndicator
                              messageId={message?.id}
                              messageStatuses={messageStatuses}
                            />
                          </div>
                        )}
                      </div>
                    ) : message?.messageType === 'image' ? (
                      <div className="relative inline-block">
                        <img
                          src={message?.content}
                          alt="Shared image"
                          className="max-w-[250px] max-h-[250px] rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                          loading="lazy"
                          onClick={() => {
                            // Open image in new tab for full view
                            const newWindow = window.open();
                            newWindow?.document.write(`<img src="${message.content}" style="max-width:100%;max-height:100vh;margin:auto;display:block;" alt="Shared image">`);
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            (target.nextSibling as HTMLElement)?.style.setProperty('display', 'block');
                          }}
                        />
                        {message?.type === 'sent' && (
                          <div className="absolute bottom-1 right-1 bg-black/50 rounded-md px-1">
                            <MessageStatusIndicator
                              messageId={message?.id}
                              messageStatuses={messageStatuses}
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-end justify-between gap-2">
                        <span className="flex-1">
                          {message?.content}
                        </span>
                        {message?.type === 'sent' && (
                          <MessageStatusIndicator
                            messageId={message?.id}
                            messageStatuses={messageStatuses}
                          />
                        )}
                      </div>
                    )}
                    {message?.messageType === 'gif' && (
                      <div className="text-sm text-gray-300 hidden">
                        GIF: {message?.content}
                      </div>
                    )}
                    {message?.messageType === 'image' && (
                      <div className="text-sm text-gray-300 hidden">
                        📷 Image failed to load
                      </div>
                    )}
                  </div>

                  {/* Message Reactions Display */}
                  {messageReactions[message?.id] && messageReactions[message?.id].length > 0 && (
                    <div className="absolute -bottom-2 left-0 flex gap-1 bg-gray-800 rounded-full px-2 py-1 shadow-lg border border-gray-600">
                      {[...new Set(messageReactions[message?.id])].map((emoji, index) => {
                        const count = messageReactions[message?.id].filter(r => r === emoji).length;
                        return (
                          <span key={index} className="text-xs flex items-center gap-1">
                            {emoji}
                            {count > 1 && <span className="text-gray-400">{count}</span>}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Reaction Picker */}
                  {showReactionPicker === message?.id && (
                    <div
                      data-reaction-picker
                      className={`absolute ${message?.type === 'sent' ? 'right-0' : 'left-0'
                        } -top-12 bg-gray-800 rounded-full px-3 py-2 shadow-xl border border-gray-600 flex gap-2 z-10`}>
                      {reactionEmojis.map((emoji, index) => (
                        <button
                          key={index}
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

                {message?.type === 'sent' && (
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg md:text-xl mb-1 border-2 border-white/20 shadow-lg flex-shrink-0">
                    {myAvatar}
                  </div>
                )}
              </div>
            )}
            {message?.type === 'system' && (
              <div className="message-bubble message-system text-sm md:text-base max-w-[90%] md:max-w-[75%]">
                {message?.content}
              </div>
            )}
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

      {/* Fixed Message Input Area at Bottom */}
      <div className="bg-gray-800/90 backdrop-blur-sm p-3 md:p-4 border-t border-gray-700/50 relative shadow-lg flex-shrink-0">
        {isChatConnected ? (
          <div className="flex gap-2 md:gap-3 items-center">
            <button
              onClick={() => {
                // Add disconnect message for User A
                const disconnectMessage: any = {
                  id: Date.now(),
                  type: 'system',
                  content: 'You disconnected the chat',
                  timestamp: new Date()
                };
                setMessages(prev => [...prev, disconnectMessage]);

                // Disconnect from current chat before showing setup modal
                handleDisconnect();
                setShowSetupModal(true);
              }}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-3 md:px-4 py-2 rounded-lg flex items-center gap-1 md:gap-2 transition-all duration-200 text-sm md:text-base flex-shrink-0 shadow-md shadow-orange-500/20 transform hover:scale-105"
            >
              <RotateCcw className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Next</span>
            </button>
            <div className="flex-1 relative">
              <input
                type="text"
                value={currentMessage}
                onChange={handleTyping}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Send a message"
                className="input-field w-full text-sm md:text-base min-w-0"
              />
            </div>
            <div className="flex gap-1 md:gap-2">
              <button
                onClick={() => {
                  if (!isChatConnected) {
                    setError('Please connect to a chat first');
                    return;
                  }
                  setShowEmojiPicker(!showEmojiPicker);
                  setShowGifPicker(false); // Close GIF picker when opening emoji picker
                }}
                className="btn-icon btn-secondary group"
                title="Add Emoji"
              >
                <span className="text-base md:text-lg group-hover:scale-110 transition-transform">😀</span>
              </button>
              <button
                onClick={() => {
                  if (!isChatConnected) {
                    setError('Please connect to a chat first');
                    return;
                  }
                  setShowGifPicker(!showGifPicker);
                  setShowEmojiPicker(false); // Close emoji picker when opening GIF picker
                  setShowImagePicker(false); // Close image picker when opening GIF picker
                  if (!showGifPicker) {
                    // Reset search when opening
                    setGifSearchQuery('');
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
              <button
                onClick={() => {
                  if (!isChatConnected) {
                    setError('Please connect to a chat first');
                    return;
                  }
                  setShowImagePicker(!showImagePicker);
                  setShowEmojiPicker(false); // Close emoji picker when opening image picker
                  setShowGifPicker(false); // Close GIF picker when opening image picker
                }}
                className="btn-icon btn-secondary group"
                title="Upload Image"
              >
                <Image className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
              </button>
              <button
                onClick={sendMessage}
                disabled={!currentMessage.trim()}
                className={`btn-icon ${currentMessage.trim() ? 'btn-primary' : 'bg-gray-600 cursor-not-allowed'} p-2 md:p-3`}
                title="Send Message"
              >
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
            <button
              onClick={searchAgain}
              className="gradient-button text-white px-4 md:px-6 py-2 rounded-lg flex items-center gap-2 mx-auto text-sm md:text-base"
            >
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

        {/* Emoji Picker */}
        {showEmojiPicker && isChatConnected && (
          <div className="absolute bottom-16 md:bottom-20 right-2 md:right-4 bg-gray-700/95 backdrop-blur-sm rounded-xl p-3 md:p-4 shadow-xl border border-gray-600/50 z-10 w-[calc(100vw-1rem)] md:w-auto md:max-w-xs animate-fade-in">
            <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-600/50">
              <h3 className="text-sm font-medium text-white/90">Emoji</h3>
              <button
                onClick={() => setShowEmojiPicker(false)}
                className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-600/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-48 md:max-h-56 overflow-y-auto scrollbar-hide">
              <div className="grid grid-cols-6 md:grid-cols-8 gap-1.5 md:gap-2">
                {chatEmojis.map((emoji, index) => (
                  <button
                    key={index}
                    onClick={() => addEmoji(emoji)}
                    className="text-base md:text-xl hover:bg-gray-600/70 hover:scale-110 rounded-lg p-1.5 transition-all duration-200 flex items-center justify-center h-9 w-9 md:h-10 md:w-10 shadow-sm"
                    title={emoji}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div className="text-xs text-gray-400 text-center mt-2 md:mt-3 border-t border-gray-600/50 pt-2 md:pt-3 flex items-center justify-center gap-1">
              <Lightbulb className="w-3 h-3 text-yellow-400" />
              <span>Click any emoji to add it to your message</span>
            </div>
          </div>
        )}

        {/* GIF Picker */}
        {showGifPicker && isChatConnected && (
          <div className="absolute bottom-16 md:bottom-20 right-2 md:right-4 bg-gray-700/95 backdrop-blur-sm rounded-xl p-3 md:p-4 shadow-xl border border-gray-600/50 z-10 w-[calc(100vw-1rem)] md:w-auto md:max-w-sm animate-fade-in">
            {/* Header with close button */}
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-600/50">
              <h3 className="text-sm font-medium text-white/90">GIF Gallery</h3>
              <button
                onClick={() => setShowGifPicker(false)}
                className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-600/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Provider Selection */}
            <div className="mb-3">
              <div className="flex gap-1.5 mb-2">
                <button
                  onClick={() => setSelectedGifProvider('both')}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all duration-200 ${selectedGifProvider === 'both'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                      : 'bg-gray-600/80 text-gray-300 hover:bg-gray-500/80 border border-gray-500/30'
                    }`}
                >
                  Both
                </button>
                <button
                  onClick={() => setSelectedGifProvider('giphy')}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all duration-200 ${selectedGifProvider === 'giphy'
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-md'
                      : 'bg-gray-600/80 text-gray-300 hover:bg-gray-500/80 border border-gray-500/30'
                    }`}
                >
                  Giphy
                </button>
                <button
                  onClick={() => setSelectedGifProvider('tenor')}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all duration-200 ${selectedGifProvider === 'tenor'
                      ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md'
                      : 'bg-gray-600/80 text-gray-300 hover:bg-gray-500/80 border border-gray-500/30'
                    }`}
                >
                  Tenor
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mb-3 md:mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search GIFs..."
                  value={gifSearchQuery}
                  onChange={(e) => setGifSearchQuery(e.target.value)}
                  className="input-field w-full text-sm"
                />
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <Search className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Mode indicator */}
            <div className="text-xs text-gray-400 mb-2 text-center flex items-center justify-center gap-1.5">
              {isLoadingGifs ? (
                <>
                  <Loader className="w-3 h-3 animate-spin" />
                  <span>Loading GIFs...</span>
                </>
              ) : gifSearchMode === 'search' ? (
                <>
                  <Search className="w-3 h-3" />
                  <span>Results for "{gifSearchQuery}"</span>
                </>
              ) : selectedGifProvider === 'both' ? (
                <>
                  <Sparkles className="w-3 h-3 text-purple-400" />
                  <span>Trending from Giphy & Tenor</span>
                </>
              ) : selectedGifProvider === 'giphy' ? (
                <>
                  <Sparkles className="w-3 h-3 text-purple-400" />
                  <span>Trending from Giphy</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 text-pink-400" />
                  <span>Featured from Tenor</span>
                </>
              )}
            </div>

            {/* GIF Grid */}
            <div className="max-h-48 md:max-h-56 overflow-y-auto scrollbar-hide">
              {isLoadingGifs ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-t-2 border-purple-400"></div>
                </div>
              ) : gifs.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3">
                  {gifs.map((gif: any) => (
                    <button
                      key={gif.id}
                      onClick={() => addGif(gif.url)}
                      className="relative overflow-hidden rounded-lg hover:opacity-90 hover:scale-105 transition-all duration-200 bg-gray-600/80 aspect-square group shadow-md"
                      title={gif.title}
                    >
                      <img
                        src={gif.url}
                        alt={gif.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e: any) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div className="absolute inset-0 bg-gray-600 items-center justify-center text-white text-xs hidden">
                        Failed to load
                      </div>
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
                        <span className="text-white text-xs font-medium text-center px-1 mb-1">{gif.title}</span>
                        <span className="text-purple-300 text-xs bg-black/50 px-1 rounded">{gif.provider}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-400 text-sm py-4">
                  {gifSearchMode === 'search' ? 'No GIFs found. Try a different search.' : 'No GIFs available.'}
                </div>
              )}
            </div>

            <div className="text-xs text-gray-400 text-center mt-1 md:mt-2 border-t border-gray-600 pt-1 md:pt-2">
              {selectedGifProvider === 'both' ? 'Powered by Giphy & Tenor' :
                selectedGifProvider === 'giphy' ? 'Powered by Giphy' : 'Powered by Tenor'}
            </div>
          </div>
        )}

        {/* Image Picker */}
        {showImagePicker && (
          <div className="absolute bottom-16 md:bottom-20 right-2 md:right-4 bg-gray-700/95 backdrop-blur-sm rounded-xl p-3 md:p-4 shadow-xl border border-gray-600/50 z-10 w-[calc(100vw-1rem)] md:w-auto md:max-w-xs animate-fade-in">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-600/50">
              <h3 className="text-sm font-medium text-white/90">Upload Image</h3>
              <button
                onClick={() => setShowImagePicker(false)}
                className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-600/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <label className="flex flex-col items-center justify-center p-6 md:p-8 border-2 border-dashed border-gray-600/70 rounded-xl hover:border-purple-400 cursor-pointer transition-all duration-300 bg-gray-800/50 hover:bg-gray-800/70 group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="text-purple-400 mb-3 group-hover:scale-110 transition-transform duration-300">
                  <Image className="w-10 h-10" />
                </div>
                <div className="text-sm text-white/90 text-center font-medium">
                  Drop image here or click to browse
                </div>
                <div className="text-xs text-gray-400 mt-2 text-center max-w-[200px]">
                  PNG, JPG, GIF up to 5MB
                </div>
              </label>

              <div className="text-xs text-gray-400 text-center mt-1 flex items-center justify-center gap-1.5">
                <Lightbulb className="w-3 h-3 text-yellow-400" />
                <span>Images are automatically deleted when the chat ends</span>
              </div>
            </div>
          </div>
        )}



      </div>

      {/* Setup Modal - Multi-step process */}
      {showSetupModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-lg flex items-center justify-center p-3 z-50 overflow-hidden">
          <div className="modal-card w-full max-w-xs md:max-w-sm text-white max-h-[95vh] animate-fade-in relative flex flex-col overflow-hidden mx-2">
            {/* Background decorative elements */}
            <div className="absolute -z-10 inset-0 overflow-hidden rounded-2xl">
              <div className="absolute top-0 left-1/4 w-24 h-24 bg-purple-500/20 rounded-full filter blur-3xl"></div>
              <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-pink-500/20 rounded-full filter blur-3xl"></div>
            </div>

            {/* Step 1: Gender Selection (only show if gender not selected) */}
            {setupStep === 1 && !selectedGender && (
              <>
                <h2 className="text-xl md:text-2xl font-bold mb-6 md:mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-secondary-500 relative">
                  What's your gender?
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"></div>
                </h2>

                <div className="mb-8 md:mb-10">
                  <div className="grid grid-cols-2 gap-5 md:gap-6">
                    <button
                      onClick={() => {
                        setSelectedGender('male');
                        setSetupStep(2);
                      }}
                      className="p-6 md:p-8 rounded-xl border border-gray-700/50 hover:border-primary-400 hover:bg-primary-400/10 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-primary-500/30 group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="text-center relative z-10">
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-primary-500 to-blue-500 rounded-full mx-auto mb-4 md:mb-5 flex items-center justify-center shadow-lg group-hover:shadow-primary-500/50 transition-all duration-300 transform group-hover:scale-110">
                          <span className="text-white text-3xl md:text-4xl">👨</span>
                        </div>
                        <div className="font-medium text-base md:text-lg text-white">Male</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedGender('female');
                        setSetupStep(2);
                      }}
                      className="p-6 md:p-8 rounded-xl border border-gray-700/50 hover:border-secondary-400 hover:bg-secondary-400/10 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-secondary-500/30 group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-secondary-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="text-center relative z-10">
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-secondary-500 to-pink-500 rounded-full mx-auto mb-4 md:mb-5 flex items-center justify-center shadow-lg group-hover:shadow-secondary-500/50 transition-all duration-300 transform group-hover:scale-110">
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
                        setError('Please select your gender');
                        return;
                      }
                      setSetupStep(2);
                    }}
                    className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white py-3 px-4 rounded-xl transition-all duration-300 text-sm md:text-base font-medium shadow-md backdrop-blur-sm hover:shadow-lg"
                  >
                    Continue
                  </button>
                </div>
              </>
            )}

            {/* Step 2: Preferences (show when gender is selected or user wants to update preferences) */}
            {(setupStep === 2 || selectedGender) && setupStep !== 1 && (
              <>
                {/* Fixed Header */}
                <div className="flex items-center justify-between mb-4 p-4 pb-0">
                  <h2 className="text-lg md:text-xl font-bold text-center flex-1 bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-secondary-500 relative">
                    Let's Match You Up!
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-12 h-0.5 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"></div>
                  </h2>
                  {selectedGender && (
                    <button
                      onClick={() => {
                        setSelectedGender('');
                        setSetupStep(1);
                      }}
                      className="text-gray-400 hover:text-primary-400 text-xs flex items-center ml-2 transition-colors duration-300 group"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1 text-gray-500 group-hover:text-primary-400 transition-colors duration-300" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                      </svg>
                      Change Gender
                    </button>
                  )}
                </div>

                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden px-4" style={{ maxHeight: 'calc(95vh - 140px)' }}>

                  {/* Gender Filter */}
                  <div className="mb-6 md:mb-7">
                    <p className="font-medium mb-3 md:mb-4 text-sm text-white/90 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-primary-400" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                      </svg>
                      Match me with:
                    </p>
                    <div className="grid grid-cols-3 gap-3 md:gap-4">
                      <button
                        onClick={() => setGenderFilter('male')}
                        className={`p-3 md:p-4 rounded-xl text-sm transition-all duration-300 shadow-md relative overflow-hidden group ${genderFilter === 'male'
                            ? 'bg-gradient-to-r from-primary-500 to-blue-500 text-white font-medium'
                            : 'bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 hover:border-primary-400/50'
                          }`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zm3 8a2 2 0 11-4 0 2 2 0 014 0z" clipRule="evenodd" />
                          </svg>
                          Male
                        </div>
                      </button>
                      <button
                        onClick={() => setGenderFilter('both')}
                        className={`p-3 md:p-4 rounded-xl text-sm transition-all duration-300 shadow-md relative overflow-hidden group ${genderFilter === 'both'
                            ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-medium'
                            : 'bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 hover:border-purple-400/50'
                          }`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                          </svg>
                          Anyone
                        </div>
                      </button>
                      <button
                        onClick={() => setGenderFilter('female')}
                        className={`p-3 md:p-4 rounded-xl text-sm transition-all duration-300 shadow-md relative overflow-hidden group ${genderFilter === 'female'
                            ? 'bg-gradient-to-r from-secondary-500 to-pink-500 text-white font-medium'
                            : 'bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 hover:border-secondary-400/50'
                          }`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-secondary-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                          </svg>
                          Female
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Interests */}
                  <div className="mb-6 md:mb-7">
                    <p className="font-medium mb-3 text-sm text-white/90 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-secondary-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                      </svg>
                      Your Interests:
                    </p>

                    {selectedInterests.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-white/80 mb-2 flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 text-primary-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Selected ({selectedInterests.length}):
                        </p>
                        <div className="max-h-20 overflow-y-auto">
                          <div className="flex flex-wrap gap-2">
                            {selectedInterests.map((interest, index) => (
                              <span
                                key={index}
                                className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-md"
                              >
                                {interest}
                                <button
                                  onClick={() => handleInterestRemove(interest)}
                                  className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        value={customInterest}
                        onChange={(e) => setCustomInterest(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleCustomInterestAdd()}
                        placeholder="Gaming, Photography, Travel, Music..."
                        className="flex-1 bg-gray-800/80 border border-gray-700/50 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-purple-400/50 transition-colors"
                      />
                      <button
                        onClick={handleCustomInterestAdd}
                        disabled={!customInterest.trim()}
                        className="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Timeout Duration */}
                  <div className="mb-6">
                    <p className="font-medium mb-3 text-sm flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-purple-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      Max Wait Duration
                    </p>
                    <div className="flex gap-2">
                      {[
                        { value: 5, label: '5 sec' },
                        { value: 15, label: '15 sec' },
                        { value: 30, label: '30 sec' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setTimeoutDuration(option.value)}
                          className={`flex-1 px-3 py-2 rounded-lg text-xs transition-all duration-300 ${timeoutDuration === option.value
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-800/80 text-gray-300 hover:bg-purple-500/20 border border-gray-700/50'
                            }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Fixed Footer with Action Button */}
                <div className="p-4 pt-2 border-t border-gray-700/30">
                  <button
                    onClick={() => {
                      if (!selectedGender) {
                        setError('Please select your gender');
                        return;
                      }
                      setShowSetupModal(false);
                      setSetupStep(2); // Always go to preferences step next time

                      // Clear all chat state when starting new search
                      setPartnerInfo(null);
                      setMessages([]); // Clear old messages including "Partner has left" message

                      // Use startSearch for initial setup, searchAgain for when already chatting
                      if (isChatConnected) {
                        searchAgain();
                      } else {
                        startSearch();
                      }
                    }}
                    disabled={!selectedGender}
                    className={`w-full py-3 px-4 rounded-xl transition-all duration-300 text-sm md:text-base font-medium shadow-md flex items-center justify-center gap-2 ${selectedGender
                        ? 'bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                        : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                      }`}
                  >
                    <Search className="w-4 h-4" />
                    {isChatConnected ? 'Find New Match' : 'Start Chat'}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

    </div>
  )
}

export default Chat;