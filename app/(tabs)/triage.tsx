import { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

export default function TriageScreen() {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const getAdvice = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer YOUR_OPENAI_API_KEY`,
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content:
                'You are a healthcare assistant. Assess the user’s symptoms and advise one of: self-care, GP visit, or emergency services.',
            },
            { role: 'user', content: input },
          ],
        }),
      });

      const data = await res.json();
      setResponse(data.choices?.[0]?.message?.content || 'No response received.');
    } catch (error) {
      setResponse('Error fetching advice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>AI Symptom Triage</Text>
      <TextInput
        placeholder="Describe your symptoms..."
        value={input}
        onChangeText={setInput}
        style={styles.input}
        multiline
      />
      <Button title={loading ? 'Loading...' : 'Get Advice'} onPress={getAdvice} disabled={loading || !input} />
      {response && <Text style={styles.response}>{response}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  response: { marginTop: 20, fontSize: 16 },
});
