import axios from 'axios';
// Importez getSocket après avoir défini vos fonctions pour éviter les cycles
import { getSocket } from './socketService';

// Exportez cette constante
export const API_URL = 'http://192.168.43.203:3000/api';

// Fonction utilitaire pour notifier les autres clients
const notifyUpdate = () => {
  try {
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('client-update');
    }
  } catch (error) {
    console.error('Erreur lors de la notification:', error);
  }
};

export const fetchMateriels = async () => {
  try {
    const response = await axios.get(`${API_URL}/materiels`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des matériels:', error);
    throw error;
  }
};

export const fetchStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/stats`);
    notifyUpdate();
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    throw error;
  }
};

export const addMateriel = async (materiel) => {
  try {
    const response = await axios.post(`${API_URL}/materiels`, materiel);
    notifyUpdate();
    return response.data;
  } catch (error) {
    console.error('Erreur lors de l\'ajout du matériel:', error);
    throw error;
  }
};

export const updateMateriel = async (id, materiel) => {
  try {
    const response = await axios.put(`${API_URL}/materiels/${id}`, materiel);
    notifyUpdate();
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la mise à jour du matériel:', error);
    throw error;
  }
};

export const deleteMateriel = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/materiels/${id}`);
    notifyUpdate();
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la suppression du matériel:', error);
    throw error;
  }
};
