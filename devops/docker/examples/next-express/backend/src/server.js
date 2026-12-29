import express from 'express';

const app = express();
const port = Number(process.env.PORT || 4000);
const version = process.env.APP_VERSION || 'local';
app.disable('x-powered-by');
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    console.log(JSON.stringify({ method: req.method, path: req.path, status: res.statusCode, ms: Date.now() - started }));
  });
  next();
});
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'express', version }));
app.get('/api/message', (_req, res) => res.json({ message: 'Hello from Express, through Next.js!', service: 'express', version }));

const server = app.listen(port, '0.0.0.0', (error) => {
  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log(JSON.stringify({ event: 'listening', port, version }));
});

let stopping = false;
function stop(signal) {
  if (stopping) return;
  stopping = true;
  console.log(JSON.stringify({ event: 'stopping', signal }));
  const deadline = setTimeout(() => process.exit(1), 25000);
  deadline.unref();
  server.close((error) => {
    clearTimeout(deadline);
    process.exit(error ? 1 : 0);
  });
}
process.on('SIGTERM', () => stop('SIGTERM'));
process.on('SIGINT', () => stop('SIGINT'));
