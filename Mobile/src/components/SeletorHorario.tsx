import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Pressable, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientButton } from './Buttons';
import { colors } from '../theme';

// Altura de cada número da roda (aparecem 3 por vez: o do meio é o escolhido)
const ALTURA = 64;

const HORAS = Array.from({ length: 24 }, (_, i) => i);
const MINUTOS = Array.from({ length: 60 }, (_, i) => i);

// Coluna de números que a pessoa arrasta para escolher
function Roda({ valores, valor, onChange, rotulo }: { valores: number[]; valor: number; onChange: (v: number) => void; rotulo: string }) {
  const rolagem = useRef<ScrollView>(null);
  const posicionada = useRef(false);

  // Abre já no valor atual
  const posicionar = () => {
    if (posicionada.current) return;
    posicionada.current = true;
    rolagem.current?.scrollTo({ y: valores.indexOf(valor) * ALTURA, animated: false });
  };

  // O número que está no meio é o escolhido
  const aoRolar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const indice = Math.round(e.nativeEvent.contentOffset.y / ALTURA);
    const novo = valores[Math.min(Math.max(indice, 0), valores.length - 1)];
    if (posicionada.current && novo !== valor) onChange(novo);
  };

  return (
    <View className="items-center">
      <Text className="text-muted text-[11px] font-bold mb-2" style={{ letterSpacing: 1.6 }}>{rotulo}</Text>
      <ScrollView
        ref={rolagem}
        style={{ height: ALTURA * 3, width: 110 }}
        contentContainerStyle={{ paddingVertical: ALTURA }}
        showsVerticalScrollIndicator={false}
        snapToInterval={ALTURA}
        decelerationRate="fast"
        onContentSizeChange={posicionar}
        onScroll={aoRolar}
        scrollEventThrottle={16}
      >
        {valores.map((n, i) => (
          <TouchableOpacity
            key={n}
            activeOpacity={0.7}
            onPress={() => rolagem.current?.scrollTo({ y: i * ALTURA, animated: true })}
            style={{ height: ALTURA, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: n === valor ? '#FFFFFF' : 'rgba(139,148,167,0.55)', fontSize: n === valor ? 44 : 28, fontWeight: '800' }}>
              {String(n).padStart(2, '0')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

type Props = {
  titulo: string;
  hora: number;
  minuto: number;
  onConfirmar: (hora: number, minuto: number) => void;
  onFechar: () => void;
};

// Painel que sobe de baixo para escolher a hora e os minutos de um lembrete
export default function SeletorHorario({ titulo, hora, minuto, onConfirmar, onFechar }: Props) {
  const insets = useSafeAreaInsets();
  const [h, setH] = useState(hora);
  const [m, setM] = useState(minuto);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onFechar} statusBarTranslucent>
      <View className="flex-1 justify-end">
        {/* Tocar fora do painel fecha sem alterar */}
        <Pressable onPress={onFechar} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.7)' }} />
        <View
          className="bg-surface px-6 pt-4"
          style={{ borderTopLeftRadius: 32, borderTopRightRadius: 32, borderWidth: 1, borderColor: colors.line, paddingBottom: insets.bottom + 24 }}
        >
          <View className="self-center mb-5" style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)' }} />
          <View className="flex-row justify-between items-center mb-5">
            <Text className="text-white text-xl font-extrabold">{titulo}</Text>
            <TouchableOpacity onPress={onFechar} hitSlop={12} accessibilityLabel="Fechar">
              <X color={colors.muted} size={22} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View className="flex-row justify-center items-end mb-6" style={{ gap: 12 }}>
            {/* Faixa que destaca o horário escolhido, atrás dos números */}
            <View
              pointerEvents="none"
              style={{ position: 'absolute', left: 12, right: 12, bottom: ALTURA, height: ALTURA, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(0,209,255,0.45)', backgroundColor: 'rgba(0,209,255,0.08)' }}
            />
            <Roda valores={HORAS} valor={h} onChange={setH} rotulo="HORA" />
            <View style={{ height: ALTURA * 3, justifyContent: 'center' }}>
              <Text className="text-white font-extrabold" style={{ fontSize: 40 }}>:</Text>
            </View>
            <Roda valores={MINUTOS} valor={m} onChange={setM} rotulo="MINUTO" />
          </View>

          <GradientButton label="Confirmar horário" onPress={() => onConfirmar(h, m)} />
        </View>
      </View>
    </Modal>
  );
}
