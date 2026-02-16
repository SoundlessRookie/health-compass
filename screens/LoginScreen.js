import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {
  registerUser,
  loginUser,
  isLoggedIn,
} from '../storage/storage';

export default function LoginScreen({ navigation }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkSession = async () => {
      if (await isLoggedIn()) {
        navigation.replace('Main');
      }
    };
    checkSession();
  }, []);

  const handleSubmit = async () => {
  if (!name || !password) {
    setError('Enter name & password');
    return;
  }

  if (isRegister) {
    const success = await registerUser(name, password);

    if (!success) {
      setError('Username already exists');
      return;
    }

    await loginUser(name, password);
    navigation.replace('Main');
  } else {
    const success = await loginUser(name, password);

    if (success) navigation.replace('Main');
    else setError('Invalid credentials');
  }
};


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Health Compass</Text>
      <Text style={styles.subtitle}>
        Track your wellness journey
      </Text>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>
          {isRegister ? 'Register' : 'Login'}
        </Text>
      </TouchableOpacity>

      <Text
        style={styles.switch}
        onPress={() => {
          setIsRegister(!isRegister);
          setError('');
        }}
      >
        {isRegister
          ? 'Already have an account? Login'
          : 'New user? Register'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f6',
    justifyContent: 'center',
    padding: 25,
  },
  title: {
    fontSize: 32,
    textAlign: 'center',
    marginBottom: 6,
    fontWeight: '600',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#555',
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#4a90e2',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: { color: '#fff', fontSize: 16 },
  switch: {
    textAlign: 'center',
    marginTop: 15,
    color: '#4a90e2',
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
});
