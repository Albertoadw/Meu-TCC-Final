const OPEN_ROUTE_SERVICE_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImRjNDViMjk4YzFlYTQ1YTI5NTU4MmI4ZGIxMTY4YjE3IiwiaCI6Im11cm11cjY0In0=';
const OPEN_ROUTE_SERVICE_URL = 'https://api.openrouteservice.org/v2/directions/cycling-regular/geojson';

export function apiOpenRouteServiceConfigurada() {
  if (!OPEN_ROUTE_SERVICE_API_KEY) {
    return false;
  }

  return true;
}

export async function calcularRotaOpenRouteService(origem, destino) {
  const body = {
    coordinates: [
      [origem.longitude, origem.latitude],
      [destino.longitude, destino.latitude],
    ],
  };

  const resposta = await fetch(OPEN_ROUTE_SERVICE_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
      'Content-Type': 'application/json',
      Authorization: OPEN_ROUTE_SERVICE_API_KEY,
    },
    body: JSON.stringify(body),
  });

  if (!resposta.ok) {
    throw new Error('Falha ao calcular rota na API.');
  }

  const dados = await resposta.json();
  const feature = dados.features && dados.features[0] ? dados.features[0] : null;

  if (!feature || !feature.geometry || !feature.geometry.coordinates) {
    throw new Error('Resposta da API sem geometria valida.');
  }

  const coordenadas = feature.geometry.coordinates.map((coord) => ({
    latitude: coord[1],
    longitude: coord[0],
  }));

  const segmento = feature.properties && feature.properties.segments && feature.properties.segments[0]
    ? feature.properties.segments[0]
    : null;

  return {
    coordenadas,
    distanciaMetros: segmento ? Number(segmento.distance || 0) : 0,
    duracaoSegundos: segmento ? Number(segmento.duration || 0) : 0,
  };
}
