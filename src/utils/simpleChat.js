// Simple fallback chat system that works locally without external dependencies
// Uses localStorage for persistence

class SimpleChat {
  constructor() {
    this.messages = this.loadMessages();
    this.listeners = [];
  }

  loadMessages() {
    const stored = localStorage.getItem('simpleChatMessages');
    return stored ? JSON.parse(stored) : {};
  }

  saveMessages() {
    localStorage.setItem('simpleChatMessages', JSON.stringify(this.messages));
  }

  generateUID(address) {
    return address.slice(2).toLowerCase(); // strip 0x
  }

  sendMessage(fromAddress, toAddress, text) {
    const fromUID = this.generateUID(fromAddress);
    const toUID = this.generateUID(toAddress);
    const conversationKey = [fromUID, toUID].sort().join('-');
    
    if (!this.messages[conversationKey]) {
      this.messages[conversationKey] = [];
    }

    const message = {
      id: Date.now().toString(),
      sender: fromUID,
      receiver: toUID,
      text: text,
      timestamp: Math.floor(Date.now() / 1000),
      type: 'text'
    };

    this.messages[conversationKey].push(message);
    this.saveMessages();
    
    // Notify listeners
    this.listeners.forEach(listener => listener(message));
    
    return message;
  }

  getMessageHistory(userAddress, peerAddress) {
    const userUID = this.generateUID(userAddress);
    const peerUID = this.generateUID(peerAddress);
    const conversationKey = [userUID, peerUID].sort().join('-');
    
    return this.messages[conversationKey] || [];
  }

  getConversations(userAddress) {
    const userUID = this.generateUID(userAddress);
    const conversations = [];
    
    Object.keys(this.messages).forEach(key => {
      if (key.includes(userUID)) {
        const [uid1, uid2] = key.split('-');
        const peerUID = uid1 === userUID ? uid2 : uid1;
        const messages = this.messages[key];
        
        if (messages.length > 0) {
          const lastMessage = messages[messages.length - 1];
          conversations.push({
            uid: peerUID,
            lastMessage: lastMessage,
            unreadCount: 0 // Simple implementation - no unread tracking
          });
        }
      }
    });
    
    return conversations;
  }

  addMessageListener(listener) {
    this.listeners.push(listener);
  }

  removeMessageListener(listener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }
}

export const simpleChat = new SimpleChat();
