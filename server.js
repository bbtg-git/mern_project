const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');


const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve static files from 'public'

// In-memory store for itinerary data (replace with a DB for persistence)
let itineraryData = [];

//mongoose


mongoose.connect('mongodb://localhost:27017/my_database', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const itinerarySchema = new mongoose.Schema({
  id: { type: String, required: true },
  dest: { type: String, required: true },
  start: String,
  end: String,
  notes: String,
  lat: Number,
  lng: Number,
});

const Itinerary = mongoose.model('Itinerary', itinerarySchema);

// Then in your API routes, use Itinerary model
// e.g., app.post('/api/itinerary', async (req, res) => { ... });
app.get('/api/itinerary', async (req, res) => {
  try {
    const items = await Itinerary.find({});
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch itinerary' });
  }
});

app.post('/api/itinerary', async (req, res) => {
  try {
    const item = new Itinerary(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/itinerary/:id', async (req, res) => {
  try {
    const updated = await Itinerary.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true } // return the updated document
    );
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/itinerary/:id', async (req, res) => {
  try {
    await Itinerary.deleteOne({ id: req.params.id });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
