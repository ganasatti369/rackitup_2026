'use strict';
require('dotenv').config();

const path = require('node:path');

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length < 16) {
  throw new Error(
    'SESSION_SECRET is missing or too short. Copy .env.example to .env and set a 32-byte random hex string.'
  );
}

const nodeEnv = process.env.NODE_ENV || 'development';

module.exports = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv,
  isProd: nodeEnv === 'production',
  sessionSecret,
  dbFile: process.env.DB_FILE || path.join(__dirname, '..', 'data', 'exampath.db'),
  demoInitialPassword: process.env.DEMO_INITIAL_PASSWORD || '',
  adminInitialPassword: process.env.ADMIN_INITIAL_PASSWORD || '',
  aiBaseUrl: process.env.AI_BASE_URL || 'https://api.prod.adaptionlabs.ai/api/v1',
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'qwen3.5-397b',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || ''
};
