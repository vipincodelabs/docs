import axios from 'axios';

const api = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:4000',
  timeout: 8000,
});

const requestId = api.interceptors.request.use((config) => {
  console.log('1. Before sending:', config.method?.toUpperCase(), config.url);
  config.headers.set('X-Learning-Client', 'axios-guide');
  return config;
});

const responseId = api.interceptors.response.use(
  (response) => {
    console.log('2. Response arrived:', response.status);
    return response;
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      console.log('2. Request failed:', error.response?.status || error.code);
    }
    return Promise.reject(error);
  }
);

try {
  const response = await api.get('/products');
  console.log('3. Calling code received:', response.data[0].name);

  try {
    await api.get('/products/999');
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      console.log('3. Calling code handled: product not found');
    } else {
      throw error;
    }
  }
} catch (error) {
  if (axios.isAxiosError(error)) console.error('Example could not finish:', error.message);
  else throw error;
  process.exitCode = 1;
} finally {
  api.interceptors.request.eject(requestId);
  api.interceptors.response.eject(responseId);
}
