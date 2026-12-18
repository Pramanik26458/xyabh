import pino from 'pino';
import { Writable } from 'stream';

let hasPinoPretty = false;
try {
  require.resolve('pino-pretty');
  hasPinoPretty = true;
} catch {
  hasPinoPretty = false;
}

const LEVEL_LABELS: Record<number, { label: string; color: string }> = {
  10: { label: 'TRACE', color: '\x1b[90m' },
  20: { label: 'DEBUG', color: '\x1b[36m' },
  30: { label: 'INFO ', color: '\x1b[32m' },
  40: { label: 'WARN ', color: '\x1b[33m' },
  50: { label: 'ERROR', color: '\x1b[31m' },
  60: { label: 'FATAL', color: '\x1b[35m' },
};

const cleanDevStream = new Writable({
  write(chunk, _encoding, callback) {
    try {
      const parsed = JSON.parse(chunk.toString());
      const time = new Date(parsed.time || Date.now()).toLocaleTimeString([], {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const meta = LEVEL_LABELS[parsed.level] || { label: 'INFO ', color: '\x1b[32m' };
      const reset = '\x1b[0m';
      const dim = '\x1b[90m';

      // Format HTTP request logs cleanly if present
      if (parsed.req && parsed.res) {
        const method = parsed.req.method || 'HTTP';
        const url = parsed.req.url || '';
        const status = parsed.res.statusCode || '';
        const ms = parsed.responseTime ? `${Math.round(parsed.responseTime)}ms` : '';
        process.stdout.write(
          `${dim}[${time}]${reset} ${meta.color}${meta.label}${reset} ${method} ${url} -> ${status} ${dim}${ms}${reset}\n`
        );
      } else {
        const msg = parsed.msg || '';
        const errInfo = parsed.err?.message || (typeof parsed.err === 'string' ? parsed.err : '');
        const suffix = errInfo ? ` ${dim}(${errInfo})${reset}` : '';
        process.stdout.write(`${dim}[${time}]${reset} ${meta.color}${meta.label}${reset} ${msg}${suffix}\n`);
      }
    } catch {
      process.stdout.write(chunk);
    }
    callback();
  },
});

const isDev = (process.env.NODE_ENV || 'development') === 'development';

export const logger = pino(
  {
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
    transport:
      isDev && hasPinoPretty
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
  },
  isDev && !hasPinoPretty ? cleanDevStream : undefined
);
