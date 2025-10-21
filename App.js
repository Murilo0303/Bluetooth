import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Alert, 
  Platform, 
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView, // Adicionado para melhor estética e segurança em iOS/Android
} from 'react-native';

// A importação deve permanecer, mas o código só será executado nativamente
import RNBlueetoothClassic from 'react-native-bluetooth-classic'; 

// --- DEFINIÇÃO DA PALETA DE CORES (Para fácil manutenção) ---
const COLORS = {
  BACKGROUND: '#F2E6D8', // Creme Suave (Fundo Principal)
  PRIMARY_TEXT: '#26241E', // Marrom Escuro (Título, Textos principais)
  SECONDARY_BG: '#E3D5CA', // Bege Claro (Fundo do botão, áreas de contraste)
  ACCENT: '#2C4156', // Azul Escuro Moderno (Cor de destaque e botão principal)
  STATUS_SUCCESS: '#4CAF50', // Verde para Ativo (Padrão web)
  STATUS_WARNING: '#2B4C5D', // Azul para Desativado (Padrão web)
  STATUS_ERROR: '#D32F2F', // Vermelho para Erro (Padrão web)
};

export default function App() {
  const [status, setStatus] = useState("Desconhecido");
  const [loading, setLoading] = useState(false);

  // Função auxiliar para determinar a cor do status
  const getStatusColor = (currentStatus) => {
    switch (currentStatus) {
      case 'Ativo':
        return { color: COLORS.STATUS_SUCCESS };
      case 'Desativado':
      case 'Web (Bluetooth Indisponível)':
        return { color: COLORS.STATUS_WARNING };
      case 'Erro Nativo':
        return { color: COLORS.STATUS_ERROR };
      default:
        return { color: COLORS.ACCENT }; // Cor de destaque para "Desconhecido"
    }
  };

  async function verificarBluetooth() {
    setLoading(true);
    let newStatus = 'Desconhecido';
    
    // ... (Lógica de verificação Bluetooth e Back-end mantida igual)
    if (Platform.OS === 'web') {
      newStatus = 'Web (Bluetooth Indisponível)';
      setStatus(newStatus);
    } else {
      try {
        const enabled = await RNBlueetoothClassic.isBluetoothEnabled(); 
        newStatus = enabled ? 'Ativo' : 'Desativado';
        setStatus(newStatus);
      } catch (bluetoothError) {
        console.error('Erro ao verificar Bluetooth Nativo:', bluetoothError);
        newStatus = 'Erro Nativo';
        setStatus(newStatus);
        Alert.alert('Erro Bluetooth', 'Não foi possível acessar o módulo de Bluetooth. Verifique as permissões.');
      }
    }
    
    try {
      const serverAddress = 'http://localhost:3000/status';
      const response = await fetch(serverAddress, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bluetooth: newStatus,
        }),
      });

      const data = await response.json();
      console.log('Resposta do Servidor:', data);
      Alert.alert('Conexão OK', `Status enviado: ${data.recebido}`);

    } catch(connectionError){
      console.error('Erro de Conexão com o Servidor:', connectionError);
      Alert.alert('Erro de Conexão', 'Não foi possível conectar ao servidor. Verifique o IP e se o servidor está rodando.'); 
    } finally {
        setLoading(false);
    }
  }

  return(
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {/* TÍTULO */}
        <Text style={styles.title}>Verificação de Status</Text>
        <Text style={styles.subtitle}>Bluetooth & Conexão Servidor</Text>

        {/* BOX DE STATUS COM FUNDO DE CONTRASTE */}
        <View style={styles.statusBox}>
          <Text style={styles.statusLabel}>Status Atual do Bluetooth</Text>
          <Text style={[styles.statusValue, getStatusColor(status)]}>{status}</Text>
        </View>

        {/* BOTÃO CENTRALIZADO E ESPAÇOSO */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={verificarBluetooth} 
          disabled={loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.BACKGROUND} />
          ) : (
            <Text style={styles.buttonText}>Verificar e Enviar Status</Text>
          )}
        </TouchableOpacity>

        {/* Aviso útil para o ambiente Web */}
        {Platform.OS === 'web' && (
          <Text style={styles.webInfo}>
            {/* Texto informativo em cor secundária */}
            <Text style={{fontWeight: 'bold'}}>Nota:</Text> A verificação nativa do Bluetooth é simulada na web.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND, // Fundo principal com a cor F2E6D8
  },
  container: {
    flex: 1,
    paddingHorizontal: 30, // Espaçamento lateral agradável
    paddingTop: 80, // Espaçamento superior generoso
    alignItems: 'center',
    // Não usamos justifyContent: 'center' para permitir que os elementos fiquem mais soltos no topo
  },
  title: {
    fontSize: 28,
    fontWeight: '800', // Extra bold para o título
    color: COLORS.PRIMARY_TEXT,
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.ACCENT, // Cor de destaque para o subtítulo
    marginBottom: 60, // Espaçamento maior após o cabeçalho
    fontWeight: '500',
    textAlign: 'center',
  },
  statusBox: {
    width: '100%',
    backgroundColor: COLORS.SECONDARY_BG, // Fundo de contraste (E3D5CA)
    paddingVertical: 35, // Espaçamento interno vertical generoso
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 80, // Espaçamento antes do botão
  },
  statusLabel: {
    fontSize: 16,
    color: COLORS.PRIMARY_TEXT,
    opacity: 0.7,
    marginBottom: 10,
    fontWeight: '500',
    letterSpacing: 0.5, // Leve espaçamento para um toque moderno
  },
  statusValue: {
    fontSize: 27, // Status muito grande e destacado
    fontWeight: '900', // Máximo destaque
    textAlign: 'center',
  },
  // Estilo do Botão Principal
  button: {
    width: '100%',
    backgroundColor: COLORS.ACCENT, // Cor principal do botão (615F6D)
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    // Sombra sutil para um toque estético
    shadowColor: COLORS.PRIMARY_TEXT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  buttonText: {
    color: COLORS.BACKGROUND, // Texto claro no botão escuro (F2E6D8)
    fontSize: 18,
    fontWeight: '700',
  },
  webInfo: {
    marginTop: 40, // Espaçamento do rodapé
    fontSize: 14,
    color: COLORS.ACCENT,
    opacity: 0.6,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20
  }
});