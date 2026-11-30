import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Bell } from 'lucide-react-native';
import Screen from '../components/Screen';
import { GradientButton } from '../components/Buttons';
import EditorLembretes from '../components/EditorLembretes';
import { BackButton, ProgressBar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { configurarLembretesDiarios, PreferenciasNotificacao, PREFERENCIAS_PADRAO, salvarPreferenciasNotificacao } from '../services/notifications';
import { colors } from '../theme';

// Tela de configuração de lembretes de refeição (pós-onboarding)
export default function OnboardingNotificacoesScreen() {
  const navigation = useNavigation();
  const { usuarioId, concluirOnboarding } = useApp();
  const [prefs, setPrefs] = useState<PreferenciasNotificacao>({ ...PREFERENCIAS_PADRAO });
  const [salvando, setSalvando] = useState(false);

  // Salva as preferências, agenda os lembretes e conclui o onboarding liberando o app (Home)
  const salvarEContinuar = async () => {
    setSalvando(true);
    try {
      if (usuarioId) {
        await salvarPreferenciasNotificacao(usuarioId, prefs);
        // Dispara a configuração local de notificações em background sem travar a navegação
        configurarLembretesDiarios(usuarioId);
      }
    } catch (error) {
      console.error('Erro ao salvar preferências de notificação:', error);
      Alert.alert('Lembretes', 'Não foi possível salvar os horários agora. Você pode ajustar depois em Perfil > Configurações.');
    } finally {
      setSalvando(false);
      await concluirOnboarding();
    }
  };

  // Pula a configuração e entra direto no app (Home)
  const pular = async () => {
    await concluirOnboarding();
  };

  return (
    <Screen>
      <View className="flex-row mb-6">
        <BackButton
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('PlanoGerado' as never);
            }
          }}
        />
      </View>

      <View className="mb-8">
        <ProgressBar progress={1} height={4} />
      </View>

      <Text className="text-white text-3xl font-extrabold">Lembretes de Refeição</Text>
      <Text className="text-muted text-sm mt-2 mb-8" style={{ lineHeight: 20 }}>
        Ligue as refeições que fazem parte da sua rotina e toque no horário para mudar.
      </Text>

      <View className="mb-8">
        <EditorLembretes prefs={prefs} onChange={setPrefs} />
      </View>

      <GradientButton
        variant="cyan"
        uppercase
        label={salvando ? 'Salvando...' : 'Ativar lembretes'}
        onPress={salvarEContinuar}
        icon={<Bell color={colors.ink} size={18} />}
      />
      <TouchableOpacity onPress={pular} className="mt-4 items-center" activeOpacity={0.7}>
        <Text className="text-muted text-sm">Pular por agora</Text>
      </TouchableOpacity>
    </Screen>
  );
}
