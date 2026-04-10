import { CometChat } from '@cometchat-pro/chat';

const APP_ID = process.env.REACT_APP_COMET_CHAT_APP_ID;
const REGION = process.env.REACT_APP_COMET_CHAT_REGION;
const AUTH_KEY = process.env.REACT_APP_COMET_CHAT_AUTH_KEY;

let initialized = false;

// ─── Init ─────────────────────────────────────────────────────────────────────

export const initCometChat = async () => {
  if (initialized) return;
  if (!APP_ID) {
    console.warn('CometChat APP_ID not set — chat features disabled.');
    return;
  }

  const appSetting = new CometChat.AppSettingsBuilder()
    .subscribePresenceForAllUsers()
    .setRegion(REGION)
    .build();

  try {
    await CometChat.init(APP_ID, appSetting);
    initialized = true;
    console.log('CometChat initialized');
  } catch (err) {
    console.error('CometChat init error:', err);
  }
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

/**
 * Login/register a user anonymously using their wallet address as UID.
 * UID must be alphanumeric (strip 0x prefix).
 */
export const loginCometChat = async (walletAddress) => {
  if (!initialized) return null;

  const uid = walletAddress.slice(2).toLowerCase(); // strip 0x

  try {
    // Try login first
    const user = await CometChat.login(uid, AUTH_KEY);
    return user;
  } catch (err) {
    if (err.code === 'ERR_UID_NOT_FOUND') {
      // Register then login
      try {
        const newUser = new CometChat.User(uid);
        newUser.setName(truncateAddress(walletAddress));
        await CometChat.createUser(newUser, AUTH_KEY);
        const user = await CometChat.login(uid, AUTH_KEY);
        return user;
      } catch (regErr) {
        console.error('CometChat register error:', regErr);
        return null;
      }
    }
    console.error('CometChat login error:', err);
    return null;
  }
};

export const logoutCometChat = async () => {
  if (!initialized) return;
  try {
    await CometChat.logout();
  } catch (err) {
    console.error('CometChat logout error:', err);
  }
};

// ─── Messaging ────────────────────────────────────────────────────────────────

export const sendMessage = async (receiverUID, text) => {
  if (!initialized) return null;
  const cleanUID = receiverUID.startsWith('0x') ? receiverUID.slice(2).toLowerCase() : receiverUID;
  const message = new CometChat.TextMessage(cleanUID, text, CometChat.RECEIVER_TYPE.USER);
  return CometChat.sendMessage(message);
};

export const getMessageHistory = async (peerUID) => {
  if (!initialized) return [];
  const cleanUID = peerUID.startsWith('0x') ? peerUID.slice(2).toLowerCase() : peerUID;

  const messagesRequest = new CometChat.MessagesRequestBuilder()
    .setUID(cleanUID)
    .setLimit(50)
    .build();

  try {
    return await messagesRequest.fetchPrevious();
  } catch (err) {
    console.error('getMessageHistory error:', err);
    return [];
  }
};

export const getConversations = async () => {
  if (!initialized) return [];

  const conversationsRequest = new CometChat.ConversationsRequestBuilder()
    .setLimit(30)
    .build();

  try {
    return await conversationsRequest.fetchNext();
  } catch (err) {
    console.error('getConversations error:', err);
    return [];
  }
};

export const addMessageListener = (listenerID, onMessage) => {
  if (!initialized) return;

  CometChat.addMessageListener(
    listenerID,
    new CometChat.MessageListener({
      onTextMessageReceived: (message) => onMessage(message),
    })
  );
};

export const removeMessageListener = (listenerID) => {
  if (!initialized) return;
  CometChat.removeMessageListener(listenerID);
};

// ─── Utils ────────────────────────────────────────────────────────────────────

export const truncateAddress = (addr) =>
  addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';

export const isCometChatEnabled = () => initialized;
