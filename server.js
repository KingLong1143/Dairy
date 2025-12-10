const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Подключение к MongoDB
mongoose.connect('mongodb://localhost:27017/e-diary', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Схемы данных
const userSchema = new mongoose.Schema({
  id: Number,
  name: String,
  login: String,
  password: String,
  role: String,
  createdAt: Date,
  updatedAt: Date,
  deviceId: String
});

const gradeSchema = new mongoose.Schema({
  id: Number,
  studentId: Number,
  subject: String,
  value: String,
  date: String,
  teacherId: Number,
  createdAt: Date,
  updatedAt: Date,
  deviceId: String
});

const scheduleSchema = new mongoose.Schema({
  subject: String,
  time: String,
  day: String,
  createdAt: Date,
  updatedAt: Date,
  deviceId: String
});

const User = mongoose.model('User', userSchema);
const Grade = mongoose.model('Grade', gradeSchema);
const Schedule = mongoose.model('Schedule', scheduleSchema);

// API endpoints
app.post('/api/sync', async (req, res) => {
  try {
    const { syncQueue, deviceId, userId } = req.body;
    const results = [];
    
    for (const item of syncQueue) {
      if (item.action === 'create') {
        let model;
        if (item.type === 'user') model = User;
        else if (item.type === 'grade') model = Grade;
        else if (item.type === 'schedule') model = Schedule;
        
        if (model) {
          const existing = await model.findOne({ id: item.data.id });
          if (!existing) {
            await model.create(item.data);
            results.push({ id: item.id, status: 'created' });
          } else {
            results.push({ id: item.id, status: 'already_exists' });
          }
        }
      }
    }
    
    // Получаем обновленные данные для клиента
    const users = await User.find();
    const grades = await Grade.find();
    const schedules = await Schedule.find();
    
    res.json({
      success: true,
      results,
      data: {
        users,
        grades,
        schedules
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/data', async (req, res) => {
  try {
    const users = await User.find();
    const grades = await Grade.find();
    const schedules = await Schedule.find();
    
    res.json({
      success: true,
      data: { users, grades, schedules }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


const BIN_ID = "69395303ae596e708f8ff9c6 ";
const API_KEY = "$2a$10$hdfLM/FtuIVN4kCG0IXgfeXeTfLFFRLyCMV929.Wm3jlbkKg/aEje";

// ===== Считать текст =====
function loadText() {
  fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
    headers: { "X-Master-Key": API_KEY }
  })
  .then(r => r.json())
  .then(data => {
    document.getElementById("output").value = data.record.text;
  });
}

// ===== Сохранить текст =====
function saveText() {
  const txt = document.getElementById("output").value;

  fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": API_KEY
    },
    body: JSON.stringify({ text: txt })
  });
}