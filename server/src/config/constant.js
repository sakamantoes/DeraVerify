import { config } from "dotenv";
config();

export const env = {
  port: process.env.PORT,
  jwtSecret: process.env.JWT_SECRET,
  mongodb_url: process.env.MONGODB_URL,
  google_client_id: process.env.GOOGLE_CLIENT_ID,
  google_client_secret: process.env.GOOGLE_CLIENT_SECRET,
  nodeApiKey: process.env.NODEOTP_API_KEY,
  // squad_api_key: process.env.SQUAD_API_KEY,
  // squad_api_secret: process.env.SQUAD_API_SECRET,
  daisy_api_key: process.env.DAISY_API_KEY,
  smsBowerApiKey: process.env.SMSBOWER_API_KEY,
  smsBowerBaseUrl: process.env.SMSBOWER_BASE_URL,
  sms_bower_api_key: process.env.SMS_BOWER_API_KEY,
  sms_bower_user_id: process.env.SMS_BOWER_USER_ID,
  node_env: process.env.NODE_ENV,
  resend_api: process.env.RESEND_API_KEY,
  client_url: process.env.CLIENT_URL,
  sms_pool_api_key: process.env.SMS_POOL_API_KEY,
  quest_api_secret: process.env.QUEST_API_SECRET,
  internal_api_secret: process.env.INTERNAL_API_SECRET,
  ctex_api_key: process.env.CTEX_API_KEY,
  ctex_webhook_secret: process.env.CTEX_WEBHOOK_SECRET,
  ctex_base_url:
    process.env.CTEX_BASE_URL ||
    process.env.ctex_base_url ||
    process.env.CTEX_API_BASE_URL ||
    process.env.ctex_api_base ||
    "https://api.ctex.online/api/v1",
  frontend_url: process.env.FRONTEND_URL,
  just_verified_api_key:
    process.env.JUSTVERIFYBOOST_API_KEY || process.env.JUSTVERIFYBOOST_API_KEY,
  just_verified_webhook_secret: process.env.JUST_VERIFIED_WEBHOOK_SECRET,
  justVerifyBoostBaseUrl:
    process.env.JUSTVERIFYBOOST_BASE_URL ||
    "https://server.justverifyboost.com/api/v2",
};
