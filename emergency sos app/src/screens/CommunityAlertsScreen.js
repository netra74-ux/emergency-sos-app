import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, ActivityIndicator } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../services/api';

const CommunityAlertsScreen = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommunityAlerts();
  }, []);

  const fetchCommunityAlerts = async () => {
    try {
      // For demo, we'll fetch all active SOS logs as "community alerts"
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/sos/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filter logs from other users (mocked)
      setAlerts(response.data.filter(log => log.status === 'active'));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.alertItem}>
      <Text style={styles.alertTitle}>⚠️ Emergency Nearby!</Text>
      <Text style={styles.alertTime}>{new Date(item.timestamp).toLocaleString()}</Text>
      <Text style={styles.alertLocation}>
        Location: {item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Recent Community Alerts</Text>
      {loading ? (
        <ActivityIndicator color="#E53935" />
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.emptyText}>No community alerts at the moment.</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#212121',
  },
  alertItem: {
    backgroundColor: '#FFF5F5',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D32F2F',
  },
  alertTime: {
    fontSize: 12,
    color: '#757575',
    marginVertical: 5,
  },
  alertLocation: {
    fontSize: 14,
    color: '#212121',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#9E9E9E',
  },
});

export default CommunityAlertsScreen;
