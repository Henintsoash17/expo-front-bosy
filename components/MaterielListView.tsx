import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  Modal,
  TextInput,
  RefreshControl,
  Platform,
  ActivityIndicator
} from 'react-native';
import { fetchMateriels, updateMateriel, deleteMateriel, fetchStats } from '../api/materieelApi';
import PieChartView from './PieChartView';

interface Materiel {
  id: number;
  design: string;
  etat: string;
  quantite: number;
}

interface Stats {
  total: number;
  bon: number;
  mauvais: number;
  abime: number;
}

interface MaterielListViewProps {
  refreshing?: boolean;
  onRefresh?: () => void;
}

// Définir des styles spécifiques à la plateforme sans utiliser Platform.select
const getShadowStyle = () => {
  if (Platform.OS === 'ios') {
    return {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
    };
  } else if (Platform.OS === 'android') {
    return {
      elevation: 2,
    };
  } else {
    // Web
    return {
      // Ne pas utiliser boxShadow directement
      // Utiliser des propriétés CSS standard
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
    };
  }
};

const getModalShadowStyle = () => {
  if (Platform.OS === 'ios') {
    return {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    };
  } else if (Platform.OS === 'android') {
    return {
      elevation: 5,
    };
  } else {
    // Web
    return {
      // Ne pas utiliser boxShadow directement
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    };
  }
};

