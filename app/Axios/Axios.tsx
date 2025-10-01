import axios from "axios";

const instance = axios.create({
  baseURL: 'https://a02e1543e2fc.ngrok-free.app/api',
});

export default instance