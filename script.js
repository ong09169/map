const form = document.getElementById('route-form');
const originInput = document.getElementById('origin');
const destinationInput = document.getElementById('destination');
const message = document.getElementById('message');
const resultSection = document.getElementById('result');
const originName = document.getElementById('origin-name');
const destinationName = document.getElementById('destination-name');
const distanceValue = document.getElementById('distance-value');
const mapLink = document.getElementById('map-link');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage();
  resultSection.classList.add('hidden');

  const originText = originInput.value.trim();
  const destinationText = destinationInput.value.trim();

  if (!originText || !destinationText) {
    showMessage('출발지와 도착지를 모두 입력해주세요.');
    return;
  }

  try {
    const [origin, destination] = await Promise.all([
      geocodePlace(originText),
      geocodePlace(destinationText),
    ]);

    originName.textContent = origin.display_name;
    destinationName.textContent = destination.display_name;

    const distanceKm = calculateDistance(
      origin.lat,
      origin.lon,
      destination.lat,
      destination.lon
    );

    distanceValue.textContent = `${distanceKm.toFixed(2)} km`;
    mapLink.href = buildOsmDirectionsUrl(origin, destination);
    resultSection.classList.remove('hidden');
  } catch (error) {
    showMessage(error.message || '위치를 찾을 수 없습니다. 정확한 명칭으로 다시 시도해주세요.');
  }
});

async function geocodePlace(query) {
  const url = new URL('/api/geocode', window.location.origin);
  url.searchParams.set('query', query);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error('검색 결과를 불러오는 중 오류가 발생했습니다.');
  }

  const results = await response.json();
  if (!results || !results.length) {
    throw new Error(`'${query}'에 대한 검색 결과를 찾을 수 없습니다.`);
  }

  return {
    display_name: results[0].display_name,
    lat: parseFloat(results[0].lat),
    lon: parseFloat(results[0].lon),
  };
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function buildOsmDirectionsUrl(origin, destination) {
  const originCoord = `${origin.lat},${origin.lon}`;
  const destinationCoord = `${destination.lat},${destination.lon}`;
  return `https://www.openstreetmap.org/directions?engine=osrm_car&route=${originCoord};${destinationCoord}`;
}

function showMessage(text) {
  message.textContent = text;
}

function clearMessage() {
  message.textContent = '';
}
