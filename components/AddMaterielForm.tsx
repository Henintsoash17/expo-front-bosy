import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { addMateriel } from '../api/materieelApi';

const AddMaterielForm = ({ onMaterielAdded }: { onMaterielAdded?: () => void }) => {
  const [design, setDesign] = useState('');
  const [etat, setEtat] = useState('Bon');
  const [quantite, setQuantite] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!design || !quantite) {
      Alert.alert('Erreur', 'Tous les champs sont obligatoires');
      return;
    }

    if (isNaN(parseInt(quantite)) || parseInt(quantite) <= 0) {
      Alert.alert('Erreur', 'La quantité doit être un nombre positif');
      return;
    }

    try {
      setLoading(true);
      await addMateriel({
        design,
        etat,
        quantite: parseInt(quantite),
      });
      
      // Réinitialiser le formulaire
      setDesign('');
      setEtat('Bon');
      setQuantite('');
      
      // Notifier le parent que l'ajout a réussi
      if (onMaterielAdded) {
        onMaterielAdded();
      }
      
      Alert.alert('Succès', 'Matériel ajouté avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ajouter le matériel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ajouter un nouveau matériel</Text>
      
      <Text style={styles.label}>Désignation</Text>
      <TextInput
        style={styles.input}
        value={design}
        onChangeText={setDesign}
        placeholder="Désignation du matériel"
      />
      
      <Text style={styles.label}>État</Text>
      <View style={styles.pickerContainer}>
        {['Bon', 'Mauvais', 'Abimé'].map(option => (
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
      
      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Ajout en cours...' : 'Ajouter le matériel'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 16,
    marginVertical: 16,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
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
  button: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default AddMaterielForm;
