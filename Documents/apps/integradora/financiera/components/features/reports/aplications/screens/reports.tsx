import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import { BarChart, LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function ReportesScreen() {
  const [clientes, setClientes] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    obtenerDatos();
  }, []);

  const obtenerDatos = async () => {
    try {
      const { data: clientesData } = await supabase.from('clientes').select('*');
      const { data: prestamosData } = await supabase.from('prestamos').select('*');
      const { data: pagosData } = await supabase.from('pagos').select('*');

      setClientes(clientesData || []);
      setPrestamos(prestamosData || []);
      setPagos(pagosData || []);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator color="#00bcd4" size="large" />
        <Text style={{ color: '#fff', marginTop: 10 }}>Cargando reportes...</Text>
      </View>
    );
  }

  // ====== Cálculos ======
  const totalPrestamos = prestamos.reduce((sum, p) => sum + (p.monto || 0), 0);
  const totalPagos = pagos.reduce((sum, p) => sum + (p.monto || 0), 0);

  // Agrupar préstamos por estado
  const prestamosPorEstado = prestamos.reduce((acc, p) => {
    acc[p.estado] = (acc[p.estado] || 0) + 1;
    return acc;
  }, {});
  const labelsEstados = Object.keys(prestamosPorEstado);
  const dataEstados = Object.values(prestamosPorEstado);

  // Pagos por fecha
  const pagosPorFecha = pagos.reduce((acc, p) => {
    const fecha = new Date(p.created_at).toISOString().split('T')[0];
    acc[fecha] = (acc[fecha] || 0) + p.monto;
    return acc;
  }, {});
  const labelsFechas = Object.keys(pagosPorFecha).slice(-6);
  const dataPagos = labelsFechas.map(f => pagosPorFecha[f]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📊 Reportes Dinámicos</Text>

      {/* Métricas */}
      <View style={styles.statsContainer}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Clientes</Text>
          <Text style={styles.cardValue}>{clientes.length}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Total Préstamos</Text>
          <Text style={styles.cardValue}>${totalPrestamos.toFixed(2)}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Total Pagos</Text>
          <Text style={styles.cardValue}>${totalPagos.toFixed(2)}</Text>
        </View>
      </View>

      {/* Gráfico de préstamos por estado */}
      <Text style={styles.chartTitle}>Préstamos por Estado</Text>
      <BarChart
        data={{
          labels: labelsEstados,
          datasets: [{ data: dataEstados }],
        }}
        width={screenWidth - 30}
        height={220}
        yAxisLabel=""
        chartConfig={chartConfig}
        fromZero
        style={styles.chart}
      />

      {/* Gráfico de pagos por fecha */}
      <Text style={styles.chartTitle}>Pagos por Fecha</Text>
      <LineChart
        data={{
          labels: labelsFechas,
          datasets: [{ data: dataPagos }],
        }}
        width={screenWidth - 30}
        height={220}
        yAxisLabel="$"
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />

      {/* Listado */}
      <Text style={styles.chartTitle}>Listado de Préstamos</Text>
      {prestamos.map((p, index) => {
        const cliente = clientes.find(c => c.id === p.clienteId);
        return (
          <View key={index} style={styles.prestamoCard}>
            <Text style={styles.prestamoText}>💳 Ref: {p.referencia}</Text>
            <Text style={styles.prestamoText}>Cliente: {cliente ? `${cliente.nombres} ${cliente.apellido}` : 'Desconocido'}</Text>
            <Text style={styles.prestamoText}>Monto: ${p.monto}</Text>
            <Text style={styles.prestamoText}>Estado: {p.estado}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#1e293b',
  backgroundGradientTo: '#0f172a',
  decimalPlaces: 2,
  color: (opacity = 1) => `rgba(0, 188, 212, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
  style: { borderRadius: 16 },
  propsForDots: { r: '5', strokeWidth: '2', stroke: '#00bcd4' },
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 15 },
  title: { color: '#fff', fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 15 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  card: { backgroundColor: '#1e293b', borderRadius: 12, padding: 15, width: '30%', alignItems: 'center' },
  cardTitle: { color: '#94a3b8', fontSize: 14 },
  cardValue: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  chartTitle: { color: '#fff', fontSize: 18, marginVertical: 10, fontWeight: '600' },
  chart: { borderRadius: 16, marginVertical: 10 },
  prestamoCard: { backgroundColor: '#1e293b', borderRadius: 10, padding: 10, marginVertical: 5 },
  prestamoText: { color: '#e2e8f0' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
});
