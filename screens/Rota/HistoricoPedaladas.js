import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { auth, firestore } from '../../firebase';
import styles from '../Estilo/styles';
import { calcularVelocidadeMedia, formatarTempo } from './Calculador';

function formatarData(valorData) {
  if (!valorData) {
    return 'Data indisponível';
  }

  const data = valorData.toDate ? valorData.toDate() : new Date(valorData);
  return data.toLocaleString('pt-BR');
}

function obterVelocidadeMedia(pedalada) {
  if (pedalada.velocidadeMediaKmh !== undefined) {
    return Number(pedalada.velocidadeMediaKmh || 0);
  }

  return calcularVelocidadeMedia(Number(pedalada.distancia || 0), Number(pedalada.tempo || 0));
}

export default function HistoricoPedaladas({ navigation }) {
  const [carregando, setCarregando] = useState(true);
  const [pedaladas, setPedaladas] = useState([]);

  const carregarHistorico = useCallback(async () => {
    const usuario = auth.currentUser;

    if (!usuario) {
      setPedaladas([]);
      setCarregando(false);
      return;
    }

    setCarregando(true);

    try {
      const snapshot = await firestore
        .collection('Usuario')
        .doc(usuario.uid)
        .collection('HistoricoPedaladas')
        .orderBy('data', 'desc')
        .get();

      const lista = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setPedaladas(lista);
    } catch (error) {
      setPedaladas([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, [carregarHistorico])
  );

  const indicadores = useMemo(() => {
    if (pedaladas.length === 0) {
      return {
        totalDistancia: 0,
        totalTempo: 0,
      };
    }

    const totalDistancia = pedaladas.reduce((soma, item) => soma + Number(item.distancia || 0), 0);
    const totalTempo = pedaladas.reduce((soma, item) => soma + Number(item.tempo || 0), 0);

    return {
      totalDistancia,
      totalTempo,
    };
  }, [pedaladas]);

  if (carregando) {
    return (
      <View style={styles.rotaLoadingContainer}>
        <ActivityIndicator size="large" color="#0A6CFF" />
        <Text style={styles.rotaLoadingText}>Carregando histórico...</Text>
      </View>
    );
  }

  return (
    <View style={styles.historicoContainer}>
      <View style={styles.historicoResumoLinha}>
        <View style={styles.historicoResumoCard}>
          <Text style={styles.historicoResumoNumero}>{indicadores.totalDistancia.toFixed(2)} km</Text>
          <Text style={styles.historicoResumoRotulo}>Total pedalado</Text>
        </View>
        <View style={styles.historicoResumoCard}>
          <Text style={styles.historicoResumoNumero}>{formatarTempo(indicadores.totalTempo)}</Text>
          <Text style={styles.historicoResumoRotulo}>Tempo acumulado</Text>
        </View>
      </View>

      <Text style={styles.historicoTituloSecao}>Histórico de atividades</Text>

      <FlatList
        data={pedaladas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={pedaladas.length === 0 ? styles.historicoListaVazia : styles.historicoLista}
        ListEmptyComponent={
          <View style={styles.historicoVazioCard}>
            <Text style={styles.historicoVazioTitulo}>Nenhuma pedalada registrada</Text>
            <Text style={styles.historicoVazioTexto}>Finalize uma pedalada para ver seu histórico aqui.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.historicoCard}
            onPress={() => navigation.navigate('DetalhePedalada', { pedalada: item })}
          >
            <View style={styles.historicoCardLinha}>
              <Text style={styles.historicoCardTitulo}>{formatarData(item.data)}</Text>
              <Text style={styles.historicoCardValor}>{Number(item.distancia || 0).toFixed(2)} km</Text>
            </View>
            <Text style={styles.historicoCardMeta}>Tempo: {formatarTempo(Number(item.tempo || 0))}</Text>
            <Text style={styles.historicoCardMeta}>
              Velocidade média: {obterVelocidadeMedia(item).toFixed(1)} km/h
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
