import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function AdministracionUsuarios() {
  // Estados de modales
  const [modalUsuarioVisible, setModalUsuarioVisible] = useState(false);
  const [modalPrestamoVisible, setModalPrestamoVisible] = useState(false);
    const [modalListaUsuariosVisible, setModalListaUsuariosVisible] = useState(false);
  const [modalListaPrestamosVisible, setModalListaPrestamosVisible] = useState(false);

  // Datos
  const [usuarios, setUsuarios] = useState([]);
  const [clienteCreado, setClienteCreado] = useState(null);  const [usuarioActualId, setUsuarioActualId] = useState(null);

const [prestamos, setPrestamos] = useState([]);
  const [editandoUsuario, setEditandoUsuario] = useState(false);
  const [editandoPrestamo, setEditandoPrestamo] = useState(false);
  const [prestamoActualId, setPrestamoActualId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);


  // Estados de formularios
  const [usuario, setUsuario] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
    usuario: '1',
  });

  const [prestamo, setPrestamo] = useState({
    monto: '',
    plazo: '2025-11-04',
    tasa: '',
    referecia: '',
    estado: 'Activo',
  });

  // Cargar usuarios al montar
  useEffect(() => {
    obtenerUsuarios();
    cargarPrestamos();
  }, []);

    const cargarPrestamos = async () => {
    const { data } = await supabase.from('Credito').select('*');
    setPrestamos(data || []);
  };

  const obtenerUsuario = async () => {
  const { data, error } = await supabase.from('Cliente').select('*');
  if (error) {
    console.log('❌ Error al obtener usuarios:', error);
  } else {
    setUsuarios(data);
    setUsuariosFiltrados(data);
  }
};

    const eliminarPrestamo = async (id) => {
    await supabase.from('Credito').delete().eq('id', id);
    cargarPrestamos();
  };

  const obtenerUsuarios = async () => {
    const { data, error } = await supabase.from('Cliente').select('*');
    if (error) console.log('❌ Error al obtener usuarios:', error);
    else setUsuarios(data);
  };

  const handleGuardarUsuario = async () => {
    if (!usuario.nombre || !usuario.apellido)
      return alert('Completa todos los campos del usuario');

    const { data, error } = await supabase
      .from('Cliente')
      .insert([
        {
          usuario: usuario.usuario,
          nombres: usuario.nombre,
          apellido: usuario.apellido,
          telefono: usuario.telefono,
        },
      ])
      .select();

    if (error) {
      console.log('❌ Error al guardar usuario:', error);
      return;
    }

    console.log('✅ Usuario guardado:', data);
    setClienteCreado(data[0]);
    setModalUsuarioVisible(false);
    setModalPrestamoVisible(true);
    obtenerUsuarios(); // refrescar lista
  };

  const handleGuardarPrestamo = async () => {
    if (!prestamo.monto || !prestamo.plazo)
      return alert('Completa los datos del préstamo');

    const { data, error } = await supabase
      .from('Credito')
      .insert([
        {
          monto: prestamo.monto,
          referencia: prestamo.referecia,
          fechafinal: prestamo.plazo,
          estado: prestamo.estado,
          clienteId: clienteCreado?.id,
        },
      ])
      .select();

    if (error) console.log('❌ Error al guardar préstamo:', error);
    else console.log('💰 Préstamo guardado:', data);

    // Reset
    setPrestamo({
      monto: '',
      referecia: '',
      plazo: '2025-11-04',
      tasa: '',
      estado: 'Activo',
    });
    setUsuario({ nombre: '', apellido: '', telefono: '', usuario: '1' });
    setModalPrestamoVisible(false);
  };

  // === Render usuario ===
  const renderUsuario = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>
        {item.nombres} {item.apellido}
      </Text>
      <Text style={styles.cardText}>📞 {item.telefono}</Text>
      <TouchableOpacity
        style={[styles.btnAgregar, { backgroundColor: '#2563eb' }]}
        onPress={() => setModalListaPrestamosVisible(true)}
      >
        <Text style={styles.btnText}>Modificar Préstamos</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Administración de Clientes</Text>
               <TextInput
  style={styles.buscador}
  placeholder="🔍 Buscar cliente por nombre, apellido o teléfono"
  placeholderTextColor="#94a3b8"
  value={busqueda}
  onChangeText={(text) => {
    setBusqueda(text);

    const filtrados = usuarios.filter((u) =>
      `${u.nombres} ${u.apellido} ${u.id}`
        .toLowerCase()
        .includes(text.toLowerCase())
    );

    setUsuariosFiltrados(filtrados);
  }}
