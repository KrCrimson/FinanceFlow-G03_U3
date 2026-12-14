/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/src/screens/RegisterScreen.js
 * Capa / módulo ...: Prototipo móvil · Fuera del alcance de esta versión (SRS III.4)
 * Función .........: Pantalla de registro del prototipo móvil.
 * Casos de uso ....: CU-01 Registrar cuenta
 * Depende de ......: mobile/src/services/api.js
 * Lo usan .........: mobile/App.js
 * Documento .......: SRS FinanceFlow v4.0 (G03-FinanceFlow-FD03), Anexo A – Trazabilidad
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView, Image, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerUser } from '../services/api';

export default function RegisterScreen({ onNavigateToLogin }) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [aceptaPolitica, setAceptaPolitica] = useState(false); // Ley 29733: consentimiento expreso

  const handleRegister = async () => {
    if (!nombre.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Campos Obligatorios', 'Por favor completa todos los campos.');
      return;
    }
    if (!aceptaPolitica) {
      Alert.alert('Política de Privacidad', 'Debes aceptar la Política de Privacidad para registrarte.');
      return;
    }

    try {
      setLoading(true);
      await registerUser(nombre.trim(), email.trim(), password, aceptaPolitica);
      Alert.alert('¡Registro Exitoso!', 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.');
      onNavigateToLogin();
    } catch (err) {
      Alert.alert('Error de Registro', err.message || 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Image source={require('../../assets/logo.png')} style={{ width: 84, height: 64, resizeMode: 'contain', marginBottom: 8 }} />
          <Text style={styles.logoText}>Crea tu Cuenta</Text>
          <Text style={styles.subtitle}>Empieza a administrar tus finanzas personales</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Nombre Completo</Text>
          <TextInput
            style={styles.input}
            placeholder="Juan Pérez"
            placeholderTextColor="#9CA3AF"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={styles.label}>Correo Electrónico</Text>
          <TextInput
            style={styles.input}
            placeholder="ejemplo@correo.com"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 6 caracteres"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }} onPress={() => setAceptaPolitica(!aceptaPolitica)} accessibilityRole="checkbox" accessibilityState={{ checked: aceptaPolitica }}>
            <Text style={{ fontSize: 20, marginRight: 8 }}>{aceptaPolitica ? '☑' : '☐'}</Text>
            <Text style={{ flex: 1, fontSize: 13 }}>
              He leído y acepto la{' '}
              <Text style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://financeflow-swart.vercel.app/privacidad')}>Política de Privacidad</Text>
              {' '}y autorizo el tratamiento de mis datos personales (Ley N° 29733).
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.submitBtn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitBtnText}>Registrarse</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>¿Ya tienes una cuenta?</Text>
          <TouchableOpacity onPress={onNavigateToLogin}>
            <Text style={styles.linkText}> Inicia sesión aquí</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  scrollContent: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1
  },
  header: {
    alignItems: 'center',
    marginBottom: 32
  },
  logoIcon: {
    fontSize: 50,
    marginBottom: 10
  },
  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#065F46'
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center'
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    marginTop: 12
  },
  input: {
    backgroundColor: '#F3F4F6',
    color: '#1F2937',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8
  },
  submitBtn: {
    backgroundColor: '#34D399',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#34D399',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32
  },
  footerText: {
    color: '#6B7280',
    fontSize: 14
  },
  linkText: {
    color: '#059669',
    fontWeight: 'bold',
    fontSize: 14
  }
});
