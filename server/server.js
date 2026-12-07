import express from 'express';
import { createApp } from './app.js';

// Keep explicit express reference for Vercel Express entrypoint detection.
void express;

const app = createApp({ serveClientDist: false });

export default app;
