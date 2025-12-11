import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  KeyboardAvoidingView, Platform, StyleSheet, Alert
} from 'react-native';

// --- FIREBASE IMPORTS ---
import {
  collection, addDoc, onSnapshot, query, where,
  serverTimestamp, deleteDoc, doc, orderBy
} from 'firebase/firestore';

import { getDatabase, ref, set, onValue } from 'firebase/database';

// IMPORT 'app' HERE (Critical Fix)
import { auth, database, app } from '../firebaseConfig';

export default function ChatScreen({ route }) {
  // 1. SAFETY CHECKS
  const { friendEmail } = route.params || {};
  const user = auth.currentUser;
  const currentUser = user ? user.email : null;

  if (!friendEmail || !currentUser) {
    return (
      <View style={styles.container}>
        <Text style={{textAlign: 'center', marginTop: 50, color: 'red'}}>
          Error: Missing User Data
        </Text>
      </View>
    );
  }

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [otherUserTyping, setOtherUserTyping] = useState(false);

  // --- 2. ID GENERATION ---
  // A. Room ID for Firestore (Keeps dots)
  const roomId = [currentUser, friendEmail].sort().join('_');

  // B. CLEAN Room ID for Realtime DB (Removes dots to fix Crash!)
  // We replace all '.' with '_' because Realtime DB crashes with dots.
  const rtdbRoomId = roomId.replace(/\./g, '_');
  const myEmailClean = currentUser.replace(/\./g, '_');
  const friendEmailClean = friendEmail.replace(/\./g, '_');

  // --- 3. REALTIME DATABASE SETUP ---
  // We pass 'app' to getDatabase to prevent "undefined" errors
  const rtdb = getDatabase(app);

  const myTypingRef = ref(rtdb, `rooms/${rtdbRoomId}/typing/${myEmailClean}`);
  const friendTypingRef = ref(rtdb, `rooms/${rtdbRoomId}/typing/${friendEmailClean}`);

  // --- 4. LISTEN FOR TYPING ---
  useEffect(() => {
    const unsubscribe = onValue(friendTypingRef, (snapshot) => {
      const isTyping = snapshot.val();
      setOtherUserTyping(isTyping || false);
    });
    return () => unsubscribe();
  }, []);

  // --- 5. LISTEN FOR MESSAGES (Firestore) ---
  useEffect(() => {
    // NOTE: This query requires an INDEX. Check your terminal logs for a link to create it!
    const q = query(
      collection(database, 'messages'),
      where('roomId', '==', roomId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(
        snapshot.docs.map(doc => ({
          _id: doc.id,
          text: doc.data().text,
          sender: doc.data().sender,
          createdAt: doc.data().createdAt
        }))
      );
    });

    return unsubscribe;
  }, []);

  // --- 6. SEND MESSAGE ---
  const sendMessage = async () => {
    if (inputText.length === 0) return;

    set(myTypingRef, false); // Stop typing status

    await addDoc(collection(database, 'messages'), {
      roomId: roomId,
      text: inputText,
      sender: currentUser,
      createdAt: serverTimestamp()
    });

    setInputText('');
  };

  // --- 7. HANDLE TYPING ---
  const handleTextChanged = (text) => {
    setInputText(text);
    if (text.length > 0) {
      set(myTypingRef, true);
    } else {
      set(myTypingRef, false);
    }
  };

  // --- 8. DELETE MESSAGE ---
  const handleDelete = (messageId, messageSender) => {
    if (messageSender !== currentUser) return;

    Alert.alert("Delete Message", "Are you sure?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteDoc(doc(database, 'messages', messageId));
          }
        }
    ]);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '...';
    try { return timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return '...'; }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      {otherUserTyping && (
        <View style={styles.typingContainer}>
           <Text style={styles.typingText}>{friendEmail} is typing...</Text>
        </View>
      )}

      <FlatList
        data={messages}
        inverted
        keyExtractor={item => item._id}
        renderItem={({ item }) => {
          const isMyMessage = item.sender === currentUser;
          return (
            <TouchableOpacity
              onLongPress={() => handleDelete(item._id, item.sender)}
              delayLongPress={500}
              activeOpacity={0.8}
            >
              <View style={[
                styles.messageBubble,
                isMyMessage ? styles.myMessage : styles.theirMessage
              ]}>
                <Text style={[styles.messageText, isMyMessage ? styles.textWhite : styles.textBlack]}>
                  {item.text}
                </Text>
                <Text style={[styles.timeText, isMyMessage ? styles.textWhite : styles.textBlack]}>
                  {formatTime(item.createdAt)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={inputText}
          onChangeText={handleTextChanged}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  typingContainer: { padding: 5, paddingLeft: 15, backgroundColor: '#f0f0f0' },
  typingText: { color: '#00AB40', fontStyle: 'italic', fontSize: 12 },
  messageBubble: { padding: 10, margin: 10, borderRadius: 15, maxWidth: '80%' },
  myMessage: { alignSelf: 'flex-end', backgroundColor: '#007AFF', borderBottomRightRadius: 2 },
  theirMessage: { alignSelf: 'flex-start', backgroundColor: '#E5E5EA', borderBottomLeftRadius: 2 },
  textWhite: { color: 'white' },
  textBlack: { color: 'black' },
  messageText: { fontSize: 16 },
  timeText: { fontSize: 10, alignSelf: 'flex-end', marginTop: 4, opacity: 0.7 },
  inputContainer: { flexDirection: 'row', padding: 10, backgroundColor: 'white', alignItems: 'center' },
  input: { flex: 1, marginRight: 10, backgroundColor: '#f0f0f0', borderRadius: 20, paddingHorizontal: 15, height: 40 },
  sendButton: { paddingHorizontal: 15, paddingVertical: 10 },
  sendButtonText: { color: '#007AFF', fontWeight: 'bold', fontSize: 16 }
});