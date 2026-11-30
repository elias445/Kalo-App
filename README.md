# Kalo - Treino, Dieta e Competição em um só app

![Status do Projeto](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/NativeWind_v4-38B2AC?logo=tailwind-css&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

O **Kalo** é um aplicativo mobile que reúne em um só lugar o que normalmente exige vários apps de fitness: **plano de treino**, **contador de calorias e macros**, **acompanhamento de evolução** e **competição entre amigos**.

A ideia é que o usuário informe seus dados e seu objetivo, receba um plano personalizado e acompanhe tudo (treinos, alimentação, peso) em uma interface moderna, em tema escuro com a identidade visual "Azul Elétrico". Na aba **Comunidade**, ele pode desafiar amigos e disputar um ranking.

## Funcionalidades

### Conta e onboarding
* **Login e cadastro**, com validação de campos, medidor de força da senha e **@usuário** único, conferido enquanto é digitado.
* **Sessão segura** com tokens JWT (acesso de 15 minutos e renovação de 7 dias).
* **Desbloqueio por biometria** (digital ou rosto), opcional.
* **Onboarding obrigatório** com dados biométricos (sexo, idade, altura, peso), objetivo, nível de experiência e dias de treino (de 1 a 7).
* **Plano gerado** com meta diária de calorias e macronutrientes (equação de Mifflin-St Jeor com fator de atividade e ajuste pelo objetivo) e a divisão semanal de treino.
* **Lembretes de refeição** configurados já no primeiro acesso.

### Início
* Anel de calorias consumidas x meta, com o quanto ainda resta no dia.
* Macros (carboidratos, proteínas e gorduras) com barras de progresso.
* Prévia do treino do dia, com tempo e gasto estimados, ou aviso de dia de descanso.
* Sino que avisa sobre lembretes pendentes na central de notificações.

### Treino
* **Cronograma semanal** com seletor de dias, divisão do dia e exercícios numerados com séries e repetições.
* **Plano automático** montado a partir do objetivo, do nível e dos dias escolhidos.
* **Sua semana:** escolha dos grupos musculares (ou descanso) de cada dia.
* **Substituição de exercícios** por outros do catálogo, adição de novos exercícios e remoção.
* **Detalhes do exercício** com imagem, passo a passo, equipamento e mapa dos músculos trabalhados.
* **Registro do treino do dia** com checklist e progresso, que conta para a frequência, o ranking e o feed.

### Dieta
* Seis refeições (café da manhã, lanche da manhã, almoço, lanche da tarde, jantar e ceia) em uma grade única, sem rolagem.
* Resumo do dia com anel de progresso, total consumido e calorias restantes.
* Detalhe de cada refeição, com remoção de alimentos.
* Busca de alimentos na base **TACO** e no **Open Food Facts** (industrializados), com lista de recentes e informações nutricionais.
* Quantidade em gramas, cálculo de kcal da porção e adição direta na refeição escolhida.
* O diário vira o dia às **4h da manhã**.

### Comunidade
* **Amigos:** convite por código (compartilhável) ou por @usuário, com busca, aceite, recusa e remoção.
* **Novo desafio:** nome, duração (7, 14, 30 ou 60 dias) e amigos convidados. Quem criou pode convidar mais pessoas depois, e os participantes podem sair.
* **Desafio ativo** com progresso em dias e sua posição no ranking.
* **Ranking** com pódio dos três primeiros, lista completa e regras de pontuação.
* **Atividade:** feed com os treinos dos amigos e curtidas.
* Avisos de convites por notificação e número de pendências na aba.

| Ação | Pontos |
|---|---|
| Treino concluído | +50 |
| Meta de calorias cumprida (entre 90% e 110%) | +30 |
| Sequência de treinos | +10 por dia |

Os pontos são calculados no servidor, a partir do primeiro dia do desafio.

### Perfil e evolução
* @usuário e objetivo em destaque.
* Gráfico de peso corporal em área, com registro de novos pesos.
* Estatísticas rápidas (treinos, sequência e variação de peso).
* Calendário de frequência de treino, com consistência e sequência de dias.

### Configurações
* Edição de perfil (nome, sexo, idade, altura, objetivo, nível e dias de treino). Mudar objetivo, nível ou dias refaz o plano de treino.
* Lembretes de refeição: liga ou desliga cada refeição e escolhe o horário.
* Ativação ou desativação da biometria e saída da conta.

---

## Recursos do Dispositivo

| Recurso | Uso no app | Biblioteca |
|---|---|---|
| Notificações locais | Lembretes diários das refeições e avisos de convites | `expo-notifications` |
| Biometria | Desbloqueio do app por digital ou rosto | `expo-local-authentication` |

As notificações são agendadas no próprio aparelho, sem serviço externo de envio.

---

## Tecnologias Utilizadas

**Mobile (Front-end)**
- **Framework:** React Native 0.86
- **Plataforma e build:** Expo (SDK 57) e EAS Build
- **Linguagem:** TypeScript
- **Estilização:** NativeWind v4 (Tailwind CSS)
- **Navegação:** React Navigation 7 (Bottom Tabs e Native Stack)
- **Gráficos e ícones:** React Native Gifted Charts, React Native SVG e Lucide React Native
- **Gradientes:** Expo Linear Gradient
- **Armazenamento local:** Async Storage
- **Recursos do aparelho:** Expo Notifications e Expo Local Authentication

**Back-end (API)**
- **Linguagem:** Python 3
- **Framework:** FastAPI
- **Banco de Dados:** PostgreSQL
- **ORM:** SQLAlchemy (Mapeamento de dados)
- **Validação:** Pydantic (Schemas)
- **Segurança:** PyJWT (autenticação), Passlib e Bcrypt (criptografia de senhas)
- **Servidor:** Uvicorn

**Fontes de dados**
- **Alimentos:** Tabela TACO (NEPA/UNICAMP) e Open Food Facts
- **Exercícios:** catálogo do wger

---

## API

Com o servidor ligado, a documentação interativa de todas as rotas fica em `http://localhost:8000/docs`.

| Módulo | Rotas |
|---|---|
| Usuários | `GET /usuarios/disponivel` · `POST /usuarios/cadastro` · `POST /usuarios/login` · `POST /usuarios/refresh` · `PUT /usuarios/onboarding` · `PUT /usuarios/perfil` |
| Treinos | `GET /treinos/` · `POST /treinos/` · `POST /treinos/gerar` · `POST /treinos/concluir` · `GET /treinos/frequencia` · `PUT /treinos/semana` · `PUT /treinos/{id}` · `DELETE /treinos/{id}` |
| Exercícios | `GET /exercicios/buscar` |
| Alimentos | `GET /alimentos/buscar` |
| Refeições | `GET /refeicoes/usuario/{id}` · `POST /refeicoes/` · `DELETE /refeicoes/{id}` |
| Medidas | `GET /medidas/usuario/{id}` · `POST /medidas/` |
| Amigos | `GET /amigos/` · `GET /amigos/buscar` · `POST /amigos/convidar` · `POST /amigos/{id}/aceitar` · `POST /amigos/{id}/recusar` · `DELETE /amigos/{id}` |
| Desafios | `GET /desafios/` · `POST /desafios/` · `POST /desafios/{id}/convidar` · `GET /desafios/{id}/ranking` · `POST /desafios/{id}/aceitar` · `POST /desafios/{id}/recusar` |
| Feed | `GET /feed/` · `POST /feed/{id}/curtir` |
| Notificações | `GET /notificacoes/{id}` · `PUT /notificacoes/` |

As regras de cada rota ficam em `Back-end/app/use_cases/`.

---

## Banco de Dados

| Área | Tabelas |
|---|---|
| Conta | `usuarios`, `preferencias_notificacao` |
| Treino | `exercicios`, `treinos_planejados`, `sessoes_treino` |
| Alimentação e evolução | `alimentos`, `diario_alimentos`, `historico_medidas` |
| Comunidade | `amizades`, `desafios`, `desafio_participantes`, `atividades`, `curtidas` |

As tabelas são criadas automaticamente quando a API inicia, e as bases de alimentos e de exercícios são carregadas na primeira execução.

---

## Estrutura do Projeto

A arquitetura do projeto é dividida em duas aplicações independentes: o aplicativo móvel (`Mobile/`) e o servidor da API (`Back-end/`), além da documentação do sistema (`docs/`).

```text
Kalo-App/
├── Back-end/                        # API RESTful e Banco de Dados
│   ├── app/
│   │   ├── main.py                  # Ponto de entrada e inicialização do servidor
│   │   ├── database.py              # Configuração da conexão com o PostgreSQL
│   │   ├── security.py              # Senhas e tokens JWT
│   │   ├── data/                    # Bases de alimentos (TACO) e exercícios (wger)
│   │   ├── models/                  # Tabelas do banco de dados (SQLAlchemy)
│   │   ├── schemas/                 # Validação de dados (Pydantic)
│   │   ├── routers/                 # Controladores e rotas da API (Endpoints)
│   │   └── use_cases/               # Lógica e regras de negócio centralizadas
│   ├── scripts/                     # Script que gera a base de exercícios
│   └── requirements.txt             # Dependências do Python
│
├── Mobile/                          # Aplicativo Mobile
│   ├── App.tsx                      # Navegação (stack + abas) e providers
│   ├── app.json                     # Configuração do Expo (nome, ícones e plugins)
│   ├── eas.json                     # Perfis de build na nuvem
│   ├── assets/                      # Ícones e logo
│   └── src/
│       ├── components/              # Design system: Screen, Card, botões, anel de progresso...
│       ├── config/api.ts            # Endereço da API
│       ├── context/                 # Estado global: sessão, perfil, treinos, refeições e comunidade
│       ├── data/                    # Tipos e listas fixas do app
│       ├── screens/                 # Telas do app
│       ├── services/                # Chamadas à API, biometria, notificações e recentes
│       ├── utils/                   # Metas de calorias e macros e controle de datas
│       └── theme.ts                 # Tokens de cor, gradientes e sombras
│
└── docs/                            # Documentação do projeto
    ├── diagrama-casos-de-uso.puml   # Código fonte PlantUML
    ├── diagrama-casos-de-uso.png    # Imagem do diagrama de casos de uso
    ├── diagrama-de-classes.puml     # Código fonte PlantUML
    ├── diagrama-de-classes.png      # Imagem do diagrama de classes
    └── logo/                        # Arquivos da logo
```
---

## Identidade Visual

Tema escuro "Azul Elétrico", com cartões em gradiente, rótulos em caixa-alta e destaques em ciano.

| Token | Cor |
|---|---|
| Fundo | `#07090E` |
| Cartões | `#0E131B` |
| Ciano (destaque) | `#00D1FF` |
| Azul (gradiente) | `#0A5CFF` |
| Texto secundário | `#8B94A7` |

As cores ficam em `tailwind.config.js` e `src/theme.ts`.

---

## Planejamento Visual e Funcional

A interface foi baseada em protótipos de baixa e alta fidelidade focados em experiência do usuário (UX) e interface (UI) no padrão Dark Mode.

### Protótipo (Figma)

[![Figma](https://img.shields.io/badge/Figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/proto/TWBbVmefg299gUVtsBPupZ/Kalo?node-id=1-2&p=f&t=S49Xn38qj1lSBEF2-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1)

### Diagrama de Caso de Uso

Interações do usuário com as funcionalidades centrais do sistema.

![Diagrama de Caso de Uso](./docs/diagrama-casos-de-uso.png)

### Diagrama de Classes

Estrutura dos dados do sistema e as relações entre eles.

![Diagrama de Classes](./docs/diagrama-de-classes.png)

---

## Pré-requisitos

* [Git](https://git-scm.com/)
* [Node.js](https://nodejs.org/) (versão LTS recomendada)
* [Python](https://www.python.org/) 3.12
* [PostgreSQL](https://www.postgresql.org/)
* [Android Studio](https://developer.android.com/studio), com um emulador ou um celular Android
* JDK 21 (versões mais novas do Java podem quebrar a compilação)

---

## Instalando e Rodando o Projeto

**1. Clone o repositório e entre na pasta do projeto:**

```bash
git clone https://github.com/elias445/Kalo-App.git
cd Kalo-App
```

### Servidor (API)

**2. Crie o banco de dados no PostgreSQL:**

```sql
CREATE DATABASE kalo;
```

**3. Crie o arquivo `Back-end/.env`:**

```env
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/kalo
SECRET_KEY=uma_chave_longa_e_aleatoria
```

**4. Instale as dependências em um ambiente virtual:**

```bash
cd Back-end
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Linux ou macOS
pip install -r requirements.txt
```

**5. Inicie a API:**

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Aplicativo

**6. Em outro terminal, instale as dependências do app:**

```bash
cd Mobile
npm install
```

**7. Crie o arquivo `Mobile/.env` com o endereço da API:**

```env
# Emulador Android
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000

# Celular físico na mesma rede Wi-Fi: use o IP do computador
# EXPO_PUBLIC_API_URL=http://192.168.0.10:8000
```

**8. Compile e abra o app (na primeira vez):**

```bash
npx expo run:android
```

Nas próximas vezes, basta iniciar o servidor de desenvolvimento e abrir o app já instalado:

```bash
npm start
```

**Primeiro acesso:** crie uma conta pela tela de cadastro.

**Trocar o endereço da API sem recompilar:** na tela de login, toque 5 vezes na logo.

---

## Gerando o Arquivo de Instalação

**APK assinado, na nuvem (EAS Build).** Requer uma conta na Expo, que cria e guarda a chave de assinatura. Antes, ajuste em `Mobile/eas.json` o endereço da API.

```bash
cd Mobile
npx eas-cli@latest build --platform android --profile preview
```

**APK local, apenas para testes** (assinado com a chave de depuração):

```bash
cd Mobile
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

O arquivo é criado em `Mobile/android/app/build/outputs/apk/release/`. No Windows, use `.\gradlew.bat assembleRelease`.

---

## Equipe de Desenvolvimento

* [Elias Manuel Fonseca Moreira](https://github.com/elias445) - Desenvolvedor
* [João Vitor Farias de Amorim](https://github.com/joaovitor-9) - Desenvolvedor
