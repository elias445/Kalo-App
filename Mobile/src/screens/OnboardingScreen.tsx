import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChevronDown, Zap, Target } from 'lucide-react-native';
import Screen from '../components/Screen';
import { NumberRow } from '../components/Field';
import SeletorDias from '../components/SeletorDias';
import OptionSheet from '../components/OptionSheet';
import { GradientButton } from '../components/Buttons';
import { BackButton, Badge, Chip, ProgressBar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { DIAS_TREINO, NIVEIS, OBJETIVOS, SEXOS } from '../data/perfil';
import { colors } from '../theme';
import { apiFetch } from '../services/api';


// Tela de dados biométricos (passo 1 do onboarding)
export default function OnboardingScreen() {
  const navigation = useNavigation();
  const { pesoAtual, atualizarPerfil, registrarPeso, usuarioId, gerarPlano: gerarPlanoNoServidor } = useApp();

  // Todos os campos começam vazios: a pessoa precisa preencher
  const [sexo, setSexo] = useState('');
  const [idade, setIdade] = useState('');
  const [altura, setAltura] = useState('');
  const [peso, setPeso] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [nivel, setNivel] = useState('');
  const [diasSemana, setDiasSemana] = useState<string[]>([]);
  const [tentouGerar, setTentouGerar] = useState(false);
  const [sheetAberto, setSheetAberto] = useState(false);

  // Converte o que foi digitado (aceita vírgula) e monta o aviso de cada medida
  const numero = (texto: string) => Number(texto.trim().replace(',', '.'));
  const erroIdade = !idade.trim() ? 'Informe sua idade' : !(numero(idade) >= 10 && numero(idade) <= 100 && Number.isInteger(numero(idade))) ? 'Informe uma idade de 10 a 100 anos' : '';
  const erroAltura = !altura.trim() ? 'Informe sua altura' : !(numero(altura) >= 100 && numero(altura) <= 250) ? 'Informe a altura em cm, de 100 a 250' : '';
  const erroPeso = !peso.trim() ? 'Informe seu peso' : !(numero(peso) > 0 && numero(peso) <= 400) ? 'Informe um peso válido em kg' : '';

  // Salva os dados e o primeiro peso no servidor e abre o plano gerado
  const gerarPlano = async () => {
    setTentouGerar(true);

    // Os avisos em vermelho abaixo dos campos mostram o que falta
    if (!sexo || erroIdade || erroAltura || erroPeso || !objetivo || !nivel || diasSemana.length === 0) return;
    const pesoNumero = numero(peso);

    try {
      await apiFetch('/usuarios/onboarding', {
        method: 'PUT',
        body: JSON.stringify({
          sexo: sexo,
          idade: numero(idade),
          altura: numero(altura),
          peso_atual: pesoNumero,
          objetivo: objetivo,
          nivel_experiencia: nivel,
          dias_semana: DIAS_TREINO.filter((d) => diasSemana.includes(d)),
          dias_treino: diasSemana.length,
        })
      });

      // O peso informado é o primeiro registro do histórico de peso
      if (usuarioId) {
        await apiFetch('/medidas/', {
          method: 'POST',
          body: JSON.stringify({ usuario_id: usuarioId, peso_kg: pesoNumero }),
        });
      }

      atualizarPerfil({ sexo, idade, altura, objetivo, nivel, diasSemana: DIAS_TREINO.filter((d) => diasSemana.includes(d)) });
      if (pesoNumero !== pesoAtual) registrarPeso(pesoNumero);

      // O servidor monta o plano de treino com o objetivo, o nível e os dias escolhidos
      const gerou = await gerarPlanoNoServidor(true);
      if (!gerou) {
        Alert.alert('Erro', 'Seus dados foram salvos, mas não foi possível gerar o plano de treino. Tente de novo.');
        return;
      }
      
      navigation.navigate('PlanoGerado' as never);

    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível salvar os dados no servidor.');
    }
  };

  return (
    <Screen>
      <View className="flex-row justify-between items-center mb-6">
        <BackButton />
        <Badge label="PASSO 1 de 2" tone="cyan" />
      </View>

      <View className="mb-8">
        <ProgressBar progress={0.5} height={4} />
      </View>

      <Text className="text-white text-3xl font-extrabold">Dados Biométricos</Text>
      <Text className="text-muted text-sm mt-2 mb-8" style={{ lineHeight: 20 }}>
        Personalize as métricas fundamentais para o cálculo calórico e prescrição de carga.
      </Text>

      <Text className="text-white text-sm font-bold mb-3">Sexo Biológico</Text>
      <View className="mb-5">
        <View className="flex-row" style={{ gap: 10 }}>
          {SEXOS.map((opcao) => (
            <Chip key={opcao} label={opcao} selected={sexo === opcao} onPress={() => setSexo(opcao)} flex />
          ))}
        </View>
        {tentouGerar && !sexo && (
          <Text className="text-xs font-bold mt-2" style={{ color: colors.danger }} accessibilityLiveRegion="polite">
            Selecione seu sexo biológico
          </Text>
        )}
      </View>

      <View style={{ gap: 12 }} className="mb-7">
        <NumberRow title="Idade" unit="anos" value={idade} onChangeText={setIdade} erro={tentouGerar ? erroIdade : ''} />
        <NumberRow title="Altura" unit="cm" value={altura} onChangeText={setAltura} erro={tentouGerar ? erroAltura : ''} />
        <NumberRow title="Peso atual" unit="kg" value={peso} onChangeText={setPeso} erro={tentouGerar ? erroPeso : ''} />
      </View>

      <Text className="text-white text-sm font-bold mb-3">Qual o seu objetivo?</Text>
      <TouchableOpacity
        onPress={() => setSheetAberto(true)}
        activeOpacity={0.8}
        className="flex-row items-center justify-between px-5"
        style={{ height: 64, borderRadius: 20, borderWidth: 1, borderColor: tentouGerar && !objetivo ? colors.danger : colors.line, backgroundColor: colors.surface }}
      >
        <View className="flex-row items-center flex-1 mr-2" style={{ gap: 12 }}>
          <View
            className="items-center justify-center"
            style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(0,209,255,0.10)', borderWidth: 1, borderColor: 'rgba(0,209,255,0.25)' }}
          >
            <Target color={colors.cyan} size={18} strokeWidth={2} />
          </View>
          <Text className="font-bold text-sm flex-1" style={{ color: objetivo ? '#FFFFFF' : colors.muted }} numberOfLines={1}>{objetivo || 'Toque para escolher'}</Text>
        </View>
        <ChevronDown color={colors.cyan} size={20} strokeWidth={2.2} />
      </TouchableOpacity>
      <View className="mb-10">
        {tentouGerar && !objetivo && (
          <Text className="text-xs font-bold mt-2" style={{ color: colors.danger }} accessibilityLiveRegion="polite">
            Selecione seu objetivo
          </Text>
        )}
      </View>

      <Text className="text-white text-sm font-bold mb-3">Nível de experiência</Text>
      <View className="mb-6">
        <View className="flex-row" style={{ gap: 10 }}>
          {NIVEIS.map((opcao) => (
            <Chip key={opcao} label={opcao} selected={nivel === opcao} onPress={() => setNivel(opcao)} flex ajustar />
          ))}
        </View>
        {tentouGerar && !nivel && (
          <Text className="text-xs font-bold mt-2" style={{ color: colors.danger }} accessibilityLiveRegion="polite">
            Selecione seu nível de experiência
          </Text>
        )}
      </View>

      <Text className="text-white text-sm font-bold mb-3">Dias de treino</Text>
      <View className="mb-10">
        <SeletorDias selecionados={diasSemana} onChange={setDiasSemana} erro={tentouGerar} />
      </View>

      <GradientButton
        variant="cyan"
        uppercase
        label="Gerar plano de treino"
        onPress={gerarPlano}
        icon={<Zap color={colors.ink} size={18} fill={colors.ink} />}
      />
      <Text className="text-dim text-xs text-center mt-4">Cálculo baseado na equação de Mifflin-St Jeor</Text>

      <OptionSheet
        visible={sheetAberto}
        title="Selecione o objetivo"
        options={OBJETIVOS.map((o) => o.nome)}
        selected={objetivo}
        onSelect={(opcao) => { setObjetivo(opcao); setSheetAberto(false); }}
        onClose={() => setSheetAberto(false)}
      />
    </Screen>
  );
}
