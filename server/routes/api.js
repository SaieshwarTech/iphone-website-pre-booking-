import express from 'express';

// Create a new router instance from Express
const router = express.Router();

// --- Define API Endpoints ---

/**
 * @route   POST /api/bookings
 * @desc    Create a new iPhone booking
 * @access  Public
 */
router.post('/bookings', (req, res) => {
  // The data sent from the frontend form will be in `req.body`
  const bookingData = req.body;

  // Log the received data to the server's console for debugging
  console.log('✅ Received new booking request with data:', bookingData);

  // --- Simple Server-Side Validation ---
  // It's important to validate data on the backend as well as the frontend.
  if (!bookingData.customerName || !bookingData.customerEmail || !bookingData.phoneModel) {
    // If required data is missing, send a 400 Bad Request error response
    return res.status(400).json({
      message: 'Booking failed. Required fields (name, email, model) are missing.'
    });
  }

  // --- Database Logic (Placeholder) ---
  // In a real-world application, this is where you would:
  // 1. Connect to your database (e.g., MongoDB, PostgreSQL).
  // 2. Create a new document or record with the `bookingData`.
  // 3. Save it to the database.

  // For now, we will just simulate a successful booking.

  // --- Send Success Response ---
  // Send a 201 Created status code, indicating something was successfully created.
  // Also, send a JSON response back to the frontend with a success message.
  res.status(201).json({
    message: 'Booking confirmed successfully!',
    bookingDetails: bookingData
  });
});

// Export the router so it can be used in server/index.js
export default router;
