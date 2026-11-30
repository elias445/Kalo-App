import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Pencil } from 'lucide-react-native';
import Chave from './Chave';
import SeletorHorario from './SeletorHorario';
import { formatarHorario, REFEICOES_LEMBRETE, RefeicaoLembrete } from '../data/lembretes';
import type { PreferenciasNotificacao } from '../services/notifications';
import { colors } from '../theme';

type Props = {
  prefs: PreferenciasNotificacao;
  onChange: (prefs: PreferenciasNotificacao) => void;
};

// Lista das refeições: liga ou desliga cada lembrete e escolhe o horário
export default function EditorLembretes({ prefs, onChange }: Props) {
  const [editando, setEditando] = useState<RefeicaoLembrete | null>(null);

  return (
    <View style={{ gap: 12 }}>
      {REFEICOES_LEMBRETE.map((r) => {
        const ativo = prefs[r.ativo] as boolean;
        const horario = formatarHorario(prefs[r.hora] as number, prefs[r.minuto] as number);
        const Icone = r.icone;

        return (
          <View
            key={r.nome}
            className="bg-surface p-4"
            style={{ borderRadius: 22, borderWidth: 1, borderColor: ativo ? 'rgba(0,209,255,0.25)' : colors.line }}
          >
            <View className="flex-row items-center">
              <View
                className="items-center justify-center"
                style={{
                  width: 46, height: 46, borderRadius: 15, borderWidth: 1,
                  borderColor: ativo ? 'rgba(0,209,255,0.25)' : colors.line,
                  backgroundColor: ativo ? 'rgba(0,209,255,0.10)' : 'rgba(255,255,255,0.04)',
                }}
              >
                <Icone color={ativo ? colors.cyan : colors.muted} size={22} strokeWidth={2} />
              </View>
              <View className="flex-1 mx-3">
                <Text className="font-bold text-base" style={{ color: ativo ? '#FFFFFF' : colors.muted }}>{r.nome}</Text>
                <Text className="text-muted text-xs mt-0.5">{ativo ? 'Todos os dias' : 'Desligado'}</Text>
              </View>
              <Chave valor={ativo} onChange={(v) => onChange({ ...prefs, [r.ativo]: v })} rotulo={`Lembrete: ${r.nome}`} />
            </View>

            {/* O horário só aparece com o lembrete ligado */}
            {ativo && (
              <TouchableOpacity
                onPress={() => setEditando(r)}
                activeOpacity={0.75}
                accessibilityLabel={`Alterar horário de ${r.nome}, agora ${horario}`}
                className="flex-row items-center justify-between bg-surface2 px-5 mt-4"
                style={{ height: 72, borderRadius: 18, borderWidth: 1, borderColor: colors.line }}
              >
                <Text className="text-white font-extrabold" style={{ fontSize: 36, lineHeight: 44, letterSpacing: 1 }}>{horario}</Text>
                <View className="flex-row items-center" style={{ gap: 6 }}>
                  <Pencil color={colors.cyan} size={16} strokeWidth={2.4} />
                  <Text className="text-cyan font-bold text-sm">Alterar</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      {editando && (
        <SeletorHorario
          titulo={editando.nome}
          hora={prefs[editando.hora] as number}
          minuto={prefs[editando.minuto] as number}
          onConfirmar={(hora, minuto) => {
            onChange({ ...prefs, [editando.hora]: hora, [editando.minuto]: minuto });
            setEditando(null);
          }}
          onFechar={() => setEditando(null)}
        />
      )}
    </View>
  );
}
