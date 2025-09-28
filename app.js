const express = require('express');
const app = express();
app.use(express.json());

const PORT = 3000;

// In-memory data store (replace with DB in real app)
const seats = {
  // seat_id: { status: 'available' | 'locked' | 'booked', lockedBy: userId|null, lockExpiry: timestamp|null }
    'A1': { status: 'available', lockedBy: null, lockExpiry: null },
      'A2': { status: 'available', lockedBy: null, lockExpiry: null },
        'A3': { status: 'available', lockedBy: null, lockExpiry: null },
        };

        // Lock timeout duration in ms (e.g., 5 minutes)
        const LOCK_TIMEOUT = 5 * 60 * 1000;

        // Helper: Clean expired locks periodically
        setInterval(() => {
          const now = Date.now();
            for (const seatId in seats) {
                const seat = seats[seatId];
                    if (seat.status === 'locked' && seat.lockExpiry && seat.lockExpiry < now) {
                          console.log(`Lock expired for seat ${seatId}, releasing...`);
                                seat.status = 'available';
                                      seat.lockedBy = null;
                                            seat.lockExpiry = null;
                                                }
                                                  }
                                                  }, 60 * 1000); // every 1 minute

                                                  // API: Lock a seat
                                                  app.post('/lock-seat', (req, res) => {
                                                    const { seatId, userId } = req.body;
                                                      if (!seatId || !userId) return res.status(400).json({ error: 'seatId and userId required' });

                                                        const seat = seats[seatId];
                                                          if (!seat) return res.status(404).json({ error: 'Seat not found' });

                                                            const now = Date.now();

                                                              // Check if seat is available or lock expired
                                                                if (seat.status === 'available' || (seat.status === 'locked' && seat.lockExpiry < now)) {
                                                                    seat.status = 'locked';
                                                                        seat.lockedBy = userId;
                                                                            seat.lockExpiry = now + LOCK_TIMEOUT;
                                                                                return res.json({ message: `Seat ${seatId} locked successfully`, lockExpiresAt: new Date(seat.lockExpiry).toISOString() });
                                                                                  } else {
                                                                                      return res.status(409).json({ error: `Seat ${seatId} is currently ${seat.status}` });
                                                                                        }
                                                                                        });

                                                                                        // API: Confirm booking (finalize)
                                                                                        app.post('/confirm-booking', (req, res) => {
                                                                                          const { seatId, userId } = req.body;
                                                                                            if (!seatId || !userId) return res.status(400).json({ error: 'seatId and userId required' });

                                                                                              const seat = seats[seatId];
                                                                                                if (!seat) return res.status(404).json({ error: 'Seat not found' });

                                                                                                  const now = Date.now();

                                                                                                    // Validate lock owner and expiry
                                                                                                      if (seat.status === 'locked' && seat.lockedBy === userId && seat.lockExpiry > now) {
                                                                                                          seat.status = 'booked';
                                                                                                              seat.lockedBy = null;
                                                                                                                  seat.lockExpiry = null;
                                                                                                                      return res.json({ message: `Seat ${seatId} booked successfully` });
                                                                                                                        } else {
                                                                                                                            return res.status(409).json({ error: `Cannot confirm booking. Seat is ${seat.status} or lock expired/not owned by user.` });
                                                                                                                              }
                                                                                                                              });

                                                                                                                              // API: Get seat status
                                                                                                                              app.get('/seat-status/:seatId', (req, res) => {
                                                                                                                                const seat = seats[req.params.seatId];
                                                                                                                                  if (!seat) return res.status(404).json({ error: 'Seat not found' });
                                                                                                                                    res.json(seat);
                                                                                                                                    });

                                                                                                                                    // Start server
                                                                                                                                    app.listen(PORT, () => {
                                                                                                                                      console.log(`Ticket booking server running on http://localhost:${PORT}`);
                                                                                                                                      });
                                                                                                                                      