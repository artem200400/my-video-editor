import React from 'react';
import { View, Text, ImageBackground, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function Home() {
  const navigation = useNavigation();

  return (
    <ImageBackground
    source={require('../assets/images/Wave.png')} // фон картинкою
      style={styles.container}
    >
      <Text style={styles.title}>SHOKZ</Text>

      <View style={styles.buttons}>
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.buttonText}>Реєстрація</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Вхід</Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // займає весь екран
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 72,
    color: '#FFD900',
    textShadowColor: '#000', // тільки один тіньовий шар
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 2,
    marginBottom: 60,
    textTransform: 'uppercase',
    // fontFamily: 'SpriteGraffiti', // підключається окремо через expo-font
  },
  buttons: {
    flexDirection: 'column',
    gap: 20,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderWidth: 2,
    borderColor: '#00f0ff',
    borderRadius: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: '#00f0ff',
    fontSize: 25,
    textAlign: 'center',
    // fontFamily: 'VT323',
  },
});
