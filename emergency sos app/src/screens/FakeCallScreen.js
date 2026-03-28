import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';

const FakeCallScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.callerInfo}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>M</Text>
        </View>
        <Text style={styles.callerName}>Mom</Text>
        <Text style={styles.callStatus}>Incoming Call...</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.button, styles.declineButton]} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Decline</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.acceptButton]} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    justifyContent: 'space-between',
    paddingVertical: 100,
  },
  callerInfo: {
    alignItems: 'center',
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#5E5E5E',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarText: {
    fontSize: 40,
    color: '#FFFFFF',
  },
  callerName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  callStatus: {
    fontSize: 18,
    color: '#A0A0A0',
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineButton: {
    backgroundColor: '#FF3B30',
  },
  acceptButton: {
    backgroundColor: '#4CD964',
  },
  buttonText: {
    color: '#FFFFFF',
    marginTop: 5,
    fontSize: 12,
  },
});

export default FakeCallScreen;
