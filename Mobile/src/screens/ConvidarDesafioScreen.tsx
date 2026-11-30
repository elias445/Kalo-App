import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { UserPlus } from 'lucide-react-native';
import Screen from '../components/Screen';
import SeletorAmigos from '../components/SeletorAmigos';
import { GradientButton, OutlineButton } from '../components/Buttons';
import { BackButton, SectionLabel } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';

// Tela para convidar mais amigos para um desafio que já existe
export default function ConvidarDesafioScreen() {
  const navigation = useNavigation<any>();
  const { desafioId } = useRoute<any>().params;
  const { amizades, desafios, convidarParaDesafio } = useApp();

  const desafio = desafios.ativos.find((d) => d.id === desafioId);
  // Só aparecem os amigos que ainda não participam nem têm convite esperando resposta
  const disponiveis = amizades.amigos.filter((a) => !desafio?.ids_no_desafio?.includes(a.id));

  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [tentouEnviar, setTentouEnviar] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // Envia os convites ao servidor e volta para a Comunidade
  const enviar = async () => {
    if (enviando) return;
    setTentouEnviar(true);
    // O aviso em vermelho abaixo da lista pede para escolher alguém
    if (selecionados.length === 0) return;
    setEnviando(true);
    const resultado = await convidarParaDesafio(desafioId, selecionados);
    setEnviando(false);
    if (!resultado.ok) {
      Alert.alert('Não foi possível convidar', resultado.erro ?? 'Verifique a conexão e tente de novo.');
      return;
    }
    Alert.alert(
      selecionados.length === 1 ? 'Convite enviado' : 'Convites enviados',
      'Quem aceitar entra no ranking do desafio.'
    );
    navigation.goBack();
  };

  return (
    <Screen>
      <View className="flex-row mb-6">
        <BackButton />
      </View>

      <SectionLabel dot>{desafio?.nome ?? 'Desafio'}</SectionLabel>
      <Text className="text-white text-3xl font-extrabold mt-2">Convidar amigos</Text>
      <Text className="text-muted text-sm mt-2 mb-7" style={{ lineHeight: 20 }}>
        Quem entrar agora também pontua pelo que fez desde o primeiro dia do desafio.
      </Text>

      {disponiveis.length > 0 ? (
        <>
          <View className="mb-3 flex-row justify-between items-center">
            <SectionLabel tone="muted">Amigos</SectionLabel>
            <Text className="text-muted text-xs font-bold">{selecionados.length} {selecionados.length === 1 ? 'selecionado' : 'selecionados'}</Text>
          </View>
          <SeletorAmigos amigos={disponiveis} selecionados={selecionados} onChange={setSelecionados} />
          <View className="mt-3 mb-6">
            {tentouEnviar && selecionados.length === 0 && (
              <Text className="text-xs font-bold" style={{ color: colors.danger }} accessibilityLiveRegion="polite">
                Selecione pelo menos um amigo
              </Text>
            )}
          </View>
          <GradientButton label={enviando ? 'Enviando...' : 'Enviar convite'} onPress={enviar} icon={<UserPlus color="#FFFFFF" size={20} strokeWidth={2.4} />} />
        </>
      ) : (
        <View style={{ gap: 16 }}>
          <Text className="text-muted text-sm text-center">
            Todos os seus amigos já participam desse desafio ou têm um convite esperando resposta.
          </Text>
          <OutlineButton
            label="Adicionar amigo"
            icon={<UserPlus color={colors.cyan} size={20} strokeWidth={2.2} />}
            onPress={() => navigation.navigate('AdicionarAmigo')}
          />
        </View>
      )}
    </Screen>
  );
}
