import axios from 'axios';

try {
  const baseURL = process.env.API_URL || 'http://localhost:4000';
  const { data, status } = await axios.get(baseURL + '/products', { timeout: 8000 });
  console.log('Status:', status);
  console.log('Products:', data);
} catch (error) {
  if (axios.isAxiosError(error)) {
    console.error(error.response?.data?.message || error.message);
  } else {
    throw error;
  }
}
