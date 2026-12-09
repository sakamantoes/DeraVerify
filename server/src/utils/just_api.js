import axios from "axios";
import { env } from "../config/constant.js";

export const assertJustVerifyBoostConfigured = () => {
  if (!env.justVerifyBoostApiKey) {
    throw new Error(
      "JustVerifyBoost API key is missing; configure JUSTVERIFYBOOST_API_KEY or JUST_VERIFIED_API_KEY",
    );
  }
};

const just_verified_api = axios.create({
  baseURL: env.justVerifyBoostBaseUrl,
  headers: {
    ...(env.justVerifyBoostApiKey
      ? { Authorization: `Bearer ${env.justVerifyBoostApiKey}` }
      : {}),
    "Content-Type": "application/json",
  },
  timeout: 15_000,
});

just_verified_api.interceptors.request.use((config) => {
  assertJustVerifyBoostConfigured();
  return config;
});

export default just_verified_api;