import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, Animated } from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { Accelerometer } from 'expo-sensors';
import Voice from '@react-native-voice/voice';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SOSButton from '../components/SOSButton';
import { theme } from '../styles/theme';
import { API_URL } from '../services/api';

const HomeScreen = ({ navigation }) => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [timer, setTimer] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [isUnsafeArea, setIsUnsafeArea] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      // Voice recognition setup
      Voice.onSpeechResults = onSpeechResults;
      startVoiceListening();

      // Check for unsafe area periodically
      const locationCheck = setInterval(async () => {
        const { coords } = await Location.getCurrentPositionAsync({});
        checkUnsafeArea(coords.latitude, coords.longitude);
      }, 30000);

      _subscribe();

      return () => {
        clearInterval(locationCheck);
        if (timer) clearInterval(timer);
        _unsubscribe();
        Voice.destroy().then(Voice.removeAllListeners);
      };
    })();
  }, [timer, isSOSActive]);

  const startVoiceListening = async () => {
    try {
      await Voice.start('en-US');
      setIsListening(true);
    } catch (e) {
      console.error('Failed to start voice recognition:', e);
    }
  };

  const onSpeechResults = (e) => {
    const results = e.value;
    const keywords = ['emergency', 'help me', 'sos', 'police'];
    
    const detected = results.some(res => 
      keywords.some(kw => res.toLowerCase().includes(kw))
    );

    if (detected && !isSOSActive) {
      triggerSOS();
    }
  };

  const _subscribe = () => {
    setSubscription(
      Accelerometer.addListener(accelerometerData => {
        const { x, y, z } = accelerometerData;
        const totalForce = Math.sqrt(x * x + y * y + z * z);
        if (totalForce > 2.5 && !isSOSActive) { // Shake detected
          triggerSOS();
        }
      })
    );
    Accelerometer.setUpdateInterval(100);
  };

  const _unsubscribe = () => {
    subscription && subscription.remove();
    setSubscription(null);
  };

  const checkUnsafeArea = (lat, lng) => {
    // Dummy unsafe area logic
    // In a real app, this would call an API with a database of unsafe zones
    const unsafeZones = [
      { lat: 40.7128, lng: -74.0060, radius: 0.01 }, // Example NYC zone
    ];

    const isNearUnsafe = unsafeZones.some(zone => {
      const distance = Math.sqrt(Math.pow(lat - zone.lat, 2) + Math.pow(lng - zone.lng, 2));
      return distance < zone.radius;
    });

    if (isNearUnsafe && !isUnsafeArea) {
      setIsUnsafeArea(true);
      Alert.alert('⚠️ Safety Warning', 'You are entering an area that may be unsafe. Please stay alert.');
    } else if (!isNearUnsafe && isUnsafeArea) {
      setIsUnsafeArea(false);
    }
  };

  const triggerSOS = async () => {
    setIsSOSActive(true);
    
    // Start repeating SOS every 15 seconds
    const newTimer = setInterval(async () => {
      await sendAlerts();
    }, 15000);
    
    setTimer(newTimer);
    await sendAlerts(); // Initial alert
  };

  const stopSOS = () => {
    if (timer) {
      clearInterval(timer);
      setTimer(null);
    }
    setIsSOSActive(false);
    Alert.alert('SOS Stopped', 'The emergency alerts have been deactivated.');
  };

  const sendAlerts = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      // Send alert to backend (Twilio)
      await axios.post(`${API_URL}/sos/trigger`, {
        latitude: coords.latitude,
        longitude: coords.longitude
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Fetch contacts to send offline SMS
      const contactsResponse = await axios.get(`${API_URL}/contacts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const contacts = contactsResponse.data;

      // Send offline SMS via Expo SMS
      if (contacts.length > 0) {
        const isAvailable = await SMS.isAvailableAsync();
        if (isAvailable) {
          const phoneNumbers = contacts.map(c => c.phone);
          await SMS.sendSMSAsync(
            phoneNumbers,
            `🚨 EMERGENCY! I need help.\nLocation: https://maps.google.com/?q=${coords.latitude},${coords.longitude}`
          );
        }
      }
    } catch (error) {
      console.error('Failed to send periodic alerts:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Stay Safe</Text>
        <Text style={styles.subText}>
          {isSOSActive ? 'SOS ACTIVE - Sending periodic alerts' : 'Press the button in case of emergency'}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <SOSButton 
          onPress={isSOSActive ? stopSOS : triggerSOS} 
          isActive={isSOSActive} 
        />
        {isSOSActive && (
          <TouchableOpacity style={styles.stopButton} onPress={stopSOS}>
            <Text style={styles.stopButtonText}>STOP SOS</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.navContainer}>
        <TouchableOpacity 
          style={styles.navItem} 
          onPress={() => navigation.navigate('Contacts')}
        >
          <Text style={styles.navText}>Contacts</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navItem} 
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.navText}>History</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.navContainer}>
        <TouchableOpacity 
          style={styles.navItemFull} 
          onPress={() => navigation.navigate('CommunityAlerts')}
        >
          <Text style={styles.navText}>Community Alerts</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.fakeCallButton} 
        onPress={() => navigation.navigate('FakeCall')}
      >
        <Text style={styles.fakeCallText}>Trigger Fake Call</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 40,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
  },
  subText: {
    fontSize: 16,
    color: '#757575',
    marginTop: 10,
    textAlign: 'center',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopButton: {
    marginTop: 30,
    backgroundColor: '#212121',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  stopButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  navContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  navItem: {
    padding: 15,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    width: '45%',
    alignItems: 'center',
  },
  navItemFull: {
    padding: 15,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  navText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  fakeCallButton: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 10,
  },
  fakeCallText: {
    color: '#757575',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});

export default HomeScreen;
