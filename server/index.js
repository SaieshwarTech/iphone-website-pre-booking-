import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.js';

// Initialize the Express application
const app = express();

// Define the port the server will run on. Use an environment variable or default to 5001
const PORT = process.env.PORT || 5001;

// --- Middleware ---

// 1. Enable Cross-Origin Resource Sharing (CORS)
// This is crucial to allow your React frontend (running on a different port)
// to send requests to this server.
app.use(cors());

// 2. Enable the Express JSON middleware
// This allows the server to understand and parse incoming request bodies in JSON format.
app.use(express.json());


// --- API Routes ---

// All routes defined in the api.js file will be prefixed with '/api'
// For example, a '/bookings' route in api.js will become '/api/bookings'
app.use('/api', apiRoutes);


// --- Start the Server ---

// Make the app listen on the defined port
app.listen(PORT, () => {
  console.log(`✅ iPhone booking server is running and listening on http://localhost:${PORT}`);
});
