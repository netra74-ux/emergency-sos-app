import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../services/api';

const HistoryScreen = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/sos/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(response.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch SOS logs');
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.logItem}>
      <View style={styles.logHeader}>
        <Text style={styles.logStatus}>Status: {item.status.toUpperCase()}</Text>
        <Text style={styles.logTime}>{new Date(item.timestamp).toLocaleString()}</Text>
      </View>
      <View style={styles.logDetails}>
        <Text style={styles.logLocation}>Location: {item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}</Text>
        <Text style={styles.mapLink}>View on Map: https://maps.google.com/?q={item.location.latitude},{item.location.longitude}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} color="#E53935" />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.emptyText}>No SOS events recorded yet.</Text>}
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
  logItem: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderLeftWidth: 5,
    borderLeftColor: '#E53935',
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  logStatus: {
    fontWeight: 'bold',
    color: '#B71C1C',
  },
  logTime: {
    color: '#757575',
    fontSize: 12,
  },
  logDetails: {
    marginTop: 5,
  },
  logLocation: {
    fontSize: 14,
    color: '#212121',
  },
  mapLink: {
    fontSize: 12,
    color: '#1E88E5',
    marginTop: 5,
    textDecorationLine: 'underline',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#9E9E9E',
  },
});

export default HistoryScreen;
