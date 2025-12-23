import { io, Socket } from 'socket.io-client';

// Get WebSocket URL from environment or use localhost as fallback
const SOCKET_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3000';

// Create socket instance
export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    timeout: 10000,
});

// Initialize socket connection with user ID
export const initializeSocket = (userId: string) => {
    if (!socket.connected) {
        socket.auth = { userId };
        socket.connect();

        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket.id);
        });

        socket.on('connect_error', (error) => {
            console.error('❌ Socket connection error:', error.message);
        });

        socket.on('disconnect', (reason) => {
            console.log('🔌 Socket disconnected:', reason);
        });
    }
};

// Disconnect socket
export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
        console.log('Socket disconnected manually');
    }
};

// Check if socket is connected
export const isSocketConnected = (): boolean => {
    return socket.connected;
};

// Get current socket URL
export const getSocketUrl = (): string => {
    return SOCKET_URL;
};
