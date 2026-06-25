import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth, firestore } from '../../firebase';
import styles from '../Estilo/styles';

function formatarData(data) {
  if (!data) {
    return 'Data nao informada';
  }

  const dataPedido = data.toDate ? data.toDate() : new Date(data);
  return dataPedido.toLocaleDateString('pt-BR');
}

export default function Pedidos({ navigation }) {
  const [usuario, setUsuario] = useState(auth.currentUser);
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const monitorAuth = auth.onAuthStateChanged((user) => {
      setUsuario(user);

      if (!user) {
        setPedidos([]);
        setCarregando(false);
      }
    });

    return monitorAuth;
  }, []);

  useEffect(() => {
    if (!usuario) {
      return undefined;
    }

    setCarregando(true);

    const monitorPedidos = firestore
      .collection('Pedidos')
      .where('usuarioId', '==', usuario.uid)
      .onSnapshot(
        (querySnapshot) => {
          const lista = [];
          querySnapshot.forEach((doc) => {
            lista.push({ id: doc.id, ...doc.data() });
          });
          lista.sort((a, b) => {
            const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
            const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
            return dataB - dataA;
          });
          setPedidos(lista);
          setCarregando(false);
        },
        () => setCarregando(false)
      );

    return monitorPedidos;
  }, [usuario]);

  const renderPedido = ({ item }) => (
    <View style={styles.cardPedido}>
      <View style={styles.pedidoCabecalho}>
        <View>
          <Text style={styles.pedidoTitulo}>Pedido #{item.id.slice(0, 6).toUpperCase()}</Text>
          <Text style={styles.pedidoMeta}>{formatarData(item.criadoEm)}</Text>
        </View>
        <Text style={styles.pedidoStatus}>{item.status || 'Pix gerado'}</Text>
      </View>

      <View style={styles.divisor} />

      {(item.itens || []).map((produto) => (
        <View key={`${item.id}-${produto.id}`} style={styles.pedidoItemLinha}>
          <Text style={styles.pedidoItemNome}>{produto.nome}</Text>
          <Text style={styles.pedidoItemQtd}>x{produto.quantidade}</Text>
        </View>
      ))}

      <Text style={styles.pedidoTotal}>Total: R$ {Number(item.total || 0).toFixed(2)}</Text>
    </View>
  );

  if (!usuario) {
    return (
      <View style={styles.containerPedidos}>
        <View style={[styles.cardCarrinhoVazio, styles.pedidosLoginCard]}>
          <Text style={styles.historicoVazioTitulo}>Entre na sua conta</Text>
          <Text style={styles.historicoVazioTexto}>Faca login para ver seus pedidos.</Text>
          <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('Perfil')}>
            <Text style={styles.textoBotao}>IR PARA LOGIN</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (carregando) {
    return (
      <View style={styles.containerPedidos}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <FlatList
      data={pedidos}
      keyExtractor={(item) => item.id}
      renderItem={renderPedido}
      contentContainerStyle={[
        styles.containerPedidos,
        pedidos.length === 0 ? styles.historicoListaVazia : null,
      ]}
      ListHeaderComponent={<Text style={styles.titulo}>Meus Pedidos</Text>}
      ListEmptyComponent={
        <View style={styles.cardCarrinhoVazio}>
          <Ionicons name="receipt-outline" size={42} color="#007AFF" />
          <Text style={styles.historicoVazioTitulo}>Nenhum pedido ainda</Text>
          <Text style={styles.historicoVazioTexto}>Quando voce finalizar uma compra, ela aparece aqui.</Text>
        </View>
      }
    />
  );
}
