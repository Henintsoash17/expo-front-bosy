import React from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { PieChart } from 'react-native-chart-kit';

const PieChartView = ({ stats }: { stats: { bon: number; mauvais: number; abime: number } }) => {
  const screenWidth = Dimensions.get('window').width - 32;
  
  // Préparation des données pour le camembert
  const chartData = [
    {
      name: 'Bon',
      population: stats.bon || 0,
      color: '#4CAF50',
      legendFontColor: '#7F7F7F',
      legendFontSize: 15,
    },
    {
      name: 'Mauvais',
      population: stats.mauvais || 0,
      color: '#F44336',
      legendFontColor: '#7F7F7F',
      legendFontSize: 15,
    },
    {
      name: 'Abimé',
      population: stats.abime || 0,
      color: '#FF9800',
      legendFontColor: '#7F7F7F',
      legendFontSize: 15,
    },
  ];

  // Si tous les états sont à 0, afficher un message
  if (stats.bon === 0 && stats.mauvais === 0 && stats.abime === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>État des matériels</Text>
        <Text style={styles.noData}>Aucune donnée disponible</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>État des matériels</Text>
      <PieChart
        data={chartData}
        width={screenWidth}
        height={220}
        chartConfig={{
          backgroundColor: '#ffffff',
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          style: {
            borderRadius: 16,
          },
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  noData: {
    textAlign: 'center',
    fontSize: 16,
    marginVertical: 20,
    color: '#666',
  },
});

export default PieChartView;
