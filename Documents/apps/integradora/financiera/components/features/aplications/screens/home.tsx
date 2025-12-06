import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function Home() {
  const router = useRouter();
  const [rol, setRol] = useState<'cliente' | 'usuario' | 'admin' | null>(null);

  useEffect(() => {
    const loadRole = async () => {
      const email = await AsyncStorage.getItem('userEmail');
      console.log(email)
      if (!email) return;

      const { data, error } = await supabase
        .from('usuarios')
        .select('rol')
        .eq('correo', email)
        .single();

      if (!error) {
        setRol(data.rol);
      }
    };

    loadRole();
  }, []);

  const go = (path: string, allowed: boolean) => {
    if (!allowed) {
      alert('No tienes acceso a este apartado');
      return;
    }
    router.push(path);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* ⚙️ Botón Usuario */}
      {rol === 'admin' && (
        <TouchableOpacity
          style={styles.topButton}
          onPress={() => router.push('/usuario')}
        >
          <Ionicons name="settings-outline" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Bienvenido al Panel Principal</Text>

        {/* ✅ FINESS (cliente, usuario, admin) */}
        <TouchableOpacity
          style={[styles.card, rol === 'cliente' || rol ? {} : styles.disabled]}
          onPress={() => go('/finess', true)}
        >
          <Ionicons name="card-outline" size={40} color="#60a5fa" />
          <Text style={styles.cardTitle}>Estados de Cuenta</Text>
          <Text style={styles.cardDesc}>Consulta tus movimientos financieros</Text>
        </TouchableOpacity>

        {/* ✅ REPORTES (usuario y admin) */}
        {rol !== 'cliente' && (
          <TouchableOpacity
            style={styles.card}
            onPress={() => go('/reports', true)}
          >
            <Ionicons name="bar-chart-outline" size={40} color="#60a5fa" />
            <Text style={styles.cardTitle}>Reportes</Text>
            <Text style={styles.cardDesc}>Visualiza tus informes y métricas</Text>
          </TouchableOpacity>
        )}

        {/* ✅ ADMIN (solo admin) */}
        {rol !== 'cliente' && (
          <TouchableOpacity
            style={styles.card}
            onPress={() => go('/admin', true)}
          >
            <Ionicons name="people-outline" size={40} color="#60a5fa" />
            <Text style={styles.cardTitle}>Administrar Usuarios</Text>
            <Text style={styles.cardDesc}>Gestiona usuarios y permisos</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({ topButton: { position: 'absolute', top: 20, right: 20, zIndex: 10, backgroundColor: '#1e293b', padding: 10, borderRadius: 50, shadowColor: '#000', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, }, container: { flexGrow: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 20, }, title: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginBottom: 30, textAlign: 'center', }, card: { backgroundColor: '#1e293b', width: '100%', borderRadius: 20, padding: 25, alignItems: 'center', marginBottom: 20, shadowColor: '#60a5fa', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 3 }, shadowRadius: 8, }, cardTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 10, }, cardDesc: { color: '#94a3b8', fontSize: 14, marginTop: 5, textAlign: 'center', }, });