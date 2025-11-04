import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getAuth, createUserWithEmailAndPassword } from "@firebase/auth";
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyBS0eagyFyDELEjGUpipcsW5rZjT195Mxo",
  authDomain: "aplicaciones-web-progres.firebaseapp.com",
  projectId: "aplicaciones-web-progres",
  storageBucket: "aplicaciones-web-progres.firebasestorage.app",
  messagingSenderId: "377789109711",
  appId: "1:377789109711:web:b22d0b7c50b53fef1e6eba"
};

const app = initializeApp(firebaseConfig);

export default function LoginScreen() {
  const router = useRouter();
  const [users, setUsers] = useState('');
  const [pass, setPass] = useState(''); 
  const auth = getAuth(app);


  const handleLogin = async() => {
    if (!users && !pass) {
      alert("Campos vacios")
    }

    try {
      await createUserWithEmailAndPassword(auth,users, pass);
      router.replace("/");
      alert("Registro exitoso");
    } catch (e: any) {
      console.error("Login failed: ", e.message);
      if (e.code === 'auth/invalid-email' || e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password') {
        console.log("Credenciales inválidas. Verifica tu correo y contraseña.");
      } else {
        console.log("Ocurrió un error al intentar iniciar sesión.");
      }
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a', padding: 20 }}>
      <Text style={{ color: '#fff', fontSize: 24, marginBottom: 20 }}>Se parte de nosotros</Text>
      <TextInput
        placeholder="Correo"
        placeholderTextColor="#94a3b8"
        style={{ backgroundColor: '#1e293b', color: '#fff', width: '100%', padding: 10, borderRadius: 8, marginBottom: 10 }}
        onChangeText={setUsers}
      />
      <TextInput
        placeholder="Contraseña"
        placeholderTextColor="#94a3b8"
        secureTextEntry
        style={{ backgroundColor: '#1e293b', color: '#fff', width: '100%', padding: 10, borderRadius: 8, marginBottom: 20 }}
        onChangeText={setPass}
      />
      <TouchableOpacity
        onPress={handleLogin}
        style={{ backgroundColor: '#60a5fa', padding: 15, borderRadius: 10, width: '100%' }}
      >
        <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}