const MaterielListView: React.FC<MaterielListViewProps> = ({ refreshing: externalRefreshing, onRefresh: externalOnRefresh }) => {
  const [materiels, setMateriels] = useState<Materiel[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, bon: 0, mauvais: 0, abime: 0 });
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [currentMateriel, setCurrentMateriel] = useState<Materiel | null>(null);
  const [design, setDesign] = useState<string>('');
  const [etat, setEtat] = useState<string>('Bon');
  const [quantite, setQuantite] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      const [materielData, statsData] = await Promise.all([
        fetchMateriels(),
        fetchStats()
      ]);
      
      setMateriels(materielData);
      setStats(statsData);
    } catch (err) {
      console.error('Erreur de chargement:', err);
      setError('Impossible de charger les données. Veuillez vérifier votre connexion et réessayer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEdit = (item: Materiel): void => {
    setCurrentMateriel({
      id: item.id,
      design: item.design,
      etat: item.etat,
      quantite: item.quantite
    });
    setDesign(item.design);
    setEtat(item.etat);
    setQuantite(item.quantite.toString());
    setModalVisible(true);
  };

  const handleDelete = (id: number): void => {
    Alert.alert(
      'Confirmation',
      'Êtes-vous sûr de vouloir supprimer ce matériel ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMateriel(id);
              loadData();
              Alert.alert('Succès', 'Matériel supprimé avec succès');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer le matériel');
            }
          }
        }
      ]
    );
  };

  const handleUpdate = async (): Promise<void> => {
    if (!design || !etat || !quantite || !currentMateriel) {
      Alert.alert('Erreur', 'Tous les champs sont obligatoires');
      return;
    }

    try {
      await updateMateriel(currentMateriel.id, {
        design,
        etat,
        quantite: parseInt(quantite)
      });
      setModalVisible(false);
      loadData();
      Alert.alert('Succès', 'Matériel mis à jour avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de mettre à jour le matériel');
    }
  };

  const getEtatStyle = (etat: string): object => {
    switch (etat) {
      case 'Bon':
        return styles.etatBon;
      case 'Mauvais':
        return styles.etatMauvais;
      case 'Abimé':
        return styles.etatAbime;
      default:
        return {};
    }
  };

  const refreshing = externalRefreshing !== undefined ? externalRefreshing : loading;
  const onRefresh = externalOnRefresh || loadData;

  const ListHeader = () => (
    <Text style={styles.header}>Liste des Matériels</Text>
  );

  const ListFooter = () => (
    <>
      <View style={[styles.statsContainer, getShadowStyle()]}>
        <Text style={styles.statsHeader}>Statistiques</Text>
        <Text style={styles.statsText}>Quantité totale: {stats.total}</Text>
        <Text style={styles.statsText}>
          Matériels en bon état: <Text style={styles.etatBon}>{stats.bon}</Text>
        </Text>
        <Text style={styles.statsText}>
          Matériels en mauvais état: <Text style={styles.etatMauvais}>{stats.mauvais}</Text>
        </Text>
        <Text style={styles.statsText}>
          Matériels abimés: <Text style={styles.etatAbime}>{stats.abime}</Text>
        </Text>
      </View>
      
      <PieChartView stats={stats} />
    </>
  );

  const EmptyListComponent = () => (
    !loading ? (
      <Text style={styles.emptyText}>
        Aucun matériel trouvé. Ajoutez-en un nouveau.
      </Text>
    ) : null
  );

  if (error && !loading) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadData}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading && !externalRefreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loading}>Chargement...</Text>
        </View>
      ) : (
        <FlatList
          data={materiels}
          renderItem={({ item }) => (
            <View style={[styles.item, getShadowStyle()]}>
              <View style={styles.itemContent}>
                <Text style={styles.title}>{item.design}</Text>
                <Text>État: <Text style={getEtatStyle(item.etat)}>{item.etat}</Text></Text>
                <Text>Quantité: {item.quantite}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity 
                  style={[styles.button, styles.editButton]} 
                  onPress={() => handleEdit(item)}
                >
                  <Text style={styles.buttonText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.button, styles.deleteButton]} 
                  onPress={() => handleDelete(item.id)}
                >
                  <Text style={styles.buttonText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          keyExtractor={(item) => item.id.toString()}
          style={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={ListHeader}
          ListFooterComponent={materiels.length > 0 ? ListFooter : null}
          contentContainerStyle={[
            styles.listContent,
            materiels.length === 0 && styles.emptyList
          ]}
          ListEmptyComponent={EmptyListComponent}
        />
      )}
      
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={[styles.modalView, getModalShadowStyle()]}>
            <Text style={styles.modalTitle}>Modifier le matériel</Text>
            
            <Text style={styles.label}>Désignation</Text>
            <TextInput
              style={styles.input}
              value={design}
              onChangeText={setDesign}
              placeholder="Désignation"
            />
            
            <Text style={styles.label}>État</Text>
            <View style={styles.pickerContainer}>
              {['Bon', 'Mauvais', 'Abimé'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.pickerOption,
                    etat === option && styles.pickerOptionSelected
                  ]}
                  onPress={() => setEtat(option)}
                >
                  <Text style={etat === option ? styles.pickerTextSelected : styles.pickerText}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <Text style={styles.label}>Quantité</Text>
            <TextInput
              style={styles.input}
              value={quantite}
              onChangeText={setQuantite}
              placeholder="Quantité"
              keyboardType="numeric"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleUpdate}
              >
                <Text style={styles.buttonText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loading: {
    textAlign: 'center',
    marginTop: 10,
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
  item: {
    backgroundColor: 'white',
    padding: 16,
    marginVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemContent: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  button: {
    padding: 8,
    borderRadius: 4,
    marginVertical: 4,
    alignItems: 'center',
    minWidth: 80,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  etatBon: {
    color: 'green',
    fontWeight: 'bold',
  },
  etatMauvais: {
    color: 'red',
    fontWeight: 'bold',
  },
  etatAbime: {
    color: 'orange',
    fontWeight: 'bold',
  },
  statsContainer: {
    backgroundColor: 'white',
    padding: 16,
    marginVertical: 16,
    borderRadius: 8,
  },
  statsHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statsText: {
    fontSize: 16,
    marginVertical: 4,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 4,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 8,
    marginBottom: 16,
    fontSize: 16,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pickerOption: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  pickerOptionSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  pickerText: {
    color: '#333',
  },
  pickerTextSelected: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  cancelButton: {
    backgroundColor: '#9E9E9E',
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: '#2196F3',
    flex: 1,
    marginLeft: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 4,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default MaterielListView;
