const { tool } = require("@langchain/core/tools");
const { z } = require("zod");
const fs = require('fs');
const path = require('path');

// Load Mock Data
const dbPath = path.join(__dirname, '../data/db.json');
const getDb = () => JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

const searchTransport = tool(
    async ({ origin, destination, date }) => {
        console.log(`Searching for ${origin} to ${destination} on ${date}`);
        const db = getDb();

        // Find route
        const route = db.routes.find(
            r => r.origin.toLowerCase() === origin.toLowerCase() &&
                r.destination.toLowerCase() === destination.toLowerCase()
        );

        if (!route) {
            return JSON.stringify({ error: `No direct route found between ${origin} and ${destination}. Try Mumbai to Delhi.` });
        }

        const { distance_km, transport_types } = route;
        const rules = db.pricing_rules;
        const results = [];

        // Generate options based on available transport types
        if (transport_types.includes('flight')) {
            db.schedules.flight.forEach(f => {
                const price = Math.round(distance_km * rules.flight_base_rate_per_km * f.base_price_multiplier / 10) * 10;
                results.push({
                    type: 'flight',
                    id: `FL-${f.display_id}-${Date.now()}`,
                    provider: f.provider,
                    flight_number: f.display_id,
                    departure: f.departure_time,
                    duration: `${f.duration_hours}h`,
                    price: price,
                    currency: 'INR'
                });
            });
        }

        if (transport_types.includes('train')) {
            db.schedules.train.forEach(t => {
                const price = Math.round(distance_km * rules.train_base_rate_per_km * t.base_price_multiplier / 10) * 10;
                results.push({
                    type: 'train',
                    id: `TR-${t.display_id}-${Date.now()}`,
                    provider: t.provider,
                    train_number: t.display_id,
                    departure: t.departure_time,
                    duration: `${t.duration_hours}h`,
                    price: price,
                    currency: 'INR'
                });
            });
        }

        return JSON.stringify(results);
    },
    {
        name: "search_transport",
        description: "Search for flights, trains, or other transport between two cities.",
        schema: z.object({
            origin: z.string().describe("Departure city"),
            destination: z.string().describe("Arrival city"),
            date: z.string().describe("Travel date (YYYY-MM-DD)")
        })
    }
);

const bookTicket = tool(
    async ({ ticketId, passengerName, paymentMethod }) => {
        console.log(`Booking ticket ${ticketId} for ${passengerName}`);
        // Simulate processing
        return JSON.stringify({
            status: "confirmed",
            booking_id: `BKG-${Math.floor(Math.random() * 10000)}`,
            ticket_id: ticketId,
            passenger: passengerName,
            message: `Successfully booked!`
        });
    },
    {
        name: "book_ticket",
        description: "Book a specific ticket after user selection.",
        schema: z.object({
            ticketId: z.string().describe("The unique ID of the selected transport option"),
            passengerName: z.string().describe("Name of the passenger"),
            paymentMethod: z.string().describe("Method of payment (Cash, Card, UPI)")
        })
    }
);

module.exports = { searchTransport, bookTicket };
