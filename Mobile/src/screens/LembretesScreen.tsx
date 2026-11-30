import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Alert, ActivityIndicator } from 'react-native';
import Screen from '../components/Screen';
import EditorLembretes from '../components/EditorLembretes';
import { GradientButton, OutlineButton } from '../components/Buttons';
import { BackButton, SectionLabel } from '../components/UI';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../services/api';
import { configurarLembretesDiarios, ehPreferencias, PreferenciasNotificacao, salvarPreferenciasNotificacao } from '../services/notifications';
import { colors } from '../theme';

// Tela dos lembretes de refeição (aberta pelas Configurações)
export default function LembretesScreen() {
  const { usuarioId } = useApp();
  // Fica nulo até o servidor responder, para nunca salvar valores padrão por cima dos horários da pessoa
  const [prefs, setPrefs] = useState<PreferenciasNotificacao | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Busca os horários salvos
  const carregar = useCallback(async () => {
    setFalhou(false);
    try {
      const dados = await apiFetch(`/notificacoes/${usuarioId}`);
      if (!ehPreferencias(dados)) throw new Error('Resposta inválida do servidor');
      setPrefs(dados);
    } catch {
      setFalhou(true);
    }
  }, [usuarioId]);

  useEffect(() => { carregar(); }, [carregar]);

  // Salva as preferências e reagenda os lembretes
  const salvar = async () => {
    if (!usuarioId || !prefs || salvando) return;
    setSalvando(true);
    try {
      await salvarPreferenciasNotificacao(usuarioId, prefs);
      const agendado = await configurarLembretesDiarios(usuarioId);
      Alert.alert(
        'Lembretes',
        agendado
          ? 'Lembretes atualizados com sucesso!'
          : 'Horários salvos, mas não foi possível agendar. Confira se as notificações do Kalo estão permitidas.'
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar os lembretes. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Screen>
      <View className="flex-row mb-6">
        <BackButton />
      </View>

      <SectionLabel dot>Configurações</SectionLabel>
      <Text className="text-white text-3xl font-extrabold mt-2">Lembretes de refeição</Text>
      <Text className="text-muted text-sm mt-2 mb-7" style={{ lineHeight: 20 }}>
        Ligue as refeições que fazem parte da sua rotina e toque no horário para mudar.
      </Text>

      {prefs ? (
        <>
          <EditorLembretes prefs={prefs} onChange={setPrefs} />
          <View className="mt-8">
            <GradientButton label={salvando ? 'Salvando...' : 'Salvar lembretes'} onPress={salvar} />
          </View>
        </>
      ) : falhou ? (
        <View style={{ gap: 16 }}>
          <Text className="text-muted text-sm text-center">Não foi possível carregar seus lembretes. Verifique a conexão.</Text>
          <OutlineButton label="Tentar de novo" onPress={carregar} />
        </View>
      ) : (
        <ActivityIndicator size="large" color={colors.cyan} />
      )}
    </Screen>
  );
}
