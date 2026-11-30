import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Moon, Pencil, X } from 'lucide-react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import { GradientButton, OutlineButton } from '../components/Buttons';
import { BackButton, Badge, Chip, SectionLabel } from '../components/UI';
import { useApp } from '../context/AppContext';
import { DIAS_TREINO } from '../data/perfil';
import { GRUPOS_TREINO, gruposDoDia, NOMES_DIAS } from '../data/treino';
import { colors } from '../theme';

// Painel que sobe de baixo para marcar os grupos musculares de um dia
function EscolherGrupos({ dia, grupos, onConfirmar, onFechar }: {
  dia: string;
  grupos: string[];
  onConfirmar: (grupos: string[]) => void;
  onFechar: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [marcados, setMarcados] = useState(grupos);

  // Marca ou desmarca um grupo (a ordem de marcação é a ordem no treino)
  const alternar = (grupo: string) =>
    setMarcados((atual) => (atual.includes(grupo) ? atual.filter((g) => g !== grupo) : [...atual, grupo]));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onFechar} statusBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable onPress={onFechar} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.7)' }} />
        <View
          className="bg-surface px-6 pt-4"
          style={{ borderTopLeftRadius: 32, borderTopRightRadius: 32, borderWidth: 1, borderColor: colors.line, paddingBottom: insets.bottom + 24 }}
        >
          <View className="self-center mb-5" style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)' }} />
          <View className="flex-row justify-between items-center mb-1">
            <Text className="text-white text-xl font-extrabold">{NOMES_DIAS[dia]}</Text>
            <TouchableOpacity onPress={onFechar} hitSlop={12} accessibilityLabel="Fechar">
              <X color={colors.muted} size={22} strokeWidth={2} />
            </TouchableOpacity>
          </View>
          <Text className="text-muted text-sm mb-5">O que você quer treinar? Pode marcar mais de um.</Text>

          <View className="flex-row flex-wrap mb-6" style={{ gap: 10 }}>
            {GRUPOS_TREINO.map((grupo) => (
              <Chip key={grupo} label={grupo} selected={marcados.includes(grupo)} onPress={() => alternar(grupo)} />
            ))}
          </View>

          <OutlineButton
            label="Dia de descanso"
            icon={<Moon color={colors.cyan} size={18} strokeWidth={2.2} />}
            onPress={() => onConfirmar([])}
            style={{ marginBottom: 12 }}
          />
          <GradientButton
            label={marcados.length ? 'Confirmar' : 'Confirmar descanso'}
            onPress={() => onConfirmar(marcados)}
            icon={<Check color="#FFFFFF" size={20} strokeWidth={3} />}
          />
        </View>
      </View>
    </Modal>
  );
}

// Tela para escolher o que treinar em cada dia da semana
export default function TreinoPorDiaScreen() {
  const navigation = useNavigation();
  const { plano, montarSemana } = useApp();

  // Escolhas feitas nesta tela; os dias que não aparecem aqui continuam como estão no plano
  const [mudancas, setMudancas] = useState<Record<string, string[]>>({});
  const [editando, setEditando] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const gruposAtuais = (dia: string) => mudancas[dia] ?? gruposDoDia(plano[dia].exercicios);
  const alterados = Object.keys(mudancas);
  const diasComTreino = DIAS_TREINO.filter((d) => gruposAtuais(d).length > 0).length;

  // Guarda a escolha do dia; se voltar a ser igual ao plano, deixa de contar como mudança
  const escolher = (dia: string, grupos: string[]) => {
    setMudancas((atual) => {
      const novo = { ...atual };
      const noPlano = gruposDoDia(plano[dia].exercicios);
      if (grupos.length === noPlano.length && grupos.every((g) => noPlano.includes(g))) delete novo[dia];
      else novo[dia] = grupos;
      return novo;
    });
    setEditando(null);
  };

  // Envia só os dias alterados para o servidor montar os exercícios
  const salvar = async () => {
    if (salvando) return;
    if (diasComTreino === 0) {
      Alert.alert('Nenhum dia de treino', 'Escolha o treino de pelo menos um dia da semana.');
      return;
    }
    setSalvando(true);
    const resultado = await montarSemana(alterados.map((dia) => ({ dia_semana: dia, grupos: mudancas[dia] })));
    setSalvando(false);
    if (!resultado.ok) {
      Alert.alert('Não foi possível salvar', resultado.erro ?? 'Verifique a conexão e tente de novo.');
      return;
    }
    navigation.goBack();
  };

  return (
    <Screen>
      <View className="flex-row mb-6">
        <BackButton />
      </View>

      <SectionLabel dot>Treino</SectionLabel>
      <Text className="text-white text-3xl font-extrabold mt-2">Sua semana</Text>
      <Text className="text-muted text-sm mt-2 mb-6" style={{ lineHeight: 20 }}>
        Toque em um dia para escolher o que treinar. Só os dias alterados recebem exercícios novos.
      </Text>

      <View style={{ gap: 10 }} className="mb-6">
        {DIAS_TREINO.map((dia) => {
          const grupos = gruposAtuais(dia);
          const descanso = grupos.length === 0;
          const alterado = dia in mudancas;
          return (
            <TouchableOpacity key={dia} activeOpacity={0.85} onPress={() => setEditando(dia)} accessibilityLabel={`Escolher o treino de ${NOMES_DIAS[dia]}`}>
              <Card highlight={alterado} className="flex-row items-center p-4 rounded-[22px]">
                <View
                  className="items-center justify-center"
                  style={{
                    width: 48, height: 48, borderRadius: 16, borderWidth: 1,
                    borderColor: descanso ? colors.line : 'rgba(0,209,255,0.25)',
                    backgroundColor: descanso ? 'transparent' : 'rgba(0,209,255,0.10)',
                  }}
                >
                  <Text style={{ color: descanso ? colors.dim : colors.cyan, fontWeight: '800', fontSize: 13 }}>{dia}</Text>
                </View>
                <View className="flex-1 mx-4">
                  <Text className="font-bold text-base" style={{ color: descanso ? colors.dim : '#FFFFFF' }}>
                    {descanso ? 'Descanso' : grupos.join(', ')}
                  </Text>
                  {alterado && <View className="mt-2"><Badge label="Alterado" tone="cyan" /></View>}
                </View>
                <Pencil color={colors.muted} size={18} strokeWidth={2} />
              </Card>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text className="text-muted text-xs text-center mb-4">
        {diasComTreino} {diasComTreino === 1 ? 'dia de treino' : 'dias de treino'} na semana
      </Text>
      {alterados.length > 0 ? (
        <GradientButton label={salvando ? 'Salvando...' : 'Salvar minha semana'} onPress={salvar} />
      ) : (
        <OutlineButton label="Voltar sem alterar" onPress={() => navigation.goBack()} />
      )}

      {editando && (
        <EscolherGrupos
          dia={editando}
          grupos={gruposAtuais(editando)}
          onConfirmar={(grupos) => escolher(editando, grupos)}
          onFechar={() => setEditando(null)}
        />
      )}
    </Screen>
  );
}