/>

      <TouchableOpacity
        style={styles.btnAgregar}
        onPress={() => setModalUsuarioVisible(true)}
      >
        <Text style={styles.btnText}>➕ Agregar Clientes</Text>
      </TouchableOpacity>

      {/* =================== MODAL LISTA PRÉSTAMOS =================== */}
      <Modal visible={modalListaPrestamosVisible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>💰 Lista de Préstamos</Text>

            <FlatList
              data={usuariosFiltrados}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <View>
                    <Text style={styles.cardTitle}>💵 {item.monto} MXN</Text>
                    <Text style={styles.cardSub}>
                      📅 {item.fechafinal} | {item.estado}
                    </Text>
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#3b82f6' }]}
                      onPress={() => {
                        setPrestamo({
                          monto: item.monto,
                          referecia: item.referencia,
                          plazo: item.fechafinal,
                          tasa: item.tasa,
                          estado: item.estado,
                        });
                        setPrestamoActualId(item.id);
                        setEditandoPrestamo(true);
                        setModalPrestamoVisible(true);
                        setModalListaPrestamosVisible(false);
                      }}
                    >
                      <Text style={styles.actionText}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#ef4444' }]}
                      onPress={() => eliminarPrestamo(item.id)}
                    >
                      <Text style={styles.actionText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />

            <TouchableOpacity
              style={[styles.btn, styles.btnCancelar]}
              onPress={() => setModalListaPrestamosVisible(false)}
            >
              <Text style={styles.btnText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* =================== LISTA DE USUARIOS =================== */}
      <Text style={styles.subtitle}>Lista de Usuarios Registrados</Text>
      <FlatList
        data={usuarios}
        keyExtractor={(item) => item.id?.toString()}
        renderItem={renderUsuario}
        ListEmptyComponent={
          <Text style={{ color: '#94a3b8', marginTop: 20 }}>
            No hay usuarios registrados.
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 50 }}
      />

      {/* =================== MODAL USUARIO =================== */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalUsuarioVisible}
        onRequestClose={() => setModalUsuarioVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Agregar Cliente</Text>

            <ScrollView>
              <TextInput
                style={styles.input}
                placeholder="Nombre"
                placeholderTextColor="#94a3b8"
                value={usuario.nombre}
                onChangeText={(text) => setUsuario({ ...usuario, nombre: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Apellidos"
                placeholderTextColor="#94a3b8"
                value={usuario.apellido}
                onChangeText={(text) => setUsuario({ ...usuario, apellido: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Teléfono"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                value={usuario.telefono}
                onChangeText={(text) => setUsuario({ ...usuario, telefono: text })}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnGuardar]}
                  onPress={handleGuardarUsuario}
                >
                  <Text style={styles.btnText}>Siguiente ➜</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnCancelar]}
                  onPress={() => setModalUsuarioVisible(false)}
                >
                  <Text style={styles.btnText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* =================== MODAL PRÉSTAMO =================== */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalPrestamoVisible}
        onRequestClose={() => setModalPrestamoVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Agregar Préstamo</Text>

            <ScrollView>
              <TextInput
                style={styles.input}
                placeholder="Monto del préstamo"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={prestamo.monto}
                onChangeText={(text) => setPrestamo({ ...prestamo, monto: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Referencia del préstamo"
                placeholderTextColor="#94a3b8"
                value={prestamo.referecia}
                onChangeText={(text) => setPrestamo({ ...prestamo, referecia: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Plazo (fecha final)"
                placeholderTextColor="#94a3b8"
                value={prestamo.plazo}
                onChangeText={(text) => setPrestamo({ ...prestamo, plazo: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Tasa de interés (%)"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={prestamo.tasa}
                onChangeText={(text) => setPrestamo({ ...prestamo, tasa: text })}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnGuardar]}
                  onPress={handleGuardarPrestamo}
                >
                  <Text style={styles.btnText}>Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnCancelar]}
                  onPress={() => setModalPrestamoVisible(false)}
                >
                  <Text style={styles.btnText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 20,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  buscador: {
  backgroundColor: '#334155',
  color: '#fff',
  padding: 12,
  borderRadius: 10,
  marginVertical: 10,
  fontSize: 15,
},
  subtitle: {
    color: '#cbd5e1',
    fontSize: 16,
    marginVertical: 10,
  },
  btnAgregar: {
    backgroundColor: '#22c55e',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#1e293b',
    padding: 15,
    borderRadius: 10,
    marginVertical: 6,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  cardText: {
    color: '#94a3b8',
    marginTop: 2,
  },
  cardId: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    backgroundColor: '#1e293b',
    borderRadius: 15,
    padding: 20,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#334155',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    fontSize: 15,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  btn: {
    flex: 1,
    marginHorizontal: 5,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnGuardar: {
    backgroundColor: '#3b82f6',
  },
  btnCancelar: {
    backgroundColor: '#ef4444',
  },
  cardSub: { color: '#cbd5e1', fontSize: 14 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    padding: 8,
    borderRadius: 8,
    width: 40,
    alignItems: 'center',
  },
  actionText: { color: '#fff', fontSize: 18 },

});
