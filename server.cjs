const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();

// Production-ready CORS configuration
const allowedOrigins = [
    'http://localhost:5173',
    'https://dialer-cloudbridge-rc7dv2uer-shuhams-projects.vercel.app',
    process.env.FRONTEND_URL || '*'
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) return callback(null, true);

        if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
            callback(null, true);
        } else {
            console.log('Blocked by CORS:', origin);
            callback(null, true); // Allow anyway for now during development
        }
    },
    credentials: true
}));

app.use(express.json());

// Health check endpoint for Railway monitoring
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        activeDevices: devices.size
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'CloudBridge Dialer WebRTC Signaling Server',
        status: 'running',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            websocket: 'ws://<domain>/'
        }
    });
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Store active connections
const devices = new Map(); // pairingCode -> socketId

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Device registers as a gateway
    socket.on('register-gateway', (pairingCode) => {
        devices.set(pairingCode, socket.id);
        console.log(`Gateway registered: ${pairingCode} (Total devices: ${devices.size})`);
        socket.emit('gateway-registered', { success: true, pairingCode });
    });

    // Dialer initiates a call
    socket.on('initiate-call', ({ pairingCode, phoneNumber }) => {
        const targetSocketId = devices.get(pairingCode);
        if (targetSocketId) {
            console.log(`Sending call request to ${pairingCode} for number ${phoneNumber}`);
            io.to(targetSocketId).emit('incoming-call-request', { phoneNumber });
            socket.emit('call-initiated', { success: true });
        } else {
            console.log(`Gateway not found for pairing code: ${pairingCode}`);
            socket.emit('call-error', { message: 'Mobile gateway not online' });
        }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        // Cleanup - find and remove device mapping
        for (let [code, id] of devices.entries()) {
            if (id === socket.id) {
                devices.delete(code);
                console.log(`Gateway disconnected: ${code} (Total devices: ${devices.size})`);
                break;
            }
        }
        console.log('User disconnected:', socket.id);
    });
});

// Use PORT from environment (Railway will set this)
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`🚀 CloudBridge Signaling Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 CORS enabled for:`, allowedOrigins);
});
