import axios from 'axios';

// Remplacez cette URL par l'adresse IP de votre serveur backend
const API_URL = 'http://192.168.88.237:3000/api';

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
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    throw error;
  }
};

export const addMateriel = async (materiel) => {
  try {
    const response = await axios.post(`${API_URL}/materiels`, materiel);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de l\'ajout du matériel:', error);
    throw error;
  }
};

export const updateMateriel = async (id, materiel) => {
  try {
    const response = await axios.put(`${API_URL}/materiels/${id}`, materiel);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la mise à jour du matériel:', error);
    throw error;
  }
};

export const deleteMateriel = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/materiels/${id}`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la suppression du matériel:', error);
    throw error;
  }
};
