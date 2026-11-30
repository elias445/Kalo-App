import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Check } from 'lucide-react-native';
import { Avatar } from './UI';
import type { Pessoa } from '../data/comunidade';
import { colors } from '../theme';

type Props = {
  amigos: Pessoa[];
  selecionados: string[];
  onChange: (ids: string[]) => void;
};

// Lista de amigos para marcar quem vai ser convidado para um desafio
export default function SeletorAmigos({ amigos, selecionados, onChange }: Props) {
  // Marca ou desmarca um amigo
  const alternar = (id: string) =>
    onChange(selecionados.includes(id) ? selecionados.filter((x) => x !== id) : [...selecionados, id]);

  return (
    <View style={{ gap: 10 }}>
      {amigos.map((a) => {
        const ativo = selecionados.includes(a.id);
        return (
          <TouchableOpacity
            key={a.id}
            activeOpacity={0.8}
            onPress={() => alternar(a.id)}
            className="flex-row items-center px-4 py-3"
            style={{
              borderRadius: 22, borderWidth: 1,
              borderColor: ativo ? 'rgba(0,209,255,0.55)' : colors.line,
              backgroundColor: ativo ? 'rgba(0,209,255,0.06)' : colors.surface,
            }}
          >
            <Avatar nome={a.nome} size={42} />
            <View className="flex-1 mx-3">
              <Text className="text-white font-bold text-base" numberOfLines={1}>{a.nome}</Text>
              <Text className="text-muted text-xs mt-0.5">@{a.usuario}</Text>
            </View>
            <View
              className="items-center justify-center"
              style={{
                width: 28, height: 28, borderRadius: 14, borderWidth: 1.5,
                borderColor: ativo ? colors.cyan : 'rgba(255,255,255,0.18)',
                backgroundColor: ativo ? colors.cyan : 'transparent',
              }}
            >
              {ativo && <Check color={colors.ink} size={16} strokeWidth={3.2} />}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
