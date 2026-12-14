/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/App.js
 * Capa / módulo ...: Prototipo móvil · Fuera del alcance de esta versión (SRS III.4)
 * Función .........: Navegación y arranque de la aplicación móvil de prototipo.
 * Depende de ......: mobile/src/screens/DashboardScreen.js
 *                    mobile/src/screens/ForgotPasswordScreen.js
 *                    mobile/src/screens/LoginScreen.js
 *                    mobile/src/screens/NewMovementScreen.js
 *                    mobile/src/screens/PlannerScreen.js
 *                    mobile/src/screens/ProfileScreen.js
 *                    mobile/src/screens/RegisterScreen.js
 *                    mobile/src/screens/RemindersScreen.js
 *                    mobile/src/screens/ReportsScreen.js
 *                    mobile/src/screens/SplashScreen.js
 *                    mobile/src/services/api.js
 *                    mobile/src/utils/currency.js
 * Nota ............: No implementa un requerimiento funcional del SRS: es soporte técnico, utilitario o prototipo.
 * Documento .......: SRS FinanceFlow v4.0 (G03-FinanceFlow-FD03), Anexo A – Trazabilidad
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SplashScreen from "./src/screens/SplashScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import NewMovementScreen from "./src/screens/NewMovementScreen";
import ReportsScreen from "./src/screens/ReportsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import RemindersScreen from "./src/screens/RemindersScreen";
import PlannerScreen from "./src/screens/PlannerScreen";
import { setAuthToken, setUnauthorizedHandler } from "./src/services/api";
import { getMobileCurrencySymbol } from "./src/utils/currency";

const TABS = [
  { id: "dashboard", label: "🏠 Dashboard" },
  { id: "newMovement", label: "➕ Nuevo" },
  { id: "reports", label: "📊 Reportes" },
  { id: "reminders", label: "🔔 Recordatorios" },
  { id: "planner", label: "🎯 Metas" },
  { id: "profile", label: "👤 Perfil" },
];

const STATUSBAR_HEIGHT =
  Platform.OS === "android" ? StatusBar.currentHeight || 24 : 0;

