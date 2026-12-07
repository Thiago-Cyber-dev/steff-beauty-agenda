# Mensajes automáticos de WhatsApp

Con esto, las clientas reciben **solas**, desde el WhatsApp Business del estudio, sin que nadie toque un botón:

1. **Aviso de abono**: cuando Stefany acepta una solicitud de la página de reservas.
2. **Un día antes**: a la hora que elijas en la pestaña *Recordatorios* (por defecto 10:00 a. m.).
3. **Poco antes de la cita**: el mismo día, cuando faltan menos de 40 minutos.

Ningún mensaje incluye el saldo pendiente.

## Cómo funciona

Cada 10 minutos, GitHub Actions (gratis en repositorios públicos) ejecuta `automation/enviar.js`. El programa lee la agenda en Firebase, decide qué mensajes tocan y los envía con la API oficial de WhatsApp Business (Cloud API). Cada envío queda anotado en la colección `recordatorios` para no repetirlo.

Los mensajes los entrega Meta con **plantillas aprobadas**: WhatsApp no permite que un negocio escriba primero con texto libre.

## Qué cuesta

- GitHub y Firebase: gratis para este uso.
- Meta cobra por cada mensaje de plantilla enviado a las clientas. El precio depende del país y de la categoría (estas plantillas son de *Utilidad*) y Meta lo cambia con frecuencia: consulta la tabla vigente para Colombia en la documentación de precios de WhatsApp Business Platform antes de activar.

## Configuración (se hace una sola vez, ~1 hora más la espera de aprobación)

### A. WhatsApp Business Platform (Meta)

1. Entra a <https://developers.facebook.com> con la cuenta de Facebook de Stefany → **Mis apps → Crear app → tipo "Empresa"** → agrega el producto **WhatsApp**.
2. Conecta el número del estudio. Ojo: un número normalmente no puede estar a la vez en la app de WhatsApp y en la API. Meta ofrece, en algunos países, *coexistencia* para seguir usando la app WhatsApp Business con el mismo número; el panel te indica qué opciones tienes. Si la migración deja el número fuera de la app, las respuestas de las clientas se leen desde el buzón de WhatsApp Manager.
3. En **WhatsApp Manager → Plantillas de mensajes**, crea estas tres plantillas, categoría **Utilidad**, idioma **Español (es)**, con estos nombres y textos exactos:

   **`confirmacion_cita`**
   ```
   Hola {{1}} 🎀, recibimos tu solicitud de cita en Steff Beauty Studio: {{2}}, el {{3}} a las {{4}}. Para confirmarla se pide un abono de {{5}}, que se descuenta del valor del servicio. Cuando lo recibamos, queda confirmada.
   ```
   **`recordatorio_dia`**
   ```
   Hola {{1}}, te escribimos de Steff Beauty Studio 🎀. Te recordamos tu cita de mañana, {{2}}, a las {{3}} ({{4}}) en Vista Hermosa, studio privado. Si necesitas cambiarla, respóndenos por aquí.
   ```
   **`recordatorio_30min`**
   ```
   Hola {{1}} 🎀, tu cita de {{2}} en Steff Beauty Studio es hoy a las {{3}}. Te esperamos en Vista Hermosa, studio privado.
   ```
   Cuando Meta marque las tres como **Aprobadas**, sigue.
4. Token que no vence: **Configuración del negocio → Usuarios → Usuarios del sistema → Agregar** (rol Administrador) → asígnale la app y la cuenta de WhatsApp → **Generar token** con los permisos `whatsapp_business_messaging` y `whatsapp_business_management`. Guárdalo: es el `WA_TOKEN`.
5. En **WhatsApp → Configuración de la API**, copia el **Identificador del número de teléfono**: es el `WA_PHONE_ID`.

### B. Llave de Firebase

Firebase → ⚙ **Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada**. Se descarga un archivo `.json`: es el `FIREBASE_SERVICE_ACCOUNT`.

### C. Secretos en GitHub

Repositorio → **Settings → Secrets and variables → Actions → New repository secret**. Crea tres:

| Nombre | Valor |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | el contenido completo del archivo `.json` |
| `WA_TOKEN` | el token del paso A.4 |
| `WA_PHONE_ID` | el identificador del paso A.5 |

Nunca pegues estos valores en un archivo del repositorio ni en un chat: el repositorio es público.

Si pusiste otros nombres a las plantillas, crea variables de entorno `WA_TPL_CONFIRMAR`, `WA_TPL_DIA` y `WA_TPL_30MIN` en el archivo `.github/workflows/recordatorios.yml`.

### D. Probar

1. Repositorio → **Actions → Recordatorios por WhatsApp → Run workflow**. Debe terminar en verde y decir "Pendientes de enviar: 0" (o los que correspondan).
2. En la app de Stefany, pestaña **Recordatorios**, activa **Envío automático por WhatsApp**. El programa no envía nada mientras ese interruptor esté apagado.
3. Haz una solicitud de prueba desde la página de reservas con tu propio número, acéptala y espera hasta 10 minutos.

## Límites que conviene saber

- GitHub puede retrasar las ejecuciones programadas unos minutos en horas de mucho tráfico. El aviso de "poco antes" llega entre ~40 y ~30 minutos antes de la cita, no exacto.
- GitHub desactiva las ejecuciones programadas de repositorios sin actividad durante 60 días. Si pasa, entra a *Actions* y vuelve a activarlas.
- Solo se escribe a citas *pendientes* o *confirmadas*, con teléfono válido, y no a las de ejemplo.
- Si WhatsApp rechaza un envío (por ejemplo un número que no tiene WhatsApp), se reintenta en la siguiente ejecución mientras la cita siga vigente.
- Los registros de GitHub Actions de un repositorio público son públicos. El programa no imprime nombres ni teléfonos.
