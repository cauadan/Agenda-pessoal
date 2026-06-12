# 🗓 Agenda Pessoal

Sistema completo de agenda com frontend, backend Node.js e banco de dados SQLite.
Funciona no computador, iPhone e qualquer dispositivo na mesma rede Wi-Fi.

---

## 📁 Estrutura do Projeto

```
agenda/
├── backend/
│   ├── server.js       ← Servidor Express + API REST
│   ├── package.json    ← Dependências Node.js
│   └── agenda.db       ← Banco de dados SQLite (criado automaticamente)
├── frontend/
│   └── public/
│       └── index.html  ← Interface completa (SPA)
└── README.md
```

---

## 🚀 Como Rodar (primeira vez)

### 1. Instalar o Node.js (se ainda não tiver)
- Acesse: https://nodejs.org
- Baixe a versão **LTS** e instale normalmente.
- Para verificar: abra o terminal e rode `node -v`

### 2. Instalar as dependências do projeto
```bash
cd agenda/backend
npm install
```

### 3. Iniciar o servidor
```bash
node server.js
```

Você verá algo assim no terminal:
```
╔══════════════════════════════════════════╗
║       🗓  AGENDA PESSOAL — RODANDO        ║
╠══════════════════════════════════════════╣
║  Local:   http://localhost:3000           ║
║  Rede:    http://192.168.1.X:3000         ║
║  (use o IP de Rede no iPhone/Android)    ║
╚══════════════════════════════════════════╝
```

### 4. Acessar no Navegador
- **No computador:** abra `http://localhost:3000`
- **No iPhone/iPad:** abra o Safari e acesse `http://192.168.1.X:3000`
  (use o IP que aparece no terminal — computador e celular precisam estar no mesmo Wi-Fi)

---

## 📱 Instalar como App no iPhone (PWA)

1. Abra `http://192.168.1.X:3000` no **Safari** do iPhone
2. Toque no botão **Compartilhar** (quadrado com seta para cima)
3. Selecione **"Adicionar à Tela de Início"**
4. Toque em **Adicionar**

O app aparecerá na tela inicial do iPhone como um aplicativo nativo!

---

## 🌐 Subir na Web (Deploy gratuito)

### Opção 1 — Railway (Recomendado, mais fácil)
1. Crie conta em https://railway.app
2. Clique em "New Project" → "Deploy from GitHub"
3. Faça upload da pasta `agenda/` no GitHub primeiro
4. Configure: Root Directory = `backend`, Start Command = `node server.js`
5. Sua agenda ficará em `https://seu-app.railway.app`

### Opção 2 — Render
1. Crie conta em https://render.com
2. New → Web Service → conecte seu repositório GitHub
3. Root Directory: `backend`
4. Start Command: `node server.js`

### Opção 3 — Fly.io
```bash
cd agenda/backend
npm install -g flyctl
fly launch
fly deploy
```

---

## 🔌 API REST (endpoints disponíveis)

| Método | Rota                    | Descrição                       |
|--------|-------------------------|---------------------------------|
| GET    | /api/tasks              | Listar todas as tarefas         |
| GET    | /api/tasks?filter=done  | Listar concluídas               |
| GET    | /api/tasks?filter=pending | Listar pendentes              |
| GET    | /api/tasks?category=estudo | Filtrar por categoria        |
| POST   | /api/tasks              | Criar nova tarefa               |
| PATCH  | /api/tasks/:id          | Atualizar tarefa (toggle, editar)|
| DELETE | /api/tasks/:id          | Remover tarefa                  |
| DELETE | /api/tasks/done/all     | Remover todas as concluídas     |
| GET    | /api/quote/today        | Frase motivacional do dia       |
| GET    | /api/stats              | Estatísticas gerais             |

---

## 🛠 Tecnologias

| Camada    | Tecnologia                        |
|-----------|-----------------------------------|
| Frontend  | HTML5, CSS3, JavaScript vanilla   |
| Backend   | Node.js + Express                 |
| Banco     | SQLite (via better-sqlite3)       |
| Deploy    | Railway / Render / Fly.io         |

---

## ✨ Funcionalidades

- ✅ Adicionar tarefas com categoria e prazo
- ✅ Marcar como concluída / pendente
- ✅ Editar tarefas existentes
- ✅ Deletar tarefas individualmente ou limpar todas as concluídas
- ✅ Filtrar por status (pendente, feita) ou categoria
- ✅ Indicador visual de tarefas atrasadas
- ✅ Barra de progresso geral
- ✅ Frase motivacional diferente a cada dia
- ✅ Modo escuro automático (segue o sistema)
- ✅ Design responsivo para mobile e desktop
- ✅ Instalável como app no iPhone/Android (PWA)
- ✅ Banco de dados persistente (SQLite local)

---

## 💡 Dicas

- O arquivo `agenda.db` é criado automaticamente na primeira execução.
- Para **resetar** o banco, basta deletar o arquivo `agenda.db`.
- O servidor fica ativo enquanto o terminal estiver aberto. Para parar, pressione `Ctrl+C`.
- Para deixar rodando em segundo plano no Mac/Linux: `nohup node server.js &`
