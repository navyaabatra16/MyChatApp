import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, Image
} from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Signup

  const handleAuth = async () => {
      if (email === '' || password === '') {
          Alert.alert("Error", "Please fill in all fields");
          return;
      }

      try {
        if (isLogin) {
          await signInWithEmailAndPassword(auth, email, password);
        } else {
          // 1. Create Account
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const user = userCredential.user;

          // 2. SAVE USER TO FIRESTORE (So we can list them later)
          await setDoc(doc(database, 'users', user.uid), {
              email: user.email,
              createdAt: new Date().toISOString()
          });

          Alert.alert("Success", "Account created!");
        }
      } catch (error) {
        Alert.alert("Error", error.message);
      }
    };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>
            {isLogin ? "Welcome Back!" : "Create Account"}
        </Text>
        <Text style={styles.headerSubtitle}>
            {isLogin ? "Sign in to continue chatting" : "Join us and start chatting"}
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* Email Input */}
        <View style={styles.inputWrapper}>
            <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />
        </View>

        {/* Password Input */}
        <View style={styles.inputWrapper}>
            <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
        </View>

        {/* Main Action Button */}
        <TouchableOpacity style={styles.primaryButton} onPress={handleAuth}>
            <Text style={styles.buttonText}>
                {isLogin ? "Log In" : "Sign Up"}
            </Text>
        </TouchableOpacity>

        {/* Toggle Login/Signup */}
        <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setIsLogin(!isLogin)}
        >
            <Text style={styles.switchText}>
                {isLogin ? "New here? Create an account" : "Already have an account? Log In"}
            </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB', // Very light blue-grey background
    justifyContent: 'center',
    padding: 20,
  },
  headerContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  formContainer: {
    width: '100%',
  },
  inputWrapper: {
    marginBottom: 15,
    backgroundColor: 'white',
    borderRadius: 12,
    // Soft Shadow for iOS
    shadowColor: "#000",
    shadowOffset: {
        width: 0,
        height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    // Elevation for Android
    elevation: 2,
  },
  input: {
    padding: 15,
    fontSize: 16,
    color: '#333',
  },
  primaryButton: {
    backgroundColor: '#007AFF', // Nice iOS Blue
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    // Button Shadow
    shadowColor: "#007AFF",
    shadowOffset: {
        width: 0,
        height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
});