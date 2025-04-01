import React, { useState, useEffect, useRef } from 'react';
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
  ActivityIndicator,
  Animated
} from 'react-native';
import { fetchMateriels, updateMateriel, deleteMateriel, fetchStats } from '../api/materieelApi';
import PieChartView from './PieChartView';
import { Ionicons } from '@expo/vector-icons';
import { getSocket, initSocket } from '../api/socketService';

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
    return {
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
    return {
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
  const [addFormVisible, setAddFormVisible] = useState<boolean>(false);
  
  // Animation references
  const animatedValues = useRef<{[key: number]: Animated.Value}>({});

  const loadData = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      const [materielData, statsData] = await Promise.all([
        fetchMateriels(),
        fetchStats()
      ]);
      
      // Reset animation values for new data
      animatedValues.current = {};
      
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
    // Initialiser la connexion socket
    const socket = initSocket();
    
    // Charger les données initiales
    loadData();
    
    // Écouter les mises à jour en temps réel
    socket.on('materiels-updated', () => {
      console.log('Mise à jour des matériels reçue');
      loadData();
    });
    
    // Nettoyage à la destruction du composant
    return () => {
      socket.off('materiels-updated');
    };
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
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.etatBon]}>{stats.bon}</Text>
            <Text style={styles.statLabel}>Bon</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.etatMauvais]}>{stats.mauvais}</Text>
            <Text style={styles.statLabel}>Mauvais</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.etatAbime]}>{stats.abime}</Text>
            <Text style={styles.statLabel}>Abîmé</Text>
          </View>
        </View>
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

  // Animation function for each item
  const getItemAnimation = (id: number) => {
    if (!animatedValues.current[id]) {
      animatedValues.current[id] = new Animated.Value(-500); // Start from left (outside screen)
      
      // Start animation with a delay based on item index
      Animated.spring(animatedValues.current[id], {
        toValue: 0,
        friction: 5,
        tension: 20,
        delay: 150 * (id % 20), // Stagger effect, limit to avoid too much delay
        useNativeDriver: true,
      }).start();
    }
    
    return {
      transform: [
        { translateX: animatedValues.current[id] }
      ]
    };
  };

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
          renderItem={({ item, index }) => (
            <Animated.View style={[
              styles.item, 
              getShadowStyle(),
              getItemAnimation(item.id)
            ]}>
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
                  <Ionicons name="pencil" size={16} color="white" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.button, styles.deleteButton]} 
                  onPress={() => handleDelete(item.id)}
                >
                  <Ionicons name="trash" size={16} color="white" />
                </TouchableOpacity>
              </View>
            </Animated.View>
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
      
      {/* Bouton flottant pour ajouter */}
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => setAddFormVisible(true)}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
      
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={[styles.modalView, getModalShadowStyle()]}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 16,
  },
  header: {
    fontSize: 22,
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
    paddingHorizontal: 16,
    paddingBottom: 24,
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
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'column',
    justifyContent: 'center',
    marginLeft: 10,
  },
  button: {
    padding: 10,
    borderRadius: 24,
    marginVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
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
    marginBottom: 10,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    color: '#757575',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 10,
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
    marginBottom: 6,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pickerOption: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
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
    fontSize: 14,
  },
  pickerTextSelected: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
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
    padding: 12,
  },
  saveButton: {
    backgroundColor: '#2196F3',
    flex: 1,
    marginLeft: 8,
    padding: 12,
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
    padding: 12,
    borderRadius: 6,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  addButton: {
    position: 'absolute',
    right: 16, // Position réduite
    bottom: 16, // Position réduite
    width: 48, // Taille réduite
    height: 48, // Taille réduite
    borderRadius: 24, // Rayon réduit
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    ...getModalShadowStyle(),
  },
  closeButton: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 1,
    padding: 5,
  },
});

export default MaterielListView;
