import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import MaterielListView from '../../../components/MaterielListView';
import AddMaterielForm from '../../../components/AddMaterielForm';

export default function MaterielScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Forcer le rechargement des composants en changeant la clé
    setRefreshKey(prevKey => prevKey + 1);
    setRefreshing(false);
  }, []);

  const handleMaterielAdded = () => {
    // Rafraîchir la liste après l'ajout d'un matériel
    onRefresh();
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <AddMaterielForm onMaterielAdded={handleMaterielAdded} />
        <MaterielListView 
          key={refreshKey}
          refreshing={refreshing} 
          onRefresh={onRefresh} 
        />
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
    padding: 16,
  },
});
