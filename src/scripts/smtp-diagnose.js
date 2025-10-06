/**
 * Usage (CMD on Windows, from project ROOT):
 *   set "DOTENV_CONFIG_PATH=.env"
 *   node -r dotenv/config src\scripts\smtp-diagnose.mjs --to ammar.m.harbi@gmail.com
 *
 * Usage (PowerShell from project ROOT):
 *   $env:DOTENV_CONFIG_PATH = ".\.env"
 *   node -r dotenv/config src\scripts\smtp-diagnose.mjs --to ammar.m.harbi@gmail.com
 */
import net from 'node:net';
import tls from 'node:tls';
import nodemailer from 'nodemailer';

const bool = (v, def='true') => String(v ?? def).toLowerCase() === 'true';
const arg  = (name, def) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i+1] : def; };
const red  = s => s ? s.slice(0,3) + '…' + s.slice(-3) : s;

const host = process.env.SMTP_HOST || 'smtp.gmail.com';
const secureDefault = bool(process.env.SMTP_SECURE, 'true');
const portFromEnv = Number(process.env.SMTP_PORT || (secureDefault ? 465 : 587));
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const from = process.env.MAIL_FROM || user;
const to   = arg('--to', user);

console.log('--- ENV SNAPSHOT ---');
console.log('HOST   =', host);
console.log('PORT   =', portFromEnv);
console.log('SECURE =', secureDefault);
console.log('USER   =', user);
console.log('PASS   =', red(pass));
console.log('FROM   =', from);
console.log('TO     =', to);
console.log('---------------------');

async function tcpTest(port, useTls) {
  return new Promise((resolve) => {
    const timeoutMs = 7000;
    let sock;
    const onError = (e) => resolve({ ok:false, port, useTls, error: e?.message || String(e) });
    const onTimeout = () => { sock?.destroy(); resolve({ ok:false, port, useTls, error: 'timeout' }); };
    if (useTls) {
      sock = tls.connect({ host, port, servername: host, rejectUnauthorized: true }, () => {
        sock.end(); resolve({ ok:true, port, useTls });
      });
    } else {
      sock = net.connect({ host, port }, () => { sock.end(); resolve({ ok:true, port, useTls }); });
    }
    sock.setTimeout(timeoutMs);
    sock.on('error', onError);
    sock.on('timeout', onTimeout);
  });
}

function mkTransport(p, s) {
  return nodemailer.createTransport({
    host,
    port: p,
    secure: s,             // true = 465 (TLS) / false = 587 (STARTTLS)
    auth: user ? { user, pass } : undefined,
    logger: true,
    debug: true,
  });
}

async function trySendWith(p, s) {
  const tx = mkTransport(p, s);
  console.log(`\n[TRY] verify on ${host}:${p} secure=${s}`);
  await tx.verify();
  console.log(`[OK] verify on ${p}`);
  const info = await tx.sendMail({
    from, to,
    subject: `SMTP diagnose test (${host}:${p}, secure=${s})`,
    text: 'This is a test from smtp-diagnose.mjs',
  });
  console.log('[SENT]', info.messageId);
  return { ok:true, port:p, secure:s, id: info.messageId };
}

(async () => {
  const tests = [
    await tcpTest(465, true),
    await tcpTest(587, false),
  ];
  console.log('TCP TESTS:', tests);

  try {
    // 1) جرّب إعداداتك من .env أولاً
    try {
      const res = await trySendWith(portFromEnv, secureDefault);
      console.log('\nRESULT:', res);
      process.exit(0);
    } catch (e1) {
      console.warn('[WARN] First attempt failed:', e1?.message || e1);
      // 2) لو فشل، جرّب 465 ثم 587
      try {
        const res465 = await trySendWith(465, true);
        console.log('\nRESULT:', res465);
        process.exit(0);
      } catch (e465) {
        console.warn('[WARN] 465 failed:', e465?.message || e465);
        try {
          const res587 = await trySendWith(587, false);
          console.log('\nRESULT:', res587);
          process.exit(0);
        } catch (e587) {
          console.error('[FAIL] Both 465 & 587 failed.');
          console.error('  465 error:', e465?.message || e465);
          console.error('  587 error:', e587?.message || e587);
          process.exit(2);
        }
      }
    }
  } catch (e) {
    console.error('[UNEXPECTED]', e?.message || e);
    process.exit(1);
  }
})();
