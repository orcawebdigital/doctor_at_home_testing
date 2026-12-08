'use strict';
const http = require('node:http');
const config = require('./src/config');
const auth = require('./src/services/auth');
const { onRequest } = require('./src/app');

auth.bootstrap();

const server = http.createServer(onRequest);
server.requestTimeout = 30000;
server.headersTimeout = 15000;
server.listen(config.port, () => {
  console.log(`Doctor at Home Delhi running on http://localhost:${config.port}  (${config.isProd ? 'production' : 'development'})`);
  console.log(`Admin panel: http://localhost:${config.port}/admin`);
});

const stop = () => { server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref(); };
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
process.on('unhandledRejection', (e) => console.error('[unhandledRejection]', e));
