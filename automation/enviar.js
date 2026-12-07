'use strict';
/* Envía por la API oficial de WhatsApp Business los mensajes que corresponden en este momento.
   Se ejecuta cada 10 minutos desde GitHub Actions. Variables: ver AUTOMATIZACION.md */
const admin = require('firebase-admin');
const { plan } = require('./plan');

const TPL = {
  confirmar: process.env.WA_TPL_CONFIRMAR || 'confirmacion_cita',
  dia: process.env.WA_TPL_DIA || 'recordatorio_dia',
  min30: process.env.WA_TPL_30MIN || 'recordatorio_30min',
};
const LANG = process.env.WA_LANG || 'es';
const DRY = process.env.DRY_RUN === '1';

async function enviarWA(item) {
  const r = await fetch(`https://graph.facebook.com/v21.0/${process.env.WA_PHONE_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.WA_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: item.telefono,
      type: 'template',
      template: {
        name: TPL[item.tipo], language: { code: LANG },
        components: [{ type: 'body', parameters: item.params.map((t) => ({ type: 'text', text: String(t) })) }],
      },
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`WhatsApp ${r.status}: ${JSON.stringify(j.error || j)}`);
  return j.messages && j.messages[0] && j.messages[0].id;
}

(async () => {
  for (const v of ['FIREBASE_SERVICE_ACCOUNT', 'WA_TOKEN', 'WA_PHONE_ID']) {
    if (!process.env[v] && !DRY) { console.log(`Falta el secreto ${v}. No se envía nada.`); process.exit(0); }
  }
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  const db = admin.firestore();
  const snap = await db.collection('agenda').doc('main').get();
  if (!snap.exists) { console.log('Aún no hay agenda.'); return; }
  const log = await db.collection('recordatorios').get();
  const enviados = new Set(log.docs.map((d) => d.id));
  const lista = plan(snap.data(), enviados, Date.now());
  console.log(`Pendientes de enviar: ${lista.length}`);
  let fallos = 0;
  for (const item of lista) {
    const ref = db.collection('recordatorios').doc(item.clave);
    try {
      await ref.create({ tipo: item.tipo, estado: 'enviando', en: new Date().toISOString() }); // reserva: evita duplicados
    } catch (e) { console.log(`${item.clave}: ya reservado, se omite`); continue; }
    try {
      if (DRY) { console.log('[DRY]', item.tipo, item.telefono.slice(0, 4) + '…', item.params.join(' | ')); await ref.delete(); continue; }
      const id = await enviarWA(item);
      await ref.set({ tipo: item.tipo, estado: 'enviado', wamid: id || null, en: new Date().toISOString() });
      console.log(`Enviado ${item.tipo} (${item.clave})`);
    } catch (e) {
      fallos++;
      console.error(`Error en ${item.clave}: ${String(e.message).replace(/\d{8,}/g, '***')}`); // los registros de este repositorio son públicos: sin teléfonos
      await ref.delete().catch(() => {}); // se reintenta en la próxima ejecución
    }
  }
  if (fallos) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
