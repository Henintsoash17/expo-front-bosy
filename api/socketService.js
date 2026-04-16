import io from 'socket.io-client';

// Définir l'URL directement ici pour éviter les dépendances circulaires
const BASE_URL = 'http://192.168.43.203:3000';

// Crée une instance singleton du socket
let socket;

export const initSocket = () => {
  if (!socket) {
    console.log('Initialisation du socket avec URL:', BASE_URL);
    try {
      socket = io(BASE_URL);
      
      socket.on('connect', () => {
        console.log('Connecté au serveur socket');
      });
      
      socket.on('disconnect', () => {
        console.log('Déconnecté du serveur socket');
      });
      
      socket.on('error', (error) => {
        console.error('Erreur socket:', error);
      });
    } catch (error) {
      console.error('Erreur lors de l\'initialisation du socket:', error);
    }
  }
  
  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const closeSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
