const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const fs         = require('fs');
const os         = require('os');
const initSqlJs  = require('sql.js');

const app  = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'agenda.db');

// ─── Middlewares ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/public')));

// ─── Frases motivacionais ─────────────────────────────────────────
const FRASES = [
  ['A organização é o alicerce do sucesso. Um dia bem planejado é meio caminho andado.', 'Benjamin Franklin'],
  ['Não espere por oportunidades extraordinárias. Aproveite ocasiões comuns e as torne grandes.', 'Orison Swett Marden'],
  ['A disciplina é a ponte entre metas e conquistas.', 'Jim Rohn'],
  ['Você não precisa ser grande para começar, mas precisa começar para ser grande.', 'Zig Ziglar'],
  ['O segredo do sucesso é começar.', 'Mark Twain'],
  ['Cada dia é uma nova oportunidade de crescer, aprender e realizar algo que importa.', 'Steve Maraboli'],
  ['Sonhos não funcionam a menos que você trabalhe neles.', 'John C. Maxwell'],
  ['A produtividade nunca é um acidente. É sempre resultado de comprometimento e foco.', 'Paul J. Meyer'],
  ['Pequenas ações diárias constroem grandes conquistas ao longo do tempo.', 'Robert Collier'],
  ['Comece onde você está. Use o que você tem. Faça o que você pode.', 'Arthur Ashe'],
  ['O sucesso é a soma de pequenos esforços repetidos dia após dia.', 'Robert Collier'],
  ['Não é a montanha à frente que te desgasta, mas a pedra no sapato.', 'Muhammad Ali'],
  ['Planejamento sem ação é um sonho. Ação sem planejamento é um pesadelo.', 'Provérbio Japonês'],
  ['A melhor maneira de prever o futuro é criá-lo.', 'Peter Drucker'],
  ['Foque no progresso, não na perfeição.', 'Bill Phillips'],
  ['Uma tarefa feita hoje é uma preocupação a menos amanhã.', 'Desconhecido'],
  ['O tempo que você aproveita é o tempo que não foi desperdiçado.', 'Bertrand Russell'],
  ['Acredite que você pode e você já está na metade do caminho.', 'Theodore Roosevelt'],
  ['Grandes realizações vêm de pequenos e consistentes passos.', 'Desconhecido'],
  ['A chave não é priorizar o que está na agenda, mas organizar suas prioridades.', 'Stephen Covey'],
  ['A persistência realiza o impossível.', 'Provérbio'],
  ['Cada tarefa concluída é uma vitória. Celebre seu progresso.', 'Desconhecido'],
  ['Organize sua vida para que cada dia te aproxime de quem você quer ser.', 'Robin Sharma'],
  ['A forma como você faz qualquer coisa é a forma como você faz tudo.', 'Tom Waits'],
  ['Sua única limitação é aquela que você estabelece em sua própria mente.', 'Napoleon Hill'],
  ['Uma boa organização é um ato de otimismo sobre o futuro.', 'Desconhecido'],
  ['Um passo de cada vez leva ao destino certo.', 'Emily Dickinson'],
  ['O sucesso pertence a quem faz, não a quem planeja fazer.', 'Desconhecido'],
  ['Todo grande empreendimento começa com determinação e uma lista de tarefas.', 'Desconhecido'],
  ['Vença seus dias e seus dias vencerão por você.', 'Desconhecido'],
  ['Seja fiel às suas metas — elas te guiam mesmo quando a motivação some.', 'Desconhecido']
];

