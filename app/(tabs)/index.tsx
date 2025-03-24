import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { Link } from "expo-router";
import { useColorScheme } from "../../hooks/useColorScheme";
import { Colors } from "../../constants/Colors";

export default function Index() {
  const colorScheme = useColorScheme();
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gestion de Matériel</Text>
      <Text style={styles.description}>
        Application pour gérer l'inventaire des matériels
      </Text>
      
      <Link href="/materiel" asChild>
        <TouchableOpacity 
          style={[
            styles.button, 
            { backgroundColor: Colors[colorScheme ?? 'light'].tint }
          ]}
        >
          <Text style={styles.buttonText}>Accéder à l'application</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  description: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 40,
    color: "#666",
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "red",
    fontSize: 16,
    fontWeight: "bold",
  },
});
