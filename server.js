const express = require('express');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// ------------------ Frontend ------------------
// Servíruje HTML soubory ze složky "frontend"
app.use(express.static(path.join(__dirname, 'frontend')));

// Přesměrování "/" na login.html
app.get('/', (req,res) => {
  res.sendFile(path.join(__dirname, 'frontend/login.html'));
});

// ------------------ Data ------------------

// Načtení dat ze souboru
function loadData() {
  if(!fs.existsSync('data.json')) {
    fs.writeFileSync('data.json', JSON.stringify({users:[], chat:[], comments:[]}, null, 2));
  }
  let rawData = fs.readFileSync('data.json');
  return JSON.parse(rawData);
}

// Uložení dat
function saveData(data) {
  fs.writeFileSync('data.json', JSON.stringify(data, null, 2));
}

// ------------------ API ------------------

app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  let data = loadData();
  if(data.users.find(u => u.email === email)) return res.status(400).json({error:"Email už existuje"});
  const newUser = { name, email, password, tokens: 200, photo: "" };
  data.users.push(newUser);
  saveData(data);
  res.json({message:"Registrováno"});
});

app.post('/api/login', (req,res) => {
  const { email, password } = req.body;
  let data = loadData();
  const user = data.users.find(u => u.email === email && u.password === password);
  if(!user) return res.status(400).json({error:"Špatné přihlášení"});
  res.json(user);
});

// Chat
app.get('/api/chat', (req,res) => {
  let data = loadData();
  res.json(data.chat);
});

app.post('/api/chat', (req,res) => {
  const { user, text } = req.body;
  let data = loadData();
  const msg = { user, text, time: new Date().toLocaleTimeString() };
  data.chat.push(msg);
  saveData(data);
  res.json(msg);
});

// Komentáře
app.get('/api/comments', (req,res) => {
  let data = loadData();
  res.json(data.comments);
});

app.post('/api/comments', (req,res) => {
  const { user, text } = req.body;
  let data = loadData();
  const comment = { user, text, time: new Date().toLocaleString() };
  data.comments.push(comment);
  saveData(data);
  res.json(comment);
});

// Vyhledávání profilů
app.get('/api/search', (req,res) => {
  const q = (req.query.q || "").toLowerCase();
  let data = loadData();
  const results = data.users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  res.json(results);
});

// ------------------ Spuštění serveru ------------------
app.listen(PORT, () => {
  console.log(`Server běží na http://localhost:${PORT}`);
});
