import React from 'react';
import { Switch } from 'react-native';
import { colors } from '../theme';

type Props = {
  valor: boolean;
  onChange: (valor: boolean) => void;
  // Descrição lida por leitores de tela
  rotulo: string;
};

// Chave liga/desliga do app: bolinha branca, trilho ciano quando ligada
export default function Chave({ valor, onChange, rotulo }: Props) {
  return (
    <Switch
      value={valor}
      onValueChange={onChange}
      trackColor={{ false: 'rgba(255,255,255,0.16)', true: colors.cyan }}
      thumbColor="#FFFFFF"
      ios_backgroundColor="rgba(255,255,255,0.16)"
      accessibilityLabel={rotulo}
      style={{ transform: [{ scale: 1.15 }] }}
    />
  );
}
