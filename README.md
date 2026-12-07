# Letmeask

Salas de perguntas e respostas ao vivo. Quem cria a sala entra com a conta Google, compartilha o código e recebe as perguntas do público em tempo real. Os participantes votam nas perguntas que querem ver respondidas, e quem administra a sala destaca, marca como respondida ou remove.

**Demo:** https://letmeask-26580.web.app

![Letmeask](https://i.imgur.com/aRkwDjM.png)

Comecei este projeto em 2021, durante a NLW da Rocketseat, e acrescentei por conta própria o modo escuro automático, os avisos na tela e o redirecionamento do administrador. Em 2026 voltei nele: as dependências antigas não instalavam mais nas versões atuais do Node, o deploy automático nunca chegava a gerar o build e havia falhas de lógica e de segurança. Esta é a versão revisada.

## O que o app faz

- Login com Google.
- Criação de sala e código para compartilhar (também aceita colar o link da sala).
- Perguntas e votos em tempo real, ordenados por destaque e por número de votos.
- Painel de quem criou a sala: destacar e tirar destaque, marcar como respondida e reabrir, excluir e encerrar a sala.
- Cada estado tem cor e selo próprios: roxo para destaque, verde para respondida, vermelho para excluir. Os botões mostram o nome da ação ao passar o mouse.
- Sala encerrada continua visível, mas não recebe novas perguntas.
- Modo escuro automático, conforme o sistema operacional, e layout que funciona no celular.

## O que mudou na revisão

**Funcionamento**
- Ao encerrar a sala, a data era gravada como objeto `Date`, que o Firebase salva como vazio. A sala nunca ficava encerrada de verdade. Agora vai em formato ISO.
- Abrir o link de uma sala inexistente quebrava a página inteira. Agora aparece uma tela de "sala não encontrada", e endereços desconhecidos têm uma página própria.
- Entrar numa sala encerrada mostrava o aviso, mas entrava assim mesmo.
- O botão "faça seu login" da sala não fazia nada, e o aviso "pergunta enviada" aparecia mesmo quando o envio falhava.
- Qualquer pessoa conseguia abrir o painel de administrador de qualquer sala. Agora só quem criou.
- Fechar a janela de login do Google gerava erro sem tratamento. Contas Google sem foto travavam o login. Agora recebem um avatar com as iniciais.
- No modo escuro, o texto das perguntas destacadas ficava branco sobre fundo claro.

**Segurança (regras do Realtime Database)**
- As regras comparavam o dono da sala com `auth.id`, que não existe (o correto é `auth.uid`). Além disso, uma permissão de escrita no nível de `rooms` liberava tudo abaixo dela, e qualquer pessoa logada podia apagar ou alterar salas e perguntas dos outros.
- As regras novas permitem que só o dono altere a sala e as perguntas. Os participantes só criam perguntas, enquanto a sala estiver aberta, e só registram ou removem o próprio voto. Os dados são validados: título com até 100 caracteres e pergunta com até 1000.

**Base técnica**
- Create React App e `node-sass`, ambos descontinuados, foram trocados por Vite e `sass`.
- React 17 para 18, React Router 5 para 6, Firebase 8 para 10 (API modular), TypeScript 5.
- A configuração do Firebase saiu do código e foi para variáveis de ambiente.
- O GitHub Actions publicava a pasta `build` sem nunca gerar o build. Agora instala, compila e publica no Firebase Hosting a cada push na `main`.

## Tecnologias

React 18, TypeScript, Vite, Sass, Firebase (Authentication, Realtime Database e Hosting), React Router e React Toastify. Deploy com GitHub Actions.

## Como rodar

Pré-requisitos: Node.js 20 ou mais novo e um projeto no Firebase com login Google e Realtime Database ativados.

```bash
git clone https://github.com/claudio-42/letmeask
cd letmeask
npm install
```

Copie `.env.example` para `.env.local` e preencha com a configuração web do seu projeto (Console do Firebase > Configurações do projeto > Seus apps). Depois:

```bash
npm run dev
```

Para publicar as regras do banco, rode `npx firebase-tools deploy --only database`.

## Deploy

O workflow `.github/workflows/firebase-hosting-merge.yml` publica no Firebase Hosting a cada push na `main`. Ele usa:

- o segredo `FIREBASE_SERVICE_ACCOUNT_LETMEASK_26580`, criado pelo `firebase init hosting:github`;
- as variáveis `VITE_FIREBASE_*` do repositório, em Settings > Secrets and variables > Actions > Variables.

## Licença

MIT
