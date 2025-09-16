// mobile/screens/Login.js
import React, { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { View, Text, TextInput, Pressable, Alert, StyleSheet, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { loginApi } from '../api/auth';

export default function Login() {
  const nav = useNavigation();
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = async () => {
    try {
      await loginApi(form);
      Alert.alert('Успіх', 'Вхід виконано!');
      nav.navigate('Feed'); // або потрібний екран
    } catch (e) {
      Alert.alert('Помилка', e?.response?.data?.msg || 'Невідома помилка');
    }
  };

  return (
    <ImageBackground source={require('../assets/images/Wave.png')} style={s.bg}>
      <Pressable onPress={() => nav.goBack()} style={s.backBtn}>
        <Text style={{fontSize: 18}}>←</Text>
      </Pressable>

      <View style={s.card}>
        <Text style={s.title}>Вхід</Text>

        <TextInput
          placeholder="Email"
          value={form.email}
          onChangeText={(t)=>setForm({...form, email: t})}
          style={s.input}
          placeholderTextColor="#aaa"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Пароль"
          value={form.password}
          onChangeText={(t)=>setForm({...form, password: t})}
          style={s.input}
          placeholderTextColor="#aaa"
          secureTextEntry
        />

        <Pressable onPress={submit} style={s.primary}>
          <Text style={s.primaryText}>Увійти</Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  bg:{ flex:1, justifyContent:'center', alignItems:'center' },
  backBtn:{ position:'absolute', top:30, left:20, padding:8, borderWidth:1, borderColor:'#ccc', borderRadius:20 },
  card:{ width:'85%', backgroundColor:'rgba(0,0,0,0.5)', padding:24, borderRadius:12 },
  title:{ color:'#fff', fontSize:28, marginBottom:16, textAlign:'center' },
  input:{ backgroundColor:'#0f0f0f', color:'#fff', padding:12, borderRadius:8, borderWidth:1, borderColor:'#333', marginBottom:12 },
  primary:{ backgroundColor:'#6c63ff', padding:14, borderRadius:10, marginTop:6 },
  primaryText:{ color:'#fff', fontSize:18, textAlign:'center' },
});
