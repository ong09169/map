const https = require('https');

exports.handler = async function (event) {
  const query = event.queryStringParameters && event.queryStringParameters.query;
  if (!query) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'query parameter is required' }),
    };
  }

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json');
  url.searchParams.set('q', query);
  url.searchParams.set('limit', '1');
  url.searchParams.set('addressdetails', '0');

  const requestOptions = {
    headers: {
      'User-Agent': 'OSM-distance-app/1.0 (+https://yourdomain.example)',
      'Accept-Language': 'ko',
    },
  };

  try {
    const body = await new Promise((resolve, reject) => {
      https.get(url.toString(), requestOptions, (res) => {
        let rawData = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => { rawData += chunk; });
        res.on('end', () => {
          if (res.statusCode !== 200) {
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }
          resolve(rawData);
        });
      }).on('error', reject);
    });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    };
  } catch (error) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'Geocoding service error' }),
    };
  }
};