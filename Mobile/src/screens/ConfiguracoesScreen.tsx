import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Bell, ChevronRight, Fingerprint, LogOut, Pencil } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Chave from '../components/Chave';
import { OutlineButton } from '../components/Buttons';
import { BackButton, MiniTile, SectionLabel } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';

// Linha de uma opção: ícone, título, explicação e, à direita, seta ou chave
function Opcao({ icone: Icone, titulo, descricao, onPress, direita }: {
  icone: LucideIcon;
  titulo: string;
  descricao: string;
  onPress?: () => void;
  direita?: React.ReactNode;
}) {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} disabled={!onPress} className="flex-row items-center py-4">
      <MiniTile size={44}>
        <Icone color={colors.cyan} size={20} strokeWidth={2} />
      </MiniTile>
      <View className="flex-1 mx-3">
        <Text className="text-white font-bold text-base">{titulo}</Text>
        <Text className="text-muted text-xs mt-0.5">{descricao}</Text>
      </View>
      {direita ?? <ChevronRight color={colors.muted} size={20} strokeWidth={2.2} />}
    </TouchableOpacity>
  );
}

// Tela de configurações: conta, lembretes, segurança e saída
export default function ConfiguracoesScreen() {
  const navigation = useNavigation<any>();
  const { biometriaHabilitada, habilitarBiometria, desabilitarBiometria, encerrarSessao } = useApp();

  // Pede confirmação antes de sair, para não deslogar por um toque sem querer
  const sair = () => {
    Alert.alert('Sair da conta?', 'Você precisará entrar novamente com e-mail e senha.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => { encerrarSessao(); } },
    ]);
  };

  return (
    <Screen>
      <View className="flex-row mb-6">
        <BackButton />
      </View>

      <Text className="text-white text-3xl font-extrabold mb-7">Configurações</Text>

      <SectionLabel tone="muted">Conta</SectionLabel>
      <Card className="px-4 mt-3 mb-7">
        <Opcao icone={Pencil} titulo="Editar perfil" descricao="Dados, objetivo e dias de treino" onPress={() => navigation.navigate('EditarPerfil')} />
      </Card>

      <SectionLabel tone="muted">Notificações</SectionLabel>
      <Card className="px-4 mt-3 mb-7">
        <Opcao icone={Bell} titulo="Lembretes de refeição" descricao="Horários e refeições com aviso" onPress={() => navigation.navigate('Lembretes')} />
      </Card>

      <SectionLabel tone="muted">Segurança</SectionLabel>
      <Card className="px-4 mt-3 mb-8">
        <Opcao
          icone={Fingerprint}
          titulo="Entrar com biometria"
          descricao="Pede digital ou rosto ao abrir o app"
          direita={
            <Chave
              valor={biometriaHabilitada}
              onChange={(ligar) => { if (ligar) habilitarBiometria(); else desabilitarBiometria(); }}
              rotulo="Entrar com biometria"
            />
          }
        />
      </Card>

      <OutlineButton tone="danger" label="Sair da conta" onPress={sair} icon={<LogOut color={colors.danger} size={20} strokeWidth={2.2} />} />
    </Screen>
  );
}
