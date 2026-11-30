import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { apiFetch } from './api';

// Define como a notificação aparece com o app aberto
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Tipo que espelha as preferências vindas da API
export type PreferenciasNotificacao = {
  cafe_ativo: boolean; cafe_hora: number; cafe_minuto: number;
  lanche_manha_ativo: boolean; lanche_manha_hora: number; lanche_manha_minuto: number;
  almoco_ativo: boolean; almoco_hora: number; almoco_minuto: number;
  lanche_tarde_ativo: boolean; lanche_tarde_hora: number; lanche_tarde_minuto: number;
  jantar_ativo: boolean; jantar_hora: number; jantar_minuto: number;
  ceia_ativo: boolean; ceia_hora: number; ceia_minuto: number;
};

// Preferências padrão usadas quando o usuário nunca configurou
export const PREFERENCIAS_PADRAO: PreferenciasNotificacao = {
  cafe_ativo: true, cafe_hora: 8, cafe_minuto: 0,
  lanche_manha_ativo: true, lanche_manha_hora: 10, lanche_manha_minuto: 30,
  almoco_ativo: true, almoco_hora: 12, almoco_minuto: 30,
  lanche_tarde_ativo: true, lanche_tarde_hora: 16, lanche_tarde_minuto: 0,
  jantar_ativo: true, jantar_hora: 19, jantar_minuto: 30,
  ceia_ativo: true, ceia_hora: 22, ceia_minuto: 0,
};

// Confere se a resposta do servidor é mesmo uma lista de preferências (e não uma mensagem de erro)
export const ehPreferencias = (dados: any): dados is PreferenciasNotificacao =>
  typeof dados?.cafe_ativo === 'boolean' && typeof dados?.ceia_hora === 'number';

// Cada refeição tem um identificador fixo: agendar de novo substitui o lembrete em vez de duplicar
const LEMBRETES = [
  { id: 'lembrete-cafe', chave: 'cafe', titulo: 'Café da Manhã', corpo: 'Já tomou seu café? Anote o que consumiu!' },
  { id: 'lembrete-lanche-manha', chave: 'lanche_manha', titulo: 'Lanche da Manhã', corpo: 'Pausa para um lanche leve! Mantenha a energia.' },
  { id: 'lembrete-almoco', chave: 'almoco', titulo: 'Almoço', corpo: 'Hora do almoço! Não esqueça de registrar no diário.' },
  { id: 'lembrete-lanche-tarde', chave: 'lanche_tarde', titulo: 'Lanche da Tarde', corpo: 'Hora do lanche da tarde! O que temos para agora?' },
  { id: 'lembrete-jantar', chave: 'jantar', titulo: 'Jantar', corpo: 'O que tivemos para o jantar? Mantenha o foco!' },
  { id: 'lembrete-ceia', chave: 'ceia', titulo: 'Ceia', corpo: 'Última refeição do dia. Hora de relaxar!' },
] as const;

// Agendar e cancelar passam por uma fila, para duas chamadas ao mesmo tempo não se atropelarem
let fila: Promise<unknown> = Promise.resolve();
const enfileirar = <T,>(tarefa: () => Promise<T>): Promise<T> => {
  const resultado = fila.then(tarefa);
  fila = resultado.catch(() => {});
  return resultado;
};

// Busca os horários do usuário no servidor e agenda um lembrete diário para cada refeição ativa.
// Devolve false (e mantém o que já estava agendado) se não houver permissão ou se a busca falhar.
export function configurarLembretesDiarios(usuarioId: string): Promise<boolean> {
  return enfileirar(async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.log('Permissão de notificação negada');
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Lembretes de Refeição',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#00D1FF',
        });
      }

      // Primeiro busca os horários; só mexe nos lembretes se a resposta for válida
      const prefs = await apiFetch(`/notificacoes/${usuarioId}`);
      if (!ehPreferencias(prefs)) return false;

      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const lembrete of LEMBRETES) {
        if (!prefs[`${lembrete.chave}_ativo`]) continue;
        await Notifications.scheduleNotificationAsync({
          identifier: lembrete.id,
          content: { title: lembrete.titulo, body: lembrete.corpo, sound: true },
          // O "type" é obrigatório: sem ele a notificação aparece na hora em vez de ser agendada
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: prefs[`${lembrete.chave}_hora`],
            minute: prefs[`${lembrete.chave}_minuto`],
            channelId: 'default',
          },
        });
      }
      return true;
    } catch (erro) {
      console.error('Erro ao agendar os lembretes:', erro);
      return false;
    }
  });
}

// Salva os horários no servidor. O apiFetch não lança erro em resposta de falha,
// então só é sucesso se o registro salvo voltar
export async function salvarPreferenciasNotificacao(usuarioId: string, prefs: PreferenciasNotificacao) {
  const salvo = await apiFetch('/notificacoes/', {
    method: 'PUT',
    body: JSON.stringify({ usuario_id: usuarioId, ...prefs }),
  });
  if (!salvo?.id) throw new Error('O servidor não confirmou a alteração');
}

// Cancela todos os lembretes agendados (usado ao sair da conta)
export function cancelarLembretes(): Promise<void> {
  return enfileirar(async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (erro) {
      console.error('Erro ao cancelar os lembretes:', erro);
    }
  });
}

// Mostra na hora uma notificação da comunidade (convite novo), se o usuário permitiu notificações
export async function avisarComunidade(titulo: string, corpo: string) {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: corpo, sound: true },
      trigger: Platform.OS === 'android' ? { channelId: 'default' } : null,
    });
  } catch (erro) {
    console.error('Erro ao mostrar a notificação da comunidade:', erro);
  }
}

// Lista as notificações que estão na bandeja do celular
export async function checarNotificacoesNaTela() {
  const notificacoesAtivas = await Notifications.getPresentedNotificationsAsync();
  return notificacoesAtivas;
}
