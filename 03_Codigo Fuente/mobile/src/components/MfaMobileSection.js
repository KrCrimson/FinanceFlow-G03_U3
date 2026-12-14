/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/src/components/MfaMobileSection.js
 * Capa / módulo ...: Móvil · Perfil
 * Función .........: Activa y desactiva la verificación en dos pasos (MFA) desde el celular, igual que la web.
 * Casos de uso ....: CU-23 Configurar la verificación en dos pasos (MFA)
 * Depende de ......: mobile/src/services/api.js
 * Lo usan .........: mobile/src/screens/ProfileScreen.js
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Linking } from "react-native";
import { fetchMe, mfaConfigurar, mfaActivar, mfaDesactivar } from "../services/api";

export default function MfaMobileSection({ isDarkMode }) {
  const [activo, setActivo] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [paso, setPaso] = useState("inicio"); // inicio | configurando | codigos | desactivando
  const [config, setConfig] = useState(null); // { secreto, otpauthUrl }
  const [codigo, setCodigo] = useState("");
  const [password, setPassword] = useState("");
  const [codigosRecuperacion, setCodigosRecuperacion] = useState([]);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const t = isDarkMode ? dark : light;

  const cargarEstado = async () => {
    try {
      const me = await fetchMe();
      setActivo(Boolean(me.mfaActivo));
      setEsAdmin(Boolean(me.esAdmin));
    } catch (e) {
      setError(e.message || "No se pudo consultar la verificación en dos pasos.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEstado();
  }, []);

  const reiniciar = () => {
    setPaso("inicio");
    setConfig(null);
    setCodigo("");
    setPassword("");
    setError("");
  };

  const ejecutar = async (accion) => {
    setOcupado(true);
    setError("");
    try {
      await accion();
    } catch (e) {
      setError(e.message || "No se pudo completar la operación.");
    } finally {
      setOcupado(false);
    }
  };

  const empezar = () =>
    ejecutar(async () => {
      setConfig(await mfaConfigurar());
      setCodigo("");
      setPaso("configurando");
    });

  const confirmar = () => {
    if (!/^\d{6}$/.test(codigo.trim())) {
      setError("El código debe tener 6 dígitos");
      return;
    }
    return ejecutar(async () => {
      const r = await mfaActivar(codigo.trim());
      setCodigosRecuperacion(r.codigosRecuperacion || []);
      setActivo(true);
      setPaso("codigos");
    });
  };

  const desactivar = () => {
    if (!password || !codigo.trim()) {
      setError("Ingresa tu contraseña y un código");
      return;
    }
    return ejecutar(async () => {
      await mfaDesactivar(password, codigo.trim());
      setActivo(false);
      reiniciar();
    });
  };

  const abrirAutenticadora = async () => {
    try {
      await Linking.openURL(config.otpauthUrl);
    } catch (_) {
      setError("No se encontró una app autenticadora. Escribe la clave manualmente en tu app.");
    }
  };

  if (cargando) {
    return (
      <View style={t.card}>
        <ActivityIndicator color="#10B981" />
      </View>
    );
  }

  return (
    <View style={t.card}>
      <View style={styles.titleRow}>
        <Text style={t.title}>🔐 Verificación en dos pasos</Text>
        <Text style={[styles.badge, activo ? styles.badgeOn : styles.badgeOff]}>{activo ? "Activada" : "Desactivada"}</Text>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      {paso === "inicio" && (
        <>
          <Text style={t.text}>
            Además de tu contraseña, FinanceFlow pedirá un código de 6 dígitos de una app autenticadora (Google Authenticator,
            Microsoft Authenticator o Authy).
          </Text>
          {!activo && (
            <TouchableOpacity style={styles.btnPrimary} onPress={empezar} disabled={ocupado}>
              {ocupado ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Activar verificación en dos pasos</Text>}
            </TouchableOpacity>
          )}
          {activo && !esAdmin && (
            <TouchableOpacity
              style={styles.btnDanger}
              onPress={() => {
                setError("");
                setCodigo("");
                setPassword("");
                setPaso("desactivando");
              }}
            >
              <Text style={styles.btnDangerText}>Desactivar</Text>
            </TouchableOpacity>
          )}
          {activo && esAdmin && <Text style={t.hint}>El administrador no puede desactivar la verificación en dos pasos.</Text>}
        </>
      )}

      {paso === "configurando" && config && (
        <>
          <Text style={t.text}>1. Agrega FinanceFlow en tu app autenticadora:</Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={abrirAutenticadora}>
            <Text style={styles.btnText}>Abrir mi app autenticadora</Text>
          </TouchableOpacity>
          <Text style={t.text}>O escribe esta clave a mano (mantén pulsado para copiar):</Text>
          <Text selectable style={t.secret}>
            {config.secreto}
          </Text>
          <Text style={t.text}>2. Escribe el código de 6 dígitos que muestra la app:</Text>
          <TextInput
            style={t.input}
            placeholder="000000"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            maxLength={6}
            value={codigo}
            onChangeText={setCodigo}
          />
          <TouchableOpacity style={styles.btnPrimary} onPress={confirmar} disabled={ocupado}>
            {ocupado ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Confirmar y activar</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnLink} onPress={reiniciar}>
            <Text style={styles.linkText}>Cancelar</Text>
          </TouchableOpacity>
        </>
      )}

      {paso === "codigos" && (
        <>
          <Text style={styles.ok}>✅ Verificación en dos pasos activada.</Text>
          <Text style={t.text}>
            Guarda estos códigos de recuperación en un lugar seguro. Cada uno sirve una sola vez si pierdes tu teléfono. No se
            volverán a mostrar.
          </Text>
          <Text selectable style={t.secret}>
            {codigosRecuperacion.join("\n")}
          </Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={reiniciar}>
            <Text style={styles.btnText}>Ya los guardé</Text>
          </TouchableOpacity>
        </>
      )}

      {paso === "desactivando" && (
        <>
          <Text style={t.text}>Para desactivarla, confirma tu contraseña y un código de tu app (o de recuperación).</Text>
          <TextInput style={t.input} placeholder="Tu contraseña" placeholderTextColor="#9CA3AF" secureTextEntry value={password} onChangeText={setPassword} />
          <TextInput style={t.input} placeholder="Código" placeholderTextColor="#9CA3AF" autoCapitalize="none" maxLength={20} value={codigo} onChangeText={setCodigo} />
          <TouchableOpacity style={styles.btnDanger} onPress={desactivar} disabled={ocupado}>
            {ocupado ? <ActivityIndicator color="#B91C1C" /> : <Text style={styles.btnDangerText}>Desactivar verificación</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnLink} onPress={reiniciar}>
            <Text style={styles.linkText}>Cancelar</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const card = { borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 16, borderWidth: 1 };
const styles = StyleSheet.create({
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8 },
  badge: { fontSize: 11, fontWeight: "bold", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: "hidden" },
  badgeOn: { backgroundColor: "#D1FAE5", color: "#065F46" },
  badgeOff: { backgroundColor: "#E5E7EB", color: "#374151" },
  error: { color: "#B91C1C", backgroundColor: "#FEE2E2", borderRadius: 8, padding: 8, marginBottom: 8, fontSize: 13 },
  ok: { color: "#047857", fontWeight: "bold", marginBottom: 8 },
  btnPrimary: { backgroundColor: "#10B981", borderRadius: 10, paddingVertical: 12, alignItems: "center", marginTop: 10 },
  btnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  btnDanger: { backgroundColor: "#FEE2E2", borderRadius: 10, paddingVertical: 12, alignItems: "center", marginTop: 10 },
  btnDangerText: { color: "#B91C1C", fontWeight: "bold", fontSize: 14 },
  btnLink: { alignItems: "center", paddingVertical: 10 },
  linkText: { color: "#059669", fontWeight: "bold" },
});
const light = StyleSheet.create({
  card: { ...card, backgroundColor: "#FFFFFF", borderColor: "#E5E7EB" },
  title: { fontSize: 16, fontWeight: "bold", color: "#111827", flexShrink: 1 },
  text: { color: "#4B5563", fontSize: 13, lineHeight: 18, marginTop: 6 },
  hint: { color: "#6B7280", fontSize: 12, marginTop: 8 },
  secret: { backgroundColor: "#F3F4F6", color: "#111827", borderRadius: 8, padding: 10, marginVertical: 8, fontSize: 14, letterSpacing: 1 },
  input: { backgroundColor: "#F3F4F6", color: "#111827", borderRadius: 8, padding: 12, fontSize: 15, marginTop: 8 },
});
const dark = StyleSheet.create({
  card: { ...card, backgroundColor: "#1F2937", borderColor: "#374151" },
  title: { fontSize: 16, fontWeight: "bold", color: "#FFFFFF", flexShrink: 1 },
  text: { color: "#D1D5DB", fontSize: 13, lineHeight: 18, marginTop: 6 },
  hint: { color: "#9CA3AF", fontSize: 12, marginTop: 8 },
  secret: { backgroundColor: "#111827", color: "#F9FAFB", borderRadius: 8, padding: 10, marginVertical: 8, fontSize: 14, letterSpacing: 1 },
  input: { backgroundColor: "#111827", color: "#F9FAFB", borderRadius: 8, padding: 12, fontSize: 15, marginTop: 8 },
});
