import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import styles from '../Estilo/styles';
import { calcularVelocidadeMedia, formatarTempo } from './Calculador';

function textoCoordenada(local) {
  if (!local || local.latitude === undefined || local.longitude === undefined) {
    return 'Não informado';
  }

  return local.latitude.toFixed(6) + ', ' + local.longitude.toFixed(6);
}

function textoData(valorData) {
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

export default function DetalhePedalada({ route }) {
  const pedalada = route.params?.pedalada;

  if (!pedalada) {
    return (
      <View style={styles.rotaLoadingContainer}>
        <Text style={styles.rotaErrorTitle}>Pedalada não encontrada</Text>
        <Text style={styles.rotaErrorText}>Não foi possível carregar os detalhes desta atividade.</Text>
      </View>
    );
  }

  const qtdPontosRota = pedalada.rota && pedalada.rota.length ? pedalada.rota.length : 0;

  return (
    <ScrollView contentContainerStyle={styles.historicoDetalheContainer}>
      <View style={styles.historicoDetalheCard}>
        <Text style={styles.historicoDetalheTitulo}>Resumo da pedalada</Text>
        <Text style={styles.historicoDetalheItem}>Data: {textoData(pedalada.data)}</Text>
        <Text style={styles.historicoDetalheItem}>
          Distância: {Number(pedalada.distancia || 0).toFixed(2)} km
        </Text>
        <Text style={styles.historicoDetalheItem}>Tempo: {formatarTempo(Number(pedalada.tempo || 0))}</Text>
        <Text style={styles.historicoDetalheItem}>
          Velocidade média: {obterVelocidadeMedia(pedalada).toFixed(1)} km/h
        </Text>
      </View>

      <View style={styles.historicoDetalheCard}>
        <Text style={styles.historicoDetalheTitulo}>Rota</Text>
        <Text style={styles.historicoDetalheItem}>Origem: {textoCoordenada(pedalada.origem)}</Text>
        <Text style={styles.historicoDetalheItem}>Destino: {textoCoordenada(pedalada.destino)}</Text>
        <Text style={styles.historicoDetalheItem}>
          Pontos registrados na rota: {qtdPontosRota}
        </Text>
      </View>
    </ScrollView>
  );
}
