// Configuração e inicialização do Firebase (SDK v8 - mesmo padrão usado em aula)
import firebase from 'firebase';
import 'firebase/auth';
import 'firebase/firestore';

// Credenciais Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyAXaYVIEEuK2OhEnWPGc4vkpRJy4JpNryg',
  authDomain: 'jogodavelha-98ef4.firebaseapp.com',
  projectId: 'jogodavelha-98ef4',
  storageBucket: 'jogodavelha-98ef4.firebasestorage.app',
  messagingSenderId: '1090887622867',
  appId: '1:1090887622867:web:0464b8733937f8cc8c7426',
  measurementId: 'G-L0YZQM9BFR',
};

// Inicializar Firebase apenas uma vez
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
  // Long polling evita problemas de conexão do Firestore no React Native / Expo Go
  firebase.firestore().settings({ experimentalForceLongPolling: true });
}

export const auth = firebase.auth();
export const db = firebase.firestore();
export const FieldValue = firebase.firestore.FieldValue;
export default firebase;
