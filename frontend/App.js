import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image } from 'react-native';
import { io } from 'socket.io-client';


const API_URL = 'https://zoologist-thinness-deed.ngrok-free.dev';


export default function App() {

  const [leads, setLeads] = useState([]);
  const [connected, setConnected] = useState(false);

  const fetchLeads = async () => {
    try {
      const response = await fetch(`${API_URL}/leads`, {
        headers: {
          'x-api-key': 'f6786de736d8d0583faeb6f400a4b31d68044b0b1285c1dc503f007a4b2e5e79',
          'ngrok-skip-browser-warning': 'true',
        },
      });
      console.log('Fetching:', JSON.stringify(`${API_URL}/leads`));

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();
      setLeads(data);

    } catch (error) {
      console.log('Unable to fetch leads:', error.message);
    }
  };

  useEffect(() => {
    const socket = io(API_URL, {
      auth: {
        apiKey: 'f6786de736d8d0583faeb6f400a4b31d68044b0b1285c1dc503f007a4b2e5e79',
      },
    });

    socket.on('connect', () => {
      setConnected(true);
      console.log('Connected to backend');
      fetchLeads();
    });

    socket.on('newLead', (lead) => {
      setLeads((previous) => [
        lead,
        ...previous.filter((item) => item.id !== lead.id),
      ]);

      console.log('New lead received');
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.log('Connection error:', error.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <View style={styles.brand}>
          <Image
            source={require('./assets/logo.png')}
            style={styles.logo}
          />

          <View style={styles.brandText}>
            <Text style={styles.title}>Live Leads</Text>
            <Text style={styles.subtitle}>
              Real-time Lead Dashboard
            </Text>
          </View>
        </View>

        <View style={styles.connection}>
          <View style={[
            styles.dot,
            { backgroundColor: connected ? '#4ADE80' : '#F87171' }
          ]} />

          <Text style={styles.connectionText}>
            {connected ? 'Live Connected' : 'Disconnected'}
          </Text>
        </View>
      </View>
      <View style={styles.summary}>
        <View>
          <Text style={styles.label}>Total Leads</Text>
          <Text style={styles.count}>{leads.length}</Text>
        </View>

        <View style={styles.liveTag}>
          <Text style={styles.liveTagText}>
            {connected ? 'LIVE' : 'OFFLINE'}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent Leads</Text>

      <FlatList
        data={leads}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(item.name || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>

              <Text style={styles.name}>
                {item.name || 'Unknown Lead'}
              </Text>
            </View>

            <View style={styles.separator} />

            <Text style={styles.fieldLabel}>EMAIL</Text>
            <Text style={styles.details}>
              {item.email || 'Not provided'}
            </Text>

            <Text style={styles.fieldLabel}>PHONE NUMBER</Text>
            <Text style={styles.details}>
              {item.phone || 'Not provided'}
            </Text>
           </View>
  )}
  ListEmptyComponent={
    <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No leads yet</Text>
          <Text style={styles.subtitle}>
            New leads will appear here automatically.
          </Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
      />

      <StatusBar style="dark" />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  header: {
    marginBottom: 24,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
  },

  summary: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },

  label: {
    fontSize: 14,
    color: '#64748B',
  },

  count: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 6,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 14,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },

  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },

  details: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#334155',
  },
});