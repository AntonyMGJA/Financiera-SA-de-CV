import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { initializeApp } from 'firebase/app';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);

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
  const [rol, setRol] = useState('cliente'); 

  const auth = getAuth(app);


const handleLogin = async () => {
  if (!users || !pass) {
    alert("Completa todos los campos");
    return;
  }

  try {
    // 1️⃣ Registro en Firebase
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      users,
      pass
    );

    const firebaseUser = userCredential.user;

    // 2️⃣ Registro en Supabase
    const { error } = await supabase.from('Usuarios').insert([
      {
        CorreoU: users,
        rol: rol,
        Clave: pass,
        estatus: false
      },
    ]);

    if (error) {
      console.error("Error Supabase:", error);
      alert("Usuario creado en Firebase pero no en BD");
      return;
    }

    alert("✅ Registro exitoso");
    router.replace("/");

  } catch (error: any) {
if (error.code === 'auth/email-already-in-use') {
    alert('Este correo ya está registrado');
  } else if (error.code === 'auth/invalid-email') {
    alert('Correo inválido');
  } else if (error.code === 'auth/weak-password') {
    alert('La contraseña es muy débil');
  } else {
    alert('Error al registrar usuario');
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

      <TextInput
  placeholder="Rol (admin / usuario / cliente)"
  placeholderTextColor="#94a3b8"
  style={{
    backgroundColor: '#1e293b',
    color: '#fff',
    width: '100%',
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  }}
  value={rol}
  onChangeText={setRol}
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