export default function App() {
  const [currentScreen, setCurrentScreen] = useState("splash");
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isDarkMode, setIsDarkMode] = useState(true); // Por defecto modo oscuro como la Web

  const [currency, setCurrency] = useState(getMobileCurrencySymbol());

  // Para centrar la pestaña activa en la barra deslizable
  const navScrollRef = useRef(null);
  const navPos = useRef({});
  const navWidth = useRef(0);

  useEffect(() => {
    const pos = navPos.current[activeTab];
    if (pos && navScrollRef.current) {
      navScrollRef.current.scrollTo({
        x: Math.max(0, pos.x + pos.w / 2 - navWidth.current / 2),
        animated: true,
      });
    }
  }, [activeTab]);

  // Si el servidor responde 401 con la sesión abierta (token vencido), volver al inicio de sesión
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setAuthToken(null);
      setCurrentScreen("login");
      Alert.alert("Sesión vencida", "Vuelve a iniciar sesión para continuar.");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setActiveTab("dashboard");
    setCurrentScreen("app");
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    setCurrentScreen("login");
  };

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  if (currentScreen === "splash") {
    return <SplashScreen onFinish={() => setCurrentScreen("login")} />;
  }

  if (currentScreen === "login") {
    return (
      <LoginScreen
        onLoginSuccess={handleLoginSuccess}
        onNavigateToRegister={() => setCurrentScreen("register")}
        onNavigateToForgot={() => setCurrentScreen("forgot")}
      />
    );
  }

  if (currentScreen === "register") {
    return (
      <RegisterScreen onNavigateToLogin={() => setCurrentScreen("login")} />
    );
  }

  if (currentScreen === "forgot") {
    return (
      <ForgotPasswordScreen
        onNavigateToLogin={() => setCurrentScreen("login")}
      />
    );
  }

  const themeNav = isDarkMode ? darkNavStyles : lightNavStyles;

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDarkMode ? "#111827" : "#F0FDF4" },
      ]}
    >
      {/* Navbar Superior Global FinanceFlow */}
      <View style={themeNav.navbar}>
        <View style={styles.topHeaderRow}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Image
              source={require("./assets/logo.png")}
              style={{ width: 36, height: 28, resizeMode: "contain" }}
            />
            <Text style={themeNav.brandTitle}>FinanceFlow</Text>
          </View>

          {/* Botón de Cambiar Modo Claro / Modo Oscuro */}
          <TouchableOpacity
            style={themeNav.themeToggleBtn}
            onPress={toggleTheme}
            activeOpacity={0.8}
          >
            <Text style={themeNav.themeToggleText}>
              {isDarkMode ? "☀️ Claro" : "🌙 Oscuro"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Menú de pestañas: se desliza horizontalmente y centra la pestaña activa */}
        <View style={themeNav.navMenu}>
          <ScrollView
            ref={navScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            onLayout={(e) => {
              navWidth.current = e.nativeEvent.layout.width;
            }}
            contentContainerStyle={styles.navScrollContent}
          >
            {TABS.map((tab) => {
              const activa = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[themeNav.navItem, activa && themeNav.navItemActive]}
                  onPress={() => setActiveTab(tab.id)}
                  onLayout={(e) => {
                    navPos.current[tab.id] = {
                      x: e.nativeEvent.layout.x,
                      w: e.nativeEvent.layout.width,
                    };
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[themeNav.navItemText, activa && themeNav.navItemTextActive]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Contenido de la Pantalla Activa */}
      <View style={styles.screenContent}>
        {activeTab === "dashboard" && (
          <DashboardScreen
            user={user}
            onNavigateToNewMovement={() => setActiveTab("newMovement")}
            onLogout={handleLogout}
            isDarkMode={isDarkMode}
            currency={currency}
          />
        )}
        {activeTab === "newMovement" && (
          <NewMovementScreen
            onSaveSuccess={() => setActiveTab("dashboard")}
            onNavigateBack={() => setActiveTab("dashboard")}
            isDarkMode={isDarkMode}
            currency={currency}
          />
        )}
        {activeTab === "reports" && (
          <ReportsScreen
            user={user}
            isDarkMode={isDarkMode}
            currency={currency}
          />
        )}
        {activeTab === "reminders" && (
          <RemindersScreen
            user={user}
            isDarkMode={isDarkMode}
            currency={currency}
          />
        )}
        {activeTab === "planner" && (
          <PlannerScreen
            user={user}
            isDarkMode={isDarkMode}
            currency={currency}
          />
        )}
        {activeTab === "profile" && (
          <ProfileScreen
            user={user}
            onLogout={handleLogout}
            isDarkMode={isDarkMode}
            onCurrencyChange={(sym) => setCurrency(sym)}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  screenContent: {
    flex: 1,
  },
  navScrollContent: {
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 2,
  },
});

const lightNavStyles = StyleSheet.create({
  navbar: {
    backgroundColor: "#6EE7B7",
    paddingTop: STATUSBAR_HEIGHT + 6,
    paddingBottom: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: "#A7F3D0",
  },
  brandTitle: {
    color: "#065F46",
    fontSize: 18,
    fontWeight: "bold",
  },
  themeToggleBtn: {
    backgroundColor: "#059669",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  themeToggleText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
  },
  navMenu: {
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    borderRadius: 10,
    padding: 4,
  },
  navItem: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  navItemActive: {
    backgroundColor: "#059669",
  },
  navItemText: {
    color: "#065F46",
    fontSize: 13,
    fontWeight: "bold",
  },
  navItemTextActive: {
    color: "#FFFFFF",
  },
});

const darkNavStyles = StyleSheet.create({
  navbar: {
    backgroundColor: "#064E3B",
    paddingTop: STATUSBAR_HEIGHT + 6,
    paddingBottom: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: "#047857",
  },
  brandTitle: {
    color: "#34D399",
    fontSize: 18,
    fontWeight: "bold",
  },
  themeToggleBtn: {
    backgroundColor: "#10B981",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  themeToggleText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
  },
  navMenu: {
    backgroundColor: "rgba(17, 24, 39, 0.6)",
    borderRadius: 10,
    padding: 4,
  },
  navItem: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  navItemActive: {
    backgroundColor: "#10B981",
  },
  navItemText: {
    color: "#A7F3D0",
    fontSize: 13,
    fontWeight: "bold",
  },
  navItemTextActive: {
    color: "#FFFFFF",
  },
});
