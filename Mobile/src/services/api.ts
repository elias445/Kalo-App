import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from '../config/api';

// Quem quiser saber que a sessão expirou se inscreve aqui (o AppContext, para voltar ao login)
let avisarSessaoExpirada: (() => void) | null = null;
export const aoExpirarSessao = (callback: () => void) => {
  avisarSessaoExpirada = callback;
  return () => {
    if (avisarSessaoExpirada === callback) avisarSessaoExpirada = null;
  };
};

// Apaga a sessão do celular e avisa o app
async function expirarSessao() {
  await AsyncStorage.multiRemove(['@kalo_token', '@kalo_refresh_token', '@kalo_id', '@kalo_perfil']);
  avisarSessaoExpirada?.();
}

// Trava para evitar múltiplas chamadas simultâneas de renovação
let promessaDeRenovacao: Promise<string | null> | null = null;

// Tenta renovar o token de acesso usando o refresh token (sessão rotativa)
async function renovarTokenAcesso(): Promise<string | null> {
  if (promessaDeRenovacao) return promessaDeRenovacao;

  promessaDeRenovacao = (async () => {
    try {
      const [refreshToken, tokenAtual] = await Promise.all([
        AsyncStorage.getItem('@kalo_refresh_token'),
        AsyncStorage.getItem('@kalo_token'),
      ]);
      if (!refreshToken) {
        // Sessão antiga, salva sem token de renovação: não há como renovar
        if (tokenAtual) await expirarSessao();
        return null;
      }

      const apiUrl = getApiUrl();
      const resposta = await fetch(`${apiUrl}/usuarios/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      // Só o 401 significa sessão inválida; erro do servidor ou de rede mantém o usuário logado
      if (resposta.status === 401) {
        await expirarSessao();
        return null;
      }
      if (!resposta.ok) return null;

      const dados = await resposta.json();
      if (dados.token && dados.refresh_token) {
        await AsyncStorage.setItem('@kalo_token', dados.token);
        await AsyncStorage.setItem('@kalo_refresh_token', dados.refresh_token);
        return dados.token;
      }
      return null;
    } catch {
      return null;
    } finally {
      promessaDeRenovacao = null;
    }
  })();

  return promessaDeRenovacao;
}

// Faz a requisição ao servidor com renovação automática e silenciosa do token
export const apiFetch = async (endpoint: string, options?: RequestInit) => {
  let token = await AsyncStorage.getItem('@kalo_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const apiUrl = getApiUrl();
  let response = await fetch(`${apiUrl}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options?.headers,
    },
  });

  // Se o token expirou (401) em rotas autenticadas, tenta renovar silenciosamente e repetir a chamada
  if (response.status === 401 && token && !endpoint.includes('/usuarios/login') && !endpoint.includes('/usuarios/refresh')) {
    const novoToken = await renovarTokenAcesso();
    if (novoToken) {
      headers['Authorization'] = `Bearer ${novoToken}`;
      response = await fetch(`${apiUrl}${endpoint}`, {
        ...options,
        headers: {
          ...headers,
          ...options?.headers,
        },
      });
    }
  }

  return response.json();
};
