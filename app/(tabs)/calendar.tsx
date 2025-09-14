import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState('');
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});

  const loadMedicationDates = async () => {
    const keys = await AsyncStorage.getAllKeys();
    const medKeys = keys.filter((k) => k.startsWith('meds:'));
    const entries = await Promise.all(
      medKeys.map(async (k) => {
        const val = await AsyncStorage.getItem(k);
        return [k.replace('meds:', ''), JSON.parse(val || '[]')];
      })
    );

    const marks = Object.fromEntries(
      entries.map(([date]) => [
        date,
        { marked: true, dotColor: '#0EA5E9', selected: date === selectedDate },
      ])
    );

    setMarkedDates(marks);
  };

  useEffect(() => {
    loadMedicationDates();
  }, [selectedDate]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medication Calendar</Text>
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={{
          ...markedDates,
          ...(selectedDate && {
            [selectedDate]: {
              ...(markedDates[selectedDate] || {}),
              selected: true,
              selectedColor: '#0EA5E9',
            },
          }),
        }}
      />
      {selectedDate && (
        <Text style={styles.selected}>Selected Date: {selectedDate}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  selected: { marginTop: 12, fontSize: 16 },
});
