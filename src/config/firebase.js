// Configuração e inicialização do Firebase (SDK v8 - mesmo padrão usado em aula)
import firebase from 'firebase';
import 'firebase/auth';
import 'firebase/firestore';

// Credenciais Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyDD1jIuhxiJZgcSqxRCbveOX1FIk7xq6BI',
  authDomain: 'aula-18-11.firebaseapp.com',
  projectId: 'aula-18-11',
  storageBucket: 'aula-18-11.firebasestorage.app',
  messagingSenderId: '930641565544',
  appId: '1:930641565544:web:5e3a7605474e1dc8a668dd',
  measurementId: 'G-4BGXS4WKRX',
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
