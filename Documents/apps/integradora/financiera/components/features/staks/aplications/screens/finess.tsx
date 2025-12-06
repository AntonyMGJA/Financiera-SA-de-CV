import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Modal, Alert } from 'react-native';
import * as Print from 'expo-print';
import { createClient } from '@supabase/supabase-js';
import * as Sharing from "expo-sharing";

const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function EstadoFinanciero() {
  const [busqueda, setBusqueda] = useState('');
  const [clientes, setClientes] = useState<any[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<any>(null);
  const [montoPago, setMontoPago] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // 🔹 Cargar clientes y créditos al iniciar
  useEffect(() => {
    obtenerClientes();
  }, []);

  // 🧩 Consulta principal
  const obtenerClientes = async () => {
    try {
      const { data, error } = await supabase
      .from('Cliente')
      .select(`id,
    nombres,
    apellido,
    telefono,
    usuario,
    Credito (
      id,
      monto,
      estado,
      referencia,
      created_at,
      fechafinal,
      Pagos (
        id,
        monto,
        created_at
      )
    )`);

      if (error) throw error;

      // Procesar clientes con su deuda calculada
      const clientesProcesados = data.map((cliente: any) => {
        if (!cliente.Credito?.length) return null;

        const credito = cliente.Credito[0]; // Suponemos 1 crédito activo
        const totalPagado = credito.Pagos?.reduce((acc: number, p: any) => acc + p.monto, 0) || 0;
        const deudaRestante = credito.monto - totalPagado;

        return {
          id: cliente.id,
          nombre: `${cliente.nombres} ${cliente.apellido}`,
          deuda: deudaRestante,
          autorizadoPor: cliente.usuario || 'N/A',
          fechaCredito: new Date(credito.created_at).toLocaleDateString(),
          fechaVencimiento: credito.fechafinal,
          creditoId: credito.id,
          pagos: credito.Pagos || [],
          creditoMonto: credito.monto,
        };
      }).filter(Boolean);

      setClientes(clientesProcesados);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'No se pudieron obtener los clientes.');
    }
  };

  // 🔹 Filtrar clientes
  const filtrarClientes = clientes.filter(
    (c) =>
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.id.includes(busqueda)
  );

  // 🔹 Abrir modal de pago
  const abrirModalPago = (cliente: any) => {
    setClienteSeleccionado(cliente);
    setModalVisible(true);
  };

  const generarPDFPagos = async (clienteSeleccionado) => {
  if (!clienteSeleccionado?.Credito?.Pagos?.length) {
    alert("No hay pagos registrados para este crédito.");
    return;
  }

    const pagos = clienteSeleccionado.Credito.Pagos;
  const totalAbonado = pagos.reduce((sum, p) => sum + p.monto, 0);
  const saldoPendiente = clienteSeleccionado.Credito.monto - totalAbonado;

  const html = `
  <html>
    <head>
      <style>
        body { font-family: Arial; padding: 20px; }
        h1, h2, h3 { text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #000; padding: 8px; text-align: center; }
        th { background-color: #f0f0f0; }
        .resumen { margin-top: 20px; font-size: 16px; }
      </style>
    </head>
    <body>
      <h1>Reporte de Pagos del Crédito</h1>
      <h3>${clienteSeleccionado.nombres} ${clienteSeleccionado.apellido}</h3>
      <p><strong>Referencia:</strong> ${clienteSeleccionado.Credito.referencia}</p>
      <p><strong>Monto del Crédito:</strong> $${clienteSeleccionado.Credito.monto.toFixed(2)}</p>
      <p><strong>Fecha de Inicio:</strong> ${new Date(clienteSeleccionado.Credito.created_at).toLocaleDateString()}</p>
      <p><strong>Fecha Final:</strong> ${new Date(clienteSeleccionado.Credito.fechafinal).toLocaleDateString()}</p>

      <h2>Pagos Realizados</h2>
      <table>
        <tr>
          <th>#</th>
          <th>Fecha</th>
          <th>Monto</th>
        </tr>
        ${pagos
          .map(
            (p, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${new Date(p.created_at).toLocaleDateString()}</td>
            <td>$${p.monto.toFixed(2)}</td>
          </tr>
        `
          )
          .join("")}
      </table>

      <div class="resumen">
        <p><strong>Total abonado:</strong> $${totalAbonado.toFixed(2)}</p>
        <p><strong>Saldo pendiente:</strong> $${saldoPendiente.toFixed(2)}</p>
      </div>
    </body>
  </html>
  `;

  // Genera el PDF
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri);
};
  // 💵 Registrar pago en Supabase
  const realizarPago = async () => {
    if (!montoPago || isNaN(parseFloat(montoPago))) {
      return alert('Ingrese un monto válido');
    }

    try {
      const { error } = await supabase.from('Pagos').insert([
      {
        monto: parseFloat(montoPago),
        creditoId: clienteSeleccionado.creditoId, // ✅ CORREGIDO
      },
    ]);

      if (error) throw error;

      Alert.alert('✅ Pago registrado correctamente');
      setModalVisible(false);
      setMontoPago('');
      obtenerClientes(); // 🔁 Refrescar lista
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'No se pudo registrar el pago.');
    }
  };

  // 📄 Generar PDF
  const generarPDF = async (cliente: any) => {
    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial; padding: 20px; color: #333; }
            h1 { text-align: center; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; border-bottom: 1px solid #ddd; text-align: left; }
            .total { font-weight: bold; color: #d97706; }
          </style>
        </head>
        <body>
          <h1>Reporte Financiero del Cliente</h1>
          <p><strong>Nombre:</strong> ${cliente.nombre}</p>
          <p><strong>ID:</strong> ${cliente.id}</p>
          <p><strong>Autorizado por:</strong> ${cliente.autorizadoPor}</p>
          <p><strong>Fecha del crédito:</strong> ${cliente.fechaCredito}</p>
          <p><strong>Fecha de vencimiento:</strong> ${cliente.fechaVencimiento}</p>

          <table>
            <tr><th>Concepto</th><th>Monto</th></tr>
            <tr><td>Deuda actual</td><td>$${cliente.deuda.toFixed(2)}</td></tr>
          </table>

          <p class="total">Total adeudado: $${cliente.deuda.toFixed(2)}</p>

          <p style="text-align:center; margin-top:40px;">
            <em>Generado automáticamente por el sistema financiero - ${new Date().toLocaleDateString()}</em>
          </p>
        </body>
      </html>
    `;

    try {
      await Print.printAsync({ html });
    } catch (error) {
      Alert.alert('Error', 'No se pudo generar el PDF');
    }
  };

  // 🎨 Render
  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a', padding: 20 }}>
      <Text style={{ color: '#fff', fontSize: 24, textAlign: 'center', marginBottom: 20 }}>
        💰 Estado Financiero
      </Text>

      <TextInput
        placeholder="Buscar cliente por nombre o ID..."
        placeholderTextColor="#94a3b8"
        value={busqueda}
        onChangeText={setBusqueda}
        style={{
          backgroundColor: '#1e293b',
          color: '#fff',
          padding: 10,
          borderRadius: 10,
          marginBottom: 20,
        }}
      />

      <FlatList
        data={filtrarClientes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: '#1e293b',
              padding: 15,
              borderRadius: 12,
              marginBottom: 10,
            }}
          >
            <Text style={{ color: '#60a5fa', fontSize: 18 }}>{item.nombre}</Text>
            <Text style={{ color: '#cbd5e1' }}>ID: {item.id}</Text>
            <Text style={{ color: '#cbd5e1' }}>Autorizado por: {item.autorizadoPor}</Text>
            <Text style={{ color: '#cbd5e1' }}>Crédito: {item.fechaCredito}</Text>
            <Text style={{ color: '#cbd5e1' }}>Vencimiento: {item.fechaVencimiento}</Text>
            <Text style={{ color: item.deuda > 0 ? '#f87171' : '#22c55e' }}>
              Deuda: ${item.deuda.toFixed(2)}
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
              {item.deuda > 0 && (
                <TouchableOpacity
                  onPress={() => abrirModalPago(item)}
                  style={{
                    backgroundColor: '#60a5fa',
                    padding: 10,
                    borderRadius: 8,
                    flex: 1,
                    marginRight: 5,
                  }}
                >
                  <Text style={{ color: '#fff', textAlign: 'center' }}>Registrar Pago</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={() => generarPDF(item)}
                style={{
                  backgroundColor: '#22c55e',
                  padding: 10,
                  borderRadius: 8,
                  flex: 1,
                  marginLeft: 5,
                }}
              >
                <Text style={{ color: '#fff', textAlign: 'center' }}>Generar PDF</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* MODAL DE PAGO */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
          }}
        >
          <View
            style={{
              backgroundColor: '#1e293b',
              padding: 20,
              borderRadius: 12,
              width: '90%',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 20, marginBottom: 15 }}>
              💵 Pago de {clienteSeleccionado?.nombre}
            </Text>

            <TextInput
              placeholder="Monto a pagar"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              value={montoPago}
              onChangeText={setMontoPago}
              style={{
                backgroundColor: '#0f172a',
                color: '#fff',
                padding: 10,
                borderRadius: 10,
                marginBottom: 15,
              }}
            />

              {clienteSeleccionado?.pagos?.length > 0 && (
              <>
                <Text style={{ color: '#60a5fa', marginBottom: 8, fontSize: 16 }}>
                  📄 Pagos registrados
                </Text>

                <FlatList
                  data={clienteSeleccionado.pagos}
                  keyExtractor={(item) => item.id.toString()}
                  style={{ maxHeight: 180 }}
                  renderItem={({ item, index }) => (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        paddingVertical: 6,
                        borderBottomWidth: 0.5,
                        borderBottomColor: '#334155',
                      }}
                    >
                      <Text style={{ color: '#cbd5e1' }}>
                        #{index + 1} · {new Date(item.created_at).toLocaleDateString()}
                      </Text>
                      <Text style={{ color: '#22c55e', fontWeight: 'bold' }}>
                        ${item.monto.toFixed(2)}
                      </Text>
                    </View>
                  )}
                />
              </>
            )}

            <TouchableOpacity
              onPress={realizarPago}
              style={{
                backgroundColor: '#22c55e',
                padding: 12,
                borderRadius: 10,
                marginBottom: 10,
              }}
            >
              <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>
                Confirmar Pago
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={{
                backgroundColor: '#f87171',
                padding: 12,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: '#fff', textAlign: 'center' }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
