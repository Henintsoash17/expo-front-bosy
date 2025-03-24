import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import MaterielListView from '../../../components/MaterielListView';
import AddMaterielForm from '../../../components/AddMaterielForm';
import { Ionicons } from '@expo/vector-icons';

export default function MaterielScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [formVisible, setFormVisible] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Forcer le rechargement des composants en changeant la clé
    setRefreshKey(prevKey => prevKey + 1);
    setRefreshing(false);
  }, []);

  const handleMaterielAdded = () => {
    // Rafraîchir la liste après l'ajout d'un matériel
    onRefresh();
    // Fermer le formulaire
    setFormVisible(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <MaterielListView 
          key={refreshKey}
          refreshing={refreshing} 
          onRefresh={onRefresh} 
        />
        
        {/* Bouton flottant pour ouvrir le formulaire */}
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setFormVisible(true)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
        
        {/* Modal pour le formulaire d'ajout */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={formVisible}
          onRequestClose={() => setFormVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <AddMaterielForm onMaterielAdded={handleMaterielAdded} />
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setFormVisible(false)}
              >
                <Ionicons name="close" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 0, // Suppression du padding pour utiliser tout l'espace
  },
  addButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 16,
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#F44336',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
