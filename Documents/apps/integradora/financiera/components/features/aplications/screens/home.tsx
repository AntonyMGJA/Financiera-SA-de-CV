import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function Home() {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🏠 Bienvenido al Panel Principal</Text>

      <TouchableOpacity style={styles.card} onPress={() => router.push('/finess')}>
        <Ionicons name="card-outline" size={40} color="#60a5fa" />
        <Text style={styles.cardTitle}>Estados de Cuenta</Text>
        <Text style={styles.cardDesc}>Consulta tus movimientos financieros</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card} onPress={() => router.push('/reports')}>
        <Ionicons name="bar-chart-outline" size={40} color="#60a5fa" />
        <Text style={styles.cardTitle}>Reportes</Text>
        <Text style={styles.cardDesc}>Visualiza tus informes y métricas</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card} onPress={() => router.push('/admin')}>
        <Ionicons name="people-outline" size={40} color="#60a5fa" />
        <Text style={styles.cardTitle}>Administrar Usuarios</Text>
        <Text style={styles.cardDesc}>Gestiona usuarios y permisos del sistema</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#1e293b',
    width: '100%',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#60a5fa',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
  },
  cardDesc: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 5,
    textAlign: 'center',
  },
});
