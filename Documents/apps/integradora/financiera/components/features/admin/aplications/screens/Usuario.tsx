import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,FlatList, Switch} from 'react-native';

import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://ammxdndimopbuxtpoajv.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFtbXhkbmRpbW9wYnV4dHBvYWp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTQyODIsImV4cCI6MjA3Nzc3MDI4Mn0.bgkMHI-Sz2BI9r4ar1FVIiGMVXp-bJfdEDGjiEmXunQ';
const supabase = createClient(supabaseUrl, supabaseKey);


export default function CustomerScreen() {
  //modales
  const [modalUsuarioVisible, setModalUsuarioVisible] = useState<any>('');
    const [modalUsuario, setModalUsuario] = useState(false);
  const [modalPrestamoVisible, setModalPrestamoVisible] = useState(false);
  const [modalListaPrestamosVisible, setModalListaPrestamosVisible] = useState(false);

  //Variables
  const [usuario, setUsuario] = useState('');
  const [usuarios, setUsuarios] = useState<any[]>([]);
    const [Status, setStatus] = useState(Boolean);
  const [Rol, setRol] = useState(Boolean);

   useEffect(() => {
    ListaUsuarios();
  }, []);

  const filtrarUsuarios = usuarios.filter(
    (c) =>
      c.correo.toLowerCase().includes(usuario.toLowerCase()) ||
      c.id.includes(usuario)
  );

    const abrirModalPago = (Usuario: any) => {
    setStatus(Usuario.estatus)
    setModalUsuarioVisible(Usuario);
    setModalUsuario(true);
  };

  const ListaUsuarios = async () =>{
    try{
      const {data, error} = await supabase
      .from('Usuarios')
      .select('*');

      if (error) throw error;

      const usuarioD = data.map((usuario:any)=>{
        return{
          id: usuario.id,
          correo:`${usuario.CorreoU}`,
          inicio: new Date(usuario.created_at).toLocaleDateString(),
          estatus: usuario.estatus,
          rol: usuario.rol
        };
      }).filter(Boolean);

      console.log(data, usuarioD);
      setUsuarios(usuarioD);
    }
    catch(error){
      console.log(error)
    };
  }

  const Update = async()=>{
    try{
      const {data, error} = await supabase
      .from('Usuarios')
      .update({ estatus: Status})
      .eq('id', modalUsuarioVisible.id)
      .select()
    }
    catch(e){}
    console.log("Cambios agurdado")

    setModalUsuario(false)
    return;
  }

  return (
    <View style={styles.container}>
      <Text style={{ color: '#fff', fontSize: 24, textAlign: 'center', marginBottom: 20 }}>
        ADM Usuarios
      </Text>

      <TextInput
        placeholder="Buscar cliente por nombre o ID..."
        placeholderTextColor="#94a3b8"
        value={usuario}
        onChangeText={setUsuario}
        style={{
          backgroundColor: '#1e293b',
          color: '#fff',
          padding: 10,
          borderRadius: 10,
          marginBottom: 20,
        }}
      />

      <FlatList
      data={filtrarUsuarios}
      keyExtractor={(item)=> item.id}
      renderItem={({item}) =>(
        <View
          style={{
          backgroundColor: '#1e293b',
          padding: 15,
          borderRadius: 12,
          marginBottom: 10,
          flexDirection: 'column',
          justifyContent: 'space-between'}}>
        
          <Text style={{ color: '#cbd5e1' }}>ID: {item.id} -- -- {item.estatus === true ? "Activo" : "Baja"}</Text>
          
          <Text style={{ color: '#cbd5e1' }}>Correo: {item.correo}</Text>
          
          <Text style={{ color: '#cbd5e1' }}>Fecha de alta: {item.inicio}</Text>

          <Text style={{ color: '#cbd5e1' }}>ROL: {item.rol}</Text>

          <TouchableOpacity
            onPress={() => abrirModalPago(item)}
              style={{
              backgroundColor: '#60a5fa',
              padding: 10,
              borderRadius: 8,
              flex: 1,
              marginRight: 3,
              }}
              >
                <Text style={{ color: '#fff', textAlign: 'center' }}>Manejo</Text>
              </TouchableOpacity>
        </View>
        

      )}
      ></FlatList>


  <Modal
  animationType="slide"
        visible={modalUsuario}
        onRequestClose={() => setModalUsuario(false)}
        >
    <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
          }}>
          <Text style={{ color: '#cbd5e1' }}>Revoca o reanuda los privilegios del usuario</Text>
          <Text style={{ color: '#cbd5e1' }}>Status: {Status}</Text>
          
          <Switch
            value={Status}
            onValueChange={
              ()=>{
                setStatus(!Status)
            }}/>

            <TouchableOpacity 
              style={{
                backgroundColor: '#22c55e',
                padding: 12,
                borderRadius: 10,
                marginBottom: 10,
              }}
              onPress={Update}
            >
              <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>
                Guardar cambios
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalUsuario(false)}
              style={{
                backgroundColor: '#f87171',
                padding: 12,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: '#fff', textAlign: 'center' }}>Cancelar</Text>
            </TouchableOpacity>
      </View>
  </Modal>

</View>

  );

}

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