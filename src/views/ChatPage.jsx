import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import * as chatService from '../blockchain/cometChatService';
import { simpleChat } from '../utils/simpleChat';

const truncate = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '—';
const formatTime = (ts) => {
  if (!ts) return '';
  const d = new Date(ts * 1000);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export default function ChatPage() {
  const { wallet, connectWallet, cometUser } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const peerParam = searchParams.get('peer') || '';

  const [activePeer, setActivePeer] = useState(peerParam);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [newPeer, setNewPeer] = useState('');
  const messagesEndRef = useRef(null);
  const listenerID = 'chat_page_listener';

  const isEnabled = chatService.isCometChatEnabled();
  const useSimpleChat = !isEnabled;

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Load conversations
  useEffect(() => {
    if (useSimpleChat && wallet) {
      // Use simple chat
      const convs = simpleChat.getConversations(wallet.address);
      setConversations(convs);
    } else if (isEnabled && cometUser) {
      // Use CometChat
      chatService.getConversations().then(setConversations);
    }
  }, [isEnabled, cometUser, useSimpleChat, wallet]);

  // Load messages when peer changes
  useEffect(() => {
    if (!activePeer) return;
    
    if (useSimpleChat && wallet) {
      // Use simple chat
      setLoadingMsgs(true);
      const msgs = simpleChat.getMessageHistory(wallet.address, activePeer);
      setMessages(msgs);
      setLoadingMsgs(false);
    } else if (isEnabled && cometUser) {
      // Use CometChat
      setLoadingMsgs(true);
      chatService.getMessageHistory(activePeer)
        .then((msgs) => {
          setMessages(msgs);
          setLoadingMsgs(false);
        })
        .catch(() => setLoadingMsgs(false));
    }
  }, [activePeer, isEnabled, cometUser, useSimpleChat, wallet]);

  // Real-time listener
  useEffect(() => {
    if (!isEnabled || !cometUser) return;
    chatService.addMessageListener(listenerID, (msg) => {
      const senderUID = msg.getSender().getUid();
      const peerUID = activePeer.startsWith('0x')
        ? activePeer.slice(2).toLowerCase()
        : activePeer.toLowerCase();
      if (senderUID === peerUID) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return () => chatService.removeMessageListener(listenerID);
  }, [activePeer, isEnabled, cometUser]);

  const selectPeer = (peer) => {
    setActivePeer(peer);
    setSearchParams({ peer });
    setMessages([]);
  };

  const handleSend = async () => {
    if (!inputText.trim() || !activePeer || sending) return;
    setSending(true);
    try {
      let msg;
      if (useSimpleChat && wallet) {
        // Use simple chat
        msg = simpleChat.sendMessage(wallet.address, activePeer, inputText.trim());
        setMessages((prev) => [...prev, msg]);
        setInputText('');
      } else if (isEnabled) {
        // Use CometChat
        msg = await chatService.sendMessage(activePeer, inputText.trim());
        if (msg) setMessages((prev) => [...prev, msg]);
        setInputText('');
      }
    } catch (err) {
      console.error('Send error:', err);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    if (!newPeer.trim()) return;
    selectPeer(newPeer.trim());
    setNewPeer('');
  };

  const myUID = wallet?.address?.slice(2).toLowerCase();

  // Not connected
  if (!wallet) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-5xl mb-4">💬</div>
          <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">Wallet Required</h2>
          <p className="font-body text-white/40 text-sm mb-6">Connect your wallet to use the chat.</p>
          <button onClick={connectWallet} className="btn-primary w-full">Connect Wallet</button>
        </div>
      </main>
    );
  }

  // CometChat not configured
  if (!isEnabled) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card p-12 text-center max-w-lg mx-auto">
          <div className="text-5xl mb-4">🔧</div>
          <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">
            Chat Not Available
          </h2>
          <p className="font-body text-white/40 text-sm mb-4">
            CometChat is not configured. Add your credentials to the .env file to enable chat.
          </p>
          <div className="card p-4 text-left">
            <pre className="font-mono text-xs text-neon-cyan/70 leading-relaxed">
{`REACT_APP_COMET_CHAT_APP_ID=your_app_id
REACT_APP_COMET_CHAT_AUTH_KEY=your_auth_key
REACT_APP_COMET_CHAT_REGION=us`}
            </pre>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-6">Chat</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-0 neon-border rounded-xl overflow-hidden"
           style={{ height: '600px' }}>

        {/* Left sidebar — conversations */}
        <div className="md:col-span-1 bg-dark-700 border-r border-white/5 flex flex-col">
          <div className="p-4 border-b border-white/5">
            <div className="label mb-2">New conversation</div>
            <div className="flex gap-2">
              <input
                className="input-field text-xs py-2 flex-1"
                placeholder="Paste wallet address..."
                value={newPeer}
                onChange={(e) => setNewPeer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNewChat()}
              />
              <button onClick={handleNewChat} className="btn-primary py-2 px-3 text-xs">
                Go
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 && (
              <div className="p-6 text-center">
                <p className="font-mono text-xs text-white/20 uppercase tracking-widest">No conversations</p>
              </div>
            )}
            {conversations.map((conv) => {
              const peer = conv.getConversationWith();
              const uid = peer?.getUid?.() || '';
              const lastMsg = conv.getLastMessage();
              const isActive = activePeer.slice(2).toLowerCase() === uid ||
                               activePeer.toLowerCase() === uid;
              return (
                <button
                  key={uid}
                  onClick={() => selectPeer('0x' + uid)}
                  className={`w-full text-left px-4 py-3 border-b border-white/5 transition-all
                    ${isActive
                      ? 'bg-neon-cyan/10 border-l-2 border-l-neon-cyan'
                      : 'hover:bg-white/5 border-l-2 border-l-transparent'
                    }`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className="w-6 h-6 rounded-full bg-neon-purple/20 border border-neon-purple/30 flex items-center justify-center text-[10px] text-neon-purple">
                      {uid.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="font-mono text-xs text-white/70">
                      {truncate('0x' + uid)}
                    </span>
                  </div>
                  {lastMsg && (
                    <p className="font-body text-xs text-white/30 truncate pl-8">
                      {lastMsg.getText?.() || ''}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right panel — messages */}
        <div className="md:col-span-2 bg-dark-600 flex flex-col">
          {!activePeer ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-3">💬</div>
                <p className="font-mono text-xs text-white/20 uppercase tracking-widest">
                  Select a conversation or start a new one
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="px-4 py-3 border-b border-white/5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center">
                  <span className="font-mono text-xs text-neon-cyan">
                    {activePeer.slice(2, 4).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="font-mono text-sm text-white/80">{truncate(activePeer)}</div>
                  <div className="font-mono text-[10px] text-white/30">Blockchain seller</div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loadingMsgs ? (
                  <div className="flex justify-center py-8">
                    <div className="spinner" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="font-mono text-xs text-white/20 uppercase tracking-widest">
                      No messages yet. Say hello!
                    </p>
                  </div>
                ) : (
                  messages.map((msg, i) => {
                    const senderUID = msg.getSender?.()?.getUid?.() || '';
                    const isMine = senderUID === myUID;
                    const text = msg.getText?.() || msg.text || '';
                    const sentAt = msg.getSentAt?.() || msg.sentAt;
                    return (
                      <div key={i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl
                          ${isMine
                            ? 'bg-neon-cyan/15 border border-neon-cyan/20 text-white rounded-br-sm'
                            : 'bg-dark-500 border border-white/5 text-white/80 rounded-bl-sm'
                          }`}
                        >
                          <p className="font-body text-sm leading-relaxed">{text}</p>
                          <p className={`font-mono text-[10px] mt-1 ${isMine ? 'text-neon-cyan/40 text-right' : 'text-white/20'}`}>
                            {formatTime(sentAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input bar */}
              <div className="p-4 border-t border-white/5">
                <div className="flex gap-2">
                  <input
                    className="input-field flex-1 py-2.5"
                    placeholder="Type a message..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!inputText.trim() || sending}
                    className="btn-primary px-4 py-2.5"
                  >
                    {sending ? (
                      <span className="w-4 h-4 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin block" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
