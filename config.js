// Configuración de Steff Beauty Studio.
// Si "firebase" es null, la agenda funciona solo en el navegador donde se abre (sin cuentas ni Google Calendar).
// Estos valores no son secretos: el acceso lo controlan las reglas de Firestore (ver firestore.rules).
window.STEFF_CONFIG = {
  firebase: {
    apiKey: "AIzaSyCy3xrlTWOrtkSoH3_Ht4Go9mQ2ZkzXo2o",
    authDomain: /(^|\.)web\.app$/.test(location.hostname) ? location.hostname : "steffbeutty.firebaseapp.com",
    projectId: "steffbeutty",
    storageBucket: "steffbeutty.firebasestorage.app",
    messagingSenderId: "821911993422",
    appId: "1:821911993422:web:d5c867a69afc6592dd171f"
  }
};
