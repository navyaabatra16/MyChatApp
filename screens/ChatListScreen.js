import { signOut } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Button, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, database } from '../firebaseConfig';

export default function ChatListScreen({ navigation }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // 1. Reference the 'users' collection in database
    const collectionRef = collection(database, 'users');
    
    // 2. Query: Get all users EXCEPT me (so I don't chat with myself)
    // Note: If this fails, we will just fetch everyone for now.
    const q = query(collectionRef, where("email", "!=", auth.currentUser?.email));

    // 3. Listen for real-time updates
    const unsubscribe = onSnapshot(collectionRef, (snapshot) => {
      setUsers(
        snapshot.docs.map(doc => ({
          id: doc.id,
          email: doc.data().email,
        }))
      );
    });

    return unsubscribe;
  }, []);

  return (
    <View style={styles.container}>
      {/* Logout Button */}
      <View style={styles.header}>
        <Text style={styles.title}>My Chats</Text>
        <Button title="Logout" onPress={() => signOut(auth)} />
      </View>

      {/* List of Users */}
      <FlatList
        data={users}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.userCard}
            onPress={() => navigation.navigate('Chat', { friendEmail: item.email })} // We will link this next
          >
            <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.email[0].toUpperCase()}</Text>
            </View>
            <View>
                <Text style={styles.emailText}>{item.email}</Text>
                <Text style={styles.subText}>Tap to chat</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold' },
  userCard: { flexDirection: 'row', backgroundColor: 'white', padding: 15, marginHorizontal: 15, marginBottom: 10, borderRadius: 10, alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  emailText: { fontSize: 16, fontWeight: '600' },
  subText: { color: 'gray', fontSize: 14 }
});