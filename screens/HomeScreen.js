import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, database } from '../firebaseConfig';

export default function HomeScreen({ navigation }) {
    const [users, setUsers] = useState([]);
    const currentUserEmail = auth.currentUser?.email;

    useEffect(() => {
        // Fetch all users EXCEPT yourself
        const q = query(
            collection(database, 'users'),
            where('email', '!=', currentUserEmail)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const usersList = snapshot.docs.map(doc => ({
                id: doc.id,
                email: doc.data().email
            }));
            setUsers(usersList);
        });

        return () => unsubscribe();
    }, []);

    const startChat = (friendEmail) => {
        navigation.navigate('Chat', { friendEmail: friendEmail });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Chats</Text>

            {users.length === 0 ? (
                <Text style={styles.emptyText}>No other users found yet.</Text>
            ) : (
                <FlatList
                    data={users}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.userCard}
                            onPress={() => startChat(item.email)}
                        >
                            {/* Avatar Circle */}
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {item.email.charAt(0).toUpperCase()}
                                </Text>
                            </View>

                            {/* Email / Name */}
                            <View style={styles.info}>
                                <Text style={styles.emailText}>{item.email}</Text>
                                <Text style={styles.subText}>Tap to chat</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', padding: 20, paddingTop: 50 },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
    emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' },
    userCard: {
        flexDirection: 'row', alignItems: 'center', padding: 15,
        backgroundColor: '#F5F7FB', marginBottom: 10, borderRadius: 12
    },
    avatar: {
        width: 50, height: 50, borderRadius: 25, backgroundColor: '#007AFF',
        justifyContent: 'center', alignItems: 'center', marginRight: 15
    },
    avatarText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    info: { flex: 1 },
    emailText: { fontSize: 16, fontWeight: '600' },
    subText: { fontSize: 12, color: 'gray' }
});