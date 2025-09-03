// services/axios.js

import axios from "axios";

const baseURL = import.meta.env.VITE_APP_API_URL;

const instance = axios.create({
  baseURL: `${baseURL}`, // Your base URL
  headers: {
    "Content-Type": "application/json",
  },
});


export default instance;
