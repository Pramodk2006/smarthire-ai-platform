import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'applications.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([] , null, 2));
  }
}

function readApplications() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeApplications(list) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

app.get('/api/applications', (req, res) => {
  const apps = readApplications();
  res.json(apps);
});

app.post('/api/applications', (req, res) => {
  const body = req.body || {};
  const apps = readApplications();
  const id = Date.now().toString();
  const newApp = {
    id,
    ...body,
    appliedDate: body.appliedDate || new Date().toISOString().split('T')[0],
    lastUpdate: new Date().toISOString().split('T')[0]
  };
  apps.unshift(newApp);
  writeApplications(apps);
  res.status(201).json(newApp);
});

app.put('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  console.log(`PUT request - ID: ${id}, Body:`, body);
  
  const apps = readApplications();
  console.log(`Found ${apps.length} applications. Looking for ID: ${id}`);
  console.log('Available IDs:', apps.map(app => app.id));
  
  const index = apps.findIndex(app => app.id === id);
  console.log(`Index found: ${index}`);
  
  if (index === -1) {
    console.log('Application not found');
    return res.status(404).json({ error: 'Application not found' });
  }
  
  const updatedApp = {
    ...apps[index],
    ...body,
    lastUpdate: new Date().toISOString().split('T')[0]
  };
  apps[index] = updatedApp;
  writeApplications(apps);
  console.log('Application updated successfully');
  res.json(updatedApp);
});

app.delete('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  const apps = readApplications();
  const index = apps.findIndex(app => app.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Application not found' });
  }
  
  apps.splice(index, 1);
  writeApplications(apps);
  res.json({ message: 'Application deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
