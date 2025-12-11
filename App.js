import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View, TouchableOpacity, Text } from 'react-native';
import { auth } from './firebaseConfig';
import { signOut } from 'firebase/auth'; // Import signOut for the logout button

// --- IMPORT YOUR SCREENS ---
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen'; // <--- Using the file we just made
import ChatScreen from './screens/ChatScreen';

const Stack = createStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for login/signup state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authenticatedUser) => {
      setUser(authenticatedUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Loading Spinner while checking login status
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Logout Function
  const onSignOut = () => {
    signOut(auth).catch(error => console.log('Error logging out: ', error));
  };

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          // --- IF LOGGED IN ---
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{
                title: 'My Chats',
                // Add a Logout button to the header
                headerRight: () => (
                  <TouchableOpacity onPress={onSignOut} style={{ marginRight: 15 }}>
                    <Text style={{ color: 'red', fontWeight: 'bold' }}>Logout</Text>
                  </TouchableOpacity>
                ),
              }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              // Set the title to the friend's email dynamically
              options={({ route }) => ({ title: route.params.friendEmail })}
            />
          </>
        ) : (
          // --- IF NOT LOGGED IN ---
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}