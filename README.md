# Steff Beauty Studio · Agenda de citas

Agenda de citas para un estudio de uñas: calendario, clientes, reagendar, recordatorios por WhatsApp y sincronización con Google Calendar. Es una página estática (un solo `index.html`), gratis de alojar.

Sin configurar nada, funciona **solo en el navegador donde se abre** (los datos quedan en ese dispositivo). Para usarla desde varios dispositivos, con cuenta de Google y con Google Calendar, sigue los pasos de abajo. Todo entra en los planes gratuitos.

## 1. Publicar en GitHub Pages (gratis)

1. En GitHub, abre el repositorio → **Settings → Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
3. En un minuto queda en `https://TU_USUARIO.github.io/steff-beauty-agenda/`.

> En cuentas gratuitas, GitHub Pages necesita que el repositorio sea **público**. Este repositorio no contiene teléfonos, correos ni datos de clientes: los datos viven en Firebase, protegidos por inicio de sesión.

## 2. Guardar las citas en la nube con Firebase (plan Spark, gratis, sin tarjeta)

1. Entra a <https://console.firebase.google.com> y crea un proyecto.
2. **Agregar app → Web** (`</>`). Copia el objeto `firebaseConfig` y pégalo en `config.js` (`apiKey`, `authDomain`, `projectId`, `appId`).
3. **Authentication → Sign-in method →** activa **Google**.
4. **Authentication → Settings → Authorized domains →** agrega `TU_USUARIO.github.io`.
5. **Firestore Database → Create database** (modo producción, la región más cercana).
6. **Firestore → Rules:** pega el contenido de `firestore.rules` cambiando los correos por los de quienes pueden entrar (Stefany y quien administre). Publica.
7. Sube el cambio de `config.js` al repositorio.

Solo las cuentas de Google de esa lista podrán ver o guardar citas. Cualquier otra cuenta ve "no tiene acceso".

## 3. Avisos con Google Calendar

La agenda crea los eventos en el Google Calendar de quien tenga la sesión abierta, con aviso 1 día antes y 30 minutos antes de cada cita (el evento trae enlaces para enviar cada recordatorio por WhatsApp con un toque), y un evento al día anterior con todas las citas de mañana.

1. En <https://console.cloud.google.com> (el mismo proyecto de Firebase) → **APIs y servicios → Biblioteca →** activa **Google Calendar API**.
2. **APIs y servicios → Pantalla de consentimiento de OAuth →** agrega el permiso `.../auth/calendar.events`. Si la app está en modo **Pruebas**, agrega a Stefany en **Usuarios de prueba**.
3. En la agenda: pestaña **Recordatorios → Conectar Google Calendar**. Google mostrará "app no verificada": **Avanzado → Continuar**.

El permiso de Calendar dura aproximadamente una hora por sesión: si aparece **Reconectar**, púlsalo y listo.

## 4. Reservas de las clientas

La página `reservar.html` es el enlace que compartes con tus clientas (por ejemplo en la bio de Instagram). Ahí piden una cita y eligen entre los horarios libres. No ven los datos de nadie más y no pueden cambiar ni borrar citas: cada solicitud aparece en la pestaña **Solicitudes** de la agenda y la aceptas tú. Al aceptarla se crea la cita y se abre WhatsApp para pedir el abono.

Las reglas de `firestore.rules` ya incluyen este permiso (cualquiera puede crear una solicitud, solo las dueñas pueden leerla). Vuelve a pegarlas en Firestore → Reglas.

## 5. En el celular

Abre la dirección en Chrome o Safari y elige **Añadir a la pantalla de inicio**. Los avisos de Google Calendar le llegan por la app de Calendar del celular.

## Archivos

- `index.html`: la aplicación completa.
- `config.js`: configuración de Firebase.
- `firestore.rules`: reglas de acceso a la base de datos.
- `manifest.webmanifest`, `icon.svg`: para instalarla en el celular.
