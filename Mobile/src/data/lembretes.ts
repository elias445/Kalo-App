import type { LucideIcon } from 'lucide-react-native';
import { ICONES_REFEICAO } from '../components/iconesRefeicao';
import type { PreferenciasNotificacao } from '../services/notifications';

// Refeições com lembrete: nome, ícone e os campos de cada uma nas preferências
export type RefeicaoLembrete = {
  nome: string;
  icone: LucideIcon;
  ativo: keyof PreferenciasNotificacao;
  hora: keyof PreferenciasNotificacao;
  minuto: keyof PreferenciasNotificacao;
};

export const REFEICOES_LEMBRETE: RefeicaoLembrete[] = [
  { nome: 'Café da manhã', icone: ICONES_REFEICAO['Café da manhã'], ativo: 'cafe_ativo', hora: 'cafe_hora', minuto: 'cafe_minuto' },
  { nome: 'Lanche da manhã', icone: ICONES_REFEICAO['Lanche da manhã'], ativo: 'lanche_manha_ativo', hora: 'lanche_manha_hora', minuto: 'lanche_manha_minuto' },
  { nome: 'Almoço', icone: ICONES_REFEICAO['Almoço'], ativo: 'almoco_ativo', hora: 'almoco_hora', minuto: 'almoco_minuto' },
  { nome: 'Lanche da tarde', icone: ICONES_REFEICAO['Lanche da tarde'], ativo: 'lanche_tarde_ativo', hora: 'lanche_tarde_hora', minuto: 'lanche_tarde_minuto' },
  { nome: 'Jantar', icone: ICONES_REFEICAO['Jantar'], ativo: 'jantar_ativo', hora: 'jantar_hora', minuto: 'jantar_minuto' },
  { nome: 'Ceia', icone: ICONES_REFEICAO['Ceia'], ativo: 'ceia_ativo', hora: 'ceia_hora', minuto: 'ceia_minuto' },
];

// Horário no formato 08:00
export const formatarHorario = (hora: number, minuto: number) =>
  `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`;
