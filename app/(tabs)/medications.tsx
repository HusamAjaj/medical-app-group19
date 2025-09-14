import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function MedicationsScreen() {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [meds, setMeds] = useState<{ [key: string]: string[] }>({});

  const addMedication = async () => {
    if (!name || !date) return;
    const key = `meds:${date}`;
    const existing = await AsyncStorage.getItem(key);
    const updated = existing ? JSON.parse(existing).concat(name) : [name];
    await AsyncStorage.setItem(key, JSON.stringify(updated));
    setMeds((prev) => ({ ...prev, [date]: updated }));
    setName('');
  };

  const loadMedications = async () => {
    const keys = await AsyncStorage.getAllKeys();
    const medKeys = keys.filter((k) => k.startsWith('meds:'));
    const entries = await Promise.all(
      medKeys.map(async (k) => {
        const val = await AsyncStorage.getItem(k);
        return [k.replace('meds:', ''), JSON.parse(val || '[]')];
      })
    );
    setMeds(Object.fromEntries(entries));
  };

  useEffect(() => {
    loadMedications();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Medication</Text>
      <TextInput
        placeholder="Medication name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Date (YYYY-MM-DD)"
        value={date}
        onChangeText={setDate}
        style={styles.input}
      />
      <Button title="Add to Calendar" onPress={addMedication} />
      <View style={{ marginTop: 20 }}>
        {Object.entries(meds).map(([d, list]) => (
          <Text key={d} style={styles.entry}>
            {d}: {list.join(', ')}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 8 },
  entry: { marginBottom: 6, fontSize: 16 },
});
