/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/src/screens/SplashScreen.js
 * Capa / módulo ...: Prototipo móvil · Fuera del alcance de esta versión (SRS III.4)
 * Función .........: Pantalla de bienvenida del prototipo móvil.
 * Lo usan .........: mobile/App.js
 * Nota ............: No implementa un requerimiento funcional del SRS: es soporte técnico, utilitario o prototipo.
 * Documento .......: SRS FinanceFlow v4.0 (G03-FinanceFlow-FD03), Anexo A – Trazabilidad
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, Image, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SplashScreen({ onFinish }) {
  // Solo el logo y el nombre, con una aparición suave
  const opacidad = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacidad, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      onFinish();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.logoContainer, { opacity: opacidad }]}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} />
        <Text style={styles.title}>FinanceFlow</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4', // bg-green-50
    justifyContent: 'center',
    alignItems: 'center'
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  logo: {
    width: 140,
    height: 105,
    resizeMode: 'contain',
    marginBottom: 14
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#065F46', // text-green-800
    letterSpacing: 1
  }
});
