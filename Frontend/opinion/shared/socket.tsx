import { io } from 'socket.io-client';
let socket;

export const initiateSocketConnection = (token) => {
	if (socket) {
		socket.disconnect();
	}

	socket = io('http://192.168.1.69:3000', { 
		extraHeaders: {
			Authorization: `Bearer ${token}`,
		},
	});
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;