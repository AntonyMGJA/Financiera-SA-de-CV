import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);


export default function ReportePagos() {
  const [clientes, setClientes] = useState<any[]>([]);
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [periodo, setPeriodo] = useState<'semana' | 'mes'>('mes');
  const [pagos, setPagos] = useState<any[]>([]);

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    const { data } = await supabase.from('Cliente').select('id,nombres,apellido');
    setClientes(data || []);
  };

  const buscarPagos = async () => {
    const desde = new Date();
    periodo === 'semana'
      ? desde.setDate(desde.getDate() - 7)
      : desde.setMonth(desde.getMonth() - 1);

    const { data, error } = await supabase
      .from('Pagos')
      .select(`
        id,
        monto,
        created_at,
        Credito (
          id,
          Cliente!Credito_clienteId_fkey (
            id,
            nombres,
            apellido
          )
        )
      `)
      .gte('created_at', desde.toISOString())
      .eq(
        'Credito.Cliente.id',
        clienteId ? clienteId : undefined
      );

    if (!error) setPagos(data || []);
  };

  const generarPDF = async () => {
    if (!pagos.length) {
      alert('No hay pagos para generar el reporte');
      return;
    }

    const total = pagos.reduce((acc, p) => acc + p.monto, 0);

    const html = `
      <html>
        <body style="font-family:Arial; padding:20px">
          <h2 style="text-align:center">Reporte de Pagos</h2>
          <p>Periodo: ${periodo}</p>
          <table width="100%" border="1" cellspacing="0" cellpadding="8">
            <tr>
              <th>Cliente</th>
              <th>Fecha</th>
              <th>Monto</th>
            </tr>
            ${pagos
              .map(
                (p) => `
                <tr>
                  <td>${p.Credito.Cliente.nombres} ${p.Credito.Cliente.apellido}</td>
                  <td>${new Date(p.created_at).toLocaleDateString()}</td>
                  <td>$${p.monto.toFixed(2)}</td>
                </tr>`
              )
              .join('')}
          </table>
          <h3>Total: $${total.toFixed(2)}</h3>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Reporte de Pagos</Text>

      <Picker
        selectedValue={clienteId}
        onValueChange={setClienteId}
        style={styles.picker}
      >
        <Picker.Item label="Todos los clientes" value={null} />
        {clientes.map((c) => (
          <Picker.Item
            key={c.id}
            label={`${c.nombres} ${c.apellido}`}
            value={c.id}
          />
        ))}
      </Picker>

      <Picker
        selectedValue={periodo}
        onValueChange={setPeriodo}
        style={styles.picker}
      >
        <Picker.Item label="Semana" value="semana" />
        <Picker.Item label="Mes" value="mes" />
      </Picker>

      <TouchableOpacity style={styles.btn} onPress={buscarPagos}>
        <Text style={styles.btnText}>Buscar Pagos</Text>
      </TouchableOpacity>

      <FlatList
        data={pagos}
        keyExtractor={(i) => i.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>
              {item.Credito.Cliente.nombres} {item.Credito.Cliente.apellido}
            </Text>
            <Text style={styles.text}>
              📅 {new Date(item.created_at).toLocaleDateString()}
            </Text>
            <Text style={styles.text}>💵 ${item.monto.toFixed(2)}</Text>
          </View>
        )}
      />

      <TouchableOpacity style={[styles.btn, styles.pdf]} onPress={generarPDF}>
        <Text style={styles.btnText}>Generar PDF</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#0f172a' },
  title: { color: '#fff', fontSize: 22, textAlign: 'center', marginBottom: 10 },
  picker: { backgroundColor: '#1e293b', color: '#fff', marginBottom: 10 },
  btn: { backgroundColor: '#3b82f6', padding: 12, borderRadius: 10, marginBottom: 10 },
  pdf: { backgroundColor: '#22c55e' },
  btnText: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  card: { backgroundColor: '#1e293b', padding: 12, borderRadius: 8, marginBottom: 8 },
  name: { color: '#60a5fa', fontSize: 16 },
  text: { color: '#cbd5e1' },
});
