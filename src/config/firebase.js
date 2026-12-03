// Configuração e inicialização do Firebase (SDK 8 - API "namespaced")
import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/firestore';

// >>> SUBSTITUA pelos dados do SEU projeto no console do Firebase:
// Configurações do projeto -> Seus apps -> App da Web -> firebaseConfig
const firebaseConfig = {
  apiKey: 'SUA_API_KEY',
  authDomain: 'SEU_PROJETO.firebaseapp.com',
  projectId: 'SEU_PROJETO',
  storageBucket: 'SEU_PROJETO.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:0000000000000000',
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
  // Long polling evita problemas de conexão do Firestore no React Native / Expo Go
  firebase.firestore().settings({ experimentalForceLongPolling: true });
}

export const auth = firebase.auth();
export const db = firebase.firestore();
export const FieldValue = firebase.firestore.FieldValue;
export default firebase;
