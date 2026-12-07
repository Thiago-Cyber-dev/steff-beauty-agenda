'use strict';
/* Decide qué mensajes toca enviar. Función pura: no toca la red, se puede probar sin credenciales. */
const TZ_OFFSET_H = 5; // Bogotá es UTC-5 todo el año

function digitsOf(t) {
  let d = String(t || '').replace(/\D/g, '');
  if (d.length === 10 && d[0] === '3') d = '57' + d;
  return d;
}
function startMs(c) {
  const [y, m, d] = c.fecha.split('-').map(Number);
  const [hh, mm] = c.hora.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh + TZ_OFFSET_H, mm);
}
function bogotaYmd(ms) { return new Date(ms - TZ_OFFSET_H * 3600e3).toISOString().slice(0, 10); }
function addDays(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fechaLarga(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return `${DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d} de ${MESES[m - 1]}`;
}
function hora12(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}
function money(n) { return '$' + Math.round(n).toLocaleString('es-CO'); }

/**
 * state: contenido de agenda/main. enviados: Set de claves "citaId_tipo" ya enviadas. nowMs: Date.now().
 * Devuelve [{clave, tipo, telefono, params:[...]}]
 */
function plan(state, enviados, nowMs) {
  const cfg = state.config || {};
  if (cfg.autoWA !== true) return [];
  const horaDia = /^\d{2}:\d{2}$/.test(cfg.recordatorioHora || '') ? cfg.recordatorioHora : '10:00';
  const clientes = new Map((state.clientes || []).map((c) => [c.id, c]));
  const hoy = bogotaYmd(nowMs);
  const out = [];
  for (const c of state.citas || []) {
    if (c.ejemplo || !c.fecha || !c.hora) continue;
    if (c.estado !== 'pendiente' && c.estado !== 'confirmada') continue;
    const cl = clientes.get(c.clienteId);
    const tel = digitsOf(cl && cl.telefono);
    if (tel.length < 10) continue;
    const inicio = startMs(c);
    if (inicio <= nowMs) continue;
    const nombre = String(cl.nombre || '').trim().split(/\s+/)[0] || 'hola';
    const fecha = fechaLarga(c.fecha), hora = hora12(c.hora);
    const add = (tipo, params) => {
      const clave = `${c.id}_${tipo}`;
      if (!enviados.has(clave)) out.push({ clave, tipo, telefono: tel, params });
    };
    // Aviso de que la solicitud web fue aceptada y falta el abono.
    const reciente = c.creada && nowMs - Date.parse(c.creada) < 48 * 3600e3;
    if (c.origen === 'web' && c.estado === 'pendiente' && !c.abonoOk && reciente) {
      add('confirmar', [nombre, c.servicio, fecha, hora, money(c.abono === undefined ? 20000 : c.abono)]);
    }
    // Un día antes, desde la hora configurada del día anterior.
    const desde = startMs({ fecha: addDays(c.fecha, -1), hora: horaDia });
    if (c.fecha > hoy && nowMs >= desde) add('dia', [nombre, fecha, hora, c.servicio]);
    // Hoy, cuando falta menos de 40 minutos.
    if (c.fecha === hoy && inicio - nowMs <= 40 * 60e3) add('min30', [nombre, c.servicio, hora]);
  }
  return out;
}
module.exports = { plan, digitsOf, startMs, fechaLarga, hora12 };