// ─── Banco de dados ───────────────────────────────────────────────
let db;

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      category   TEXT    NOT NULL DEFAULT 'pessoal',
      due_date   TEXT,
      done       INTEGER NOT NULL DEFAULT 0,
      created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
    );
    CREATE TABLE IF NOT EXISTS quotes (
      id     INTEGER PRIMARY KEY AUTOINCREMENT,
      text   TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT 'Desconhecido'
    );
  `);

  const row = db.exec('SELECT COUNT(*) as n FROM quotes');
  const count = row[0]?.values[0][0] ?? 0;
  if (count === 0) {
    const stmt = db.prepare('INSERT INTO quotes (text, author) VALUES (?, ?)');
    FRASES.forEach(([text, author]) => stmt.run([text, author]));
    stmt.free();
    saveDb();
  }
}

// ─── Helpers ──────────────────────────────────────────────────────
function queryAll(sql, params = []) {
  const res = db.exec(sql, params);
  if (!res.length) return [];
  const { columns, values } = res[0];
  return values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  );
}
function queryOne(sql, params = []) {
  return queryAll(sql, params)[0] ?? null;
}
function rowToBool(t) {
  if (!t) return null;
  return { ...t, done: t.done === 1 };
}

// ─── Rotas de Tarefas ─────────────────────────────────────────────
app.get('/api/tasks', (req, res) => {
  const { filter, category } = req.query;
  let sql = 'SELECT * FROM tasks';
  const params = [];
  const conds  = [];

  if (filter === 'pending') conds.push('done = 0');
  if (filter === 'done')    conds.push('done = 1');
  if (category) { conds.push('category = ?'); params.push(category); }
  if (conds.length) sql += ' WHERE ' + conds.join(' AND ');
  sql += ' ORDER BY done ASC, created_at DESC';

  res.json(queryAll(sql, params).map(rowToBool));
});

app.post('/api/tasks', (req, res) => {
  const { name, category = 'pessoal', due_date } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'O nome é obrigatório.' });

  db.run('INSERT INTO tasks (name, category, due_date) VALUES (?, ?, ?)',
         [name.trim(), category, due_date || null]);
  saveDb();

  const id   = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
  const task = queryOne('SELECT * FROM tasks WHERE id = ?', [id]);
  res.status(201).json(rowToBool(task));
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const task = queryOne('SELECT * FROM tasks WHERE id = ?', [id]);
  if (!task) return res.status(404).json({ error: 'Tarefa não encontrada.' });

  const { name, category, due_date, done } = req.body;
  db.run(`
    UPDATE tasks SET
      name     = COALESCE(?, name),
      category = COALESCE(?, category),
      due_date = CASE WHEN ? IS NOT NULL THEN ? ELSE due_date END,
      done     = COALESCE(?, done)
    WHERE id = ?
  `, [
    name !== undefined ? name.trim() : null,
    category !== undefined ? category : null,
    due_date !== undefined ? due_date : null,
    due_date !== undefined ? due_date : null,
    done !== undefined ? (done ? 1 : 0) : null,
    id
  ]);
  saveDb();
  res.json(rowToBool(queryOne('SELECT * FROM tasks WHERE id = ?', [id])));
});

app.delete('/api/tasks/done/all', (req, res) => {
  const before = queryOne('SELECT COUNT(*) as n FROM tasks WHERE done = 1').n;
  db.run('DELETE FROM tasks WHERE done = 1');
  saveDb();
  res.json({ deleted: before });
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  if (!queryOne('SELECT id FROM tasks WHERE id = ?', [id]))
    return res.status(404).json({ error: 'Tarefa não encontrada.' });
  db.run('DELETE FROM tasks WHERE id = ?', [id]);
  saveDb();
  res.json({ message: 'Removida com sucesso.' });
});

// ─── Frase do Dia ─────────────────────────────────────────────────
app.get('/api/quote/today', (req, res) => {
  const total  = queryOne('SELECT COUNT(*) as n FROM quotes').n;
  const dayOfY = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const offset = (dayOfY % total) + 1;
  const quote  = queryOne('SELECT * FROM quotes WHERE id = ?', [offset])
              || queryOne('SELECT * FROM quotes LIMIT 1');
  res.json(quote);
});

// ─── Estatísticas ─────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const total   = queryOne('SELECT COUNT(*) as n FROM tasks').n;
  const done    = queryOne('SELECT COUNT(*) as n FROM tasks WHERE done = 1').n;
  const today   = new Date().toISOString().split('T')[0];
  const overdue = queryOne(
    "SELECT COUNT(*) as n FROM tasks WHERE done = 0 AND due_date < ?", [today]
  ).n;
  res.json({ total, done, pending: total - done, overdue });
});

// ─── Fallback SPA ─────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

// ─── Inicialização ────────────────────────────────────────────────
initDb().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    const ifaces = os.networkInterfaces();
    let localIP  = 'localhost';
    Object.values(ifaces).forEach(list =>
      list.forEach(i => { if (i.family === 'IPv4' && !i.internal) localIP = i.address; })
    );
    console.log('\n╔══════════════════════════════════════════╗');
    console.log('║       🗓  AGENDA PESSOAL — RODANDO        ║');
    console.log('╠══════════════════════════════════════════╣');
    console.log(`║  Local:   http://localhost:${PORT}           ║`);
    console.log(`║  Rede:    http://${localIP}:${PORT}      ║`);
    console.log('║  (use o IP de Rede no iPhone/Android)    ║');
    console.log('╚══════════════════════════════════════════╝\n');
  });
}).catch(err => { console.error('Erro ao iniciar banco:', err); process.exit(1); });
