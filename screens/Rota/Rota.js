import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../../firebase';
import styles from '../Estilo/styles';
import { formatarTempo } from './Calculador';
import FinalizarPedalada, { finalizarPedalada } from './FinalizarPedalada';
import GPS from './GPS';
import PosCiclista, { REGIAO_PADRAO } from './PosCiclista';
import IniciarPedalada, { iniciarMonitoramentoPedalada } from './IniciarPedalada';
import PausarRetomar, { pausarPedalada, retomarPedalada } from './PausarRetomar';
import { apiOpenRouteServiceConfigurada, calcularRotaOpenRouteService } from './OpenRouteService';

export default function Rota({ navigation }) {
  const mapaRef = useRef(null);
  const monitoramentoRef = useRef(null);
  const temporizadorRef = useRef(null);
  const inicioPedaladaRef = useRef(null);
  const tempoAcumuladoRef = useRef(0);
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [pedaladaAtiva, setPedaladaAtiva] = useState(false);
  const [pedaladaPausada, setPedaladaPausada] = useState(false);
  const [rotaCoords, setRotaCoords] = useState([]);
  const [rotaPlanejadaCoords, setRotaPlanejadaCoords] = useState([]);
  const [origemSelecionada, setOrigemSelecionada] = useState(null);
  const [destinoSelecionado, setDestinoSelecionado] = useState(null);
  const [distanciaEstimadaKm, setDistanciaEstimadaKm] = useState(0);
  const [tempoEstimadoSegundos, setTempoEstimadoSegundos] = useState(0);
  const [carregandoRota, setCarregandoRota] = useState(false);
  const [selecionandoDestino, setSelecionandoDestino] = useState(false);
  const [rotaCalculada, setRotaCalculada] = useState(false);
  const [tempoSegundos, setTempoSegundos] = useState(0);
  const [distanciaKm, setDistanciaKm] = useState(0);
  const {
    carregando,
    erroLocalizacao,
    localizacaoAtual,
    setErroLocalizacao,
    setLocalizacaoAtual,
  } = GPS();

  useEffect(() => {
    const monitorUsuario = auth.onAuthStateChanged((user) => {
      setUsuarioLogado(user);
    });

    return monitorUsuario;
  }, []);

  useEffect(() => {
    if (!localizacaoAtual) {
      return;
    } else {
      if (!mapaRef.current) {
        return;
      } else {
        const novaRegiao = {
          latitude: localizacaoAtual.latitude,
          longitude: localizacaoAtual.longitude,
          latitudeDelta: REGIAO_PADRAO.latitudeDelta,
          longitudeDelta: REGIAO_PADRAO.longitudeDelta,
        };

        mapaRef.current.animateToRegion(novaRegiao, 600);
      }
    }
  }, [localizacaoAtual]);

  useEffect(() => {
    if (localizacaoAtual && !origemSelecionada) {
      setOrigemSelecionada(localizacaoAtual);
    }
  }, [localizacaoAtual, origemSelecionada]);

  const pararTemporizador = () => {
    if (temporizadorRef.current) {
      clearInterval(temporizadorRef.current);
      temporizadorRef.current = null;
    }
  };

  const iniciarTemporizador = () => {
    pararTemporizador();

    temporizadorRef.current = setInterval(() => {
      let tempoAtual = tempoAcumuladoRef.current;

      if (inicioPedaladaRef.current) {
        const tempoNovo = Math.floor((Date.now() - inicioPedaladaRef.current) / 1000);
        tempoAtual = tempoAtual + tempoNovo;
      }

      setTempoSegundos(tempoAtual);
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (monitoramentoRef.current) {
        monitoramentoRef.current.remove();
      }

      pararTemporizador();
    };
  }, []);

  const iniciarPedalada = async () => {
    if (!usuarioLogado) {
      Alert.alert('Conta necessária', 'É necessário criar uma conta para iniciar sua pedalada.');
      return;
    }

    if (monitoramentoRef.current) {
      monitoramentoRef.current.remove();
      monitoramentoRef.current = null;
    }

    monitoramentoRef.current = await iniciarMonitoramentoPedalada({
      inicioPedaladaRef,
      monitoramentoRef,
      iniciarTemporizador,
      localizacaoAtual,
      setDistanciaKm,
      setErroLocalizacao,
      setLocalizacaoAtual,
      setPedaladaAtiva,
      setPedaladaPausada,
      setTempoSegundos,
      setRotaCoords,
      tempoAcumuladoRef,
    });
  };

  const onPausarPedalada = () => {
    pausarPedalada({
      monitoramentoRef,
      inicioPedaladaRef,
      pararTemporizador,
      setPedaladaPausada,
      setTempoSegundos,
      tempoAcumuladoRef,
    });
  };

  const onRetomarPedalada = async () => {
    await retomarPedalada({
      inicioPedaladaRef,
      iniciarTemporizador,
      monitoramentoRef,
      setDistanciaKm,
      setLocalizacaoAtual,
      setPedaladaPausada,
      setRotaCoords,
    });
  };

  const onFinalizarPedalada = async () => {
    await finalizarPedalada({
      distanciaKm,
      inicioPedaladaRef,
      localizacaoAtual,
      monitoramentoRef,
      pararTemporizador,
      rotaCoords,
      setPedaladaAtiva,
      setPedaladaPausada,
      setTempoSegundos,
      tempoAcumuladoRef,
    });
  };

  const limparRotaPlanejada = () => {
    setRotaPlanejadaCoords([]);
    setDistanciaEstimadaKm(0);
    setTempoEstimadoSegundos(0);
    setDestinoSelecionado(null);
    setSelecionandoDestino(false);
    setRotaCalculada(false);
  };

  const limparResultadoRota = () => {
    setRotaPlanejadaCoords([]);
    setDistanciaEstimadaKm(0);
    setTempoEstimadoSegundos(0);
    setRotaCalculada(false);
  };

  const selecionarDestino = (destino) => {
    setDestinoSelecionado(destino);
    limparResultadoRota();
    setSelecionandoDestino(false);
  };

  const selecionarDestinoPorToque = (evento) => {
    if (!selecionandoDestino) {
      return;
    }

    const coordenada = evento.nativeEvent && evento.nativeEvent.coordinate ? evento.nativeEvent.coordinate : null;

    if (!coordenada) {
      return;
    }

    selecionarDestino({
      latitude: coordenada.latitude,
      longitude: coordenada.longitude,
    });
  };

  const calcularRotaPlanejada = async () => {
    if (!origemSelecionada || !destinoSelecionado) {
      Alert.alert('Rota', 'Defina origem e destino para calcular a rota.');
      return;
    }

    if (!apiOpenRouteServiceConfigurada()) {
      Alert.alert(
        'OpenRouteService',
        'A chave da API não foi configurada ainda. Quando você criar a conta/chave, eu conecto essa etapa para você.'
      );
      return;
    }

    setCarregandoRota(true);

    try {
      const respostaRota = await calcularRotaOpenRouteService(origemSelecionada, destinoSelecionado);
      setRotaPlanejadaCoords(respostaRota.coordenadas);
      setDistanciaEstimadaKm(respostaRota.distanciaMetros / 1000);
      setTempoEstimadoSegundos(Math.round(respostaRota.duracaoSegundos));
      setRotaCalculada(true);
    } catch (error) {
      const msg = error && error.message ? error.message : '';

      if (msg.includes('Network request failed')) {
        Alert.alert('Sem internet', 'Não foi possível calcular a rota. Verifique sua conexão.');
      } else {
        Alert.alert('Erro de rota', 'A API de rotas está indisponível no momento.');
      }
    } finally {
      setCarregandoRota(false);
    }
  };

  const tempoEstimadoFormatado = formatarTempo(tempoEstimadoSegundos);
  const textoAvisoDestino = rotaCalculada
    ? 'Rota Calculada. Bom trajeto!'
    : destinoSelecionado
    ? 'Destino marcado. Agora clique no botão Calcular.'
    : selecionandoDestino
      ? 'Toque no mapa para marcar o destino.'
      : 'Aperte o botão Destino para escolher seu melhor trajeto.';

  if (carregando) {
    return (
      <View style={styles.rotaLoadingContainer}>
        <ActivityIndicator size="large" color="#0A6CFF" />
        <Text style={styles.rotaLoadingText}>Carregando mapa e localização...</Text>
      </View>
    );
  }

  if (!localizacaoAtual) {
    return (
      <View style={styles.rotaLoadingContainer}>
        <Text style={styles.rotaErrorTitle}>Localização indisponível</Text>
        <Text style={styles.rotaErrorText}>
          {erroLocalizacao || 'Não foi possível carregar o mapa com sua posição atual.'}
        </Text>
      </View>
    );
  } else {
    return (
      <View style={styles.rotaContainer}>
        <PosCiclista
          localizacaoAtual={localizacaoAtual}
          mapaRef={mapaRef}
          pedaladaAtiva={pedaladaAtiva}
          origemSelecionada={origemSelecionada}
          destinoSelecionado={destinoSelecionado}
          rotaCoords={rotaCoords}
          rotaPlanejadaCoords={rotaPlanejadaCoords}
          onPressMapa={selecionarDestinoPorToque}
        />

        {!pedaladaAtiva ? (
          <View style={styles.rotaAvisoMapa}>
            <Text style={styles.rotaAvisoMapaTexto}>{textoAvisoDestino}</Text>
          </View>
        ) : null}

        <View style={styles.rotaTelemetryPanel}>
          {!pedaladaAtiva ? (
            <View style={styles.rotaResumoApiBox}>
              <Text style={styles.rotaResumoApiTexto}>
                Distância: {distanciaEstimadaKm.toFixed(2)} km | Tempo estimado: {tempoEstimadoFormatado}
              </Text>
              <View style={styles.rotaAcoesLinha}>
                <TouchableOpacity
                  style={[
                    styles.rotaActionButton,
                    styles.rotaActionButtonHistory,
                    styles.rotaBotaoTerco,
                  ]}
                  onPress={() => setSelecionandoDestino(true)}
                >
                  <Text style={styles.rotaActionButtonText}>DESTINO</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.rotaActionButton,
                    styles.rotaActionButtonStart,
                    styles.rotaBotaoTerco,
                    carregandoRota || rotaCalculada ? styles.botaoDesabilitado : null,
                  ]}
                  disabled={carregandoRota || rotaCalculada}
                  onPress={calcularRotaPlanejada}
                >
                  <Text style={styles.rotaActionButtonText}>
                    {carregandoRota ? 'CALCULANDO...' : rotaCalculada ? 'CALCULADO' : 'CALCULAR'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.rotaActionButton,
                    styles.rotaActionButtonHistory,
                    styles.rotaBotaoTerco,
                  ]}
                  onPress={limparRotaPlanejada}
                >
                  <Text style={styles.rotaActionButtonText}>LIMPAR</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
          <IniciarPedalada onPress={iniciarPedalada} pedaladaAtiva={pedaladaAtiva} />
          {!pedaladaAtiva ? (
            <TouchableOpacity
              style={[styles.rotaActionButton, styles.rotaActionButtonHistory, styles.rotaActionButtonSpacing]}
              onPress={() => navigation.navigate('HistoricoPedaladas')}
            >
              <Text style={styles.rotaActionButtonText}>VER HISTÓRICO</Text>
            </TouchableOpacity>
          ) : null}
          <PausarRetomar
            onPausar={onPausarPedalada}
            onRetomar={onRetomarPedalada}
            pedaladaAtiva={pedaladaAtiva}
            pedaladaPausada={pedaladaPausada}
          />
          <FinalizarPedalada
            onPress={onFinalizarPedalada}
            pedaladaAtiva={pedaladaAtiva}
          />
        </View>
      </View>
    );
  }
}
