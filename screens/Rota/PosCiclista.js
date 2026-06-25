import React from 'react';
import MapView, { Marker, Polyline } from 'react-native-maps';
import styles from '../Estilo/styles';

const REGIAO_PADRAO = {
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export default function PosCiclista({
  localizacaoAtual,
  mapaRef,
  pedaladaAtiva,
  origemSelecionada,
  destinoSelecionado,
  rotaCoords,
  rotaPlanejadaCoords,
  onPressMapa,
}) {
  const regiaoInicial = {
    latitude: localizacaoAtual.latitude,
    longitude: localizacaoAtual.longitude,
    latitudeDelta: REGIAO_PADRAO.latitudeDelta,
    longitudeDelta: REGIAO_PADRAO.longitudeDelta,
  };

  let linhaRota = null;
  let linhaRotaPlanejada = null;

  if (rotaCoords.length > 1) {
    linhaRota = (
      <Polyline coordinates={rotaCoords} strokeColor="#0A6CFF" strokeWidth={5} />
    );
  } else {
    linhaRota = null;
  }

  if (rotaPlanejadaCoords && rotaPlanejadaCoords.length > 1) {
    linhaRotaPlanejada = (
      <Polyline coordinates={rotaPlanejadaCoords} strokeColor="#16A34A" strokeWidth={5} />
    );
  }

  return (
    <MapView
      ref={mapaRef}
      style={styles.rotaMap}
      onPress={onPressMapa}
      showsUserLocation
      followsUserLocation={pedaladaAtiva}
      showsCompass={false}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      initialRegion={regiaoInicial}
    >
      <Marker coordinate={origemSelecionada || localizacaoAtual} title="Origem" />
      {destinoSelecionado ? <Marker coordinate={destinoSelecionado} title="Destino" /> : null}
      {linhaRotaPlanejada}
      {linhaRota}
    </MapView>
  );
}

export { REGIAO_PADRAO };
