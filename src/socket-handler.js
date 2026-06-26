const deviceRegistry = require('./device-registry');

function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`Device connected: ${socket.id}`);

    socket.on('register', (data) => {
      const { deviceId, deviceModel } = data;
      if (deviceId) {
        deviceRegistry.register(socket.id, deviceId, deviceModel);
        console.log(`Registered device ${deviceId} as socket ${socket.id}`);

        // Notify others that this device is online
        socket.broadcast.emit('presence', {
          deviceId,
          online: true,
          displayName: deviceModel,
        });

        // Send pending contact requests
        const pending = deviceRegistry.getPendingRequests(deviceId);
        for (const req of pending) {
          socket.emit('contact-request', req);
        }
        deviceRegistry.clearPendingRequests(deviceId);

        socket.emit('registered', { socketId: socket.id });
      }
    });

    socket.on('relay-message', (data) => {
      const { targetDeviceId, message } = data;
      const targetSocket = deviceRegistry.getSocketId(targetDeviceId);

      if (targetSocket) {
        io.to(targetSocket).emit('relay-message', message);
        // Confirm delivery to sender
        socket.emit('message-delivered', {
          messageId: message.id,
          targetDeviceId,
        });
      } else {
        // Store offline message
        deviceRegistry.storeOfflineMessage(targetDeviceId, message);
        socket.emit('message-undelivered', {
          messageId: message.id,
          targetDeviceId,
        });
      }
    });

    socket.on('contact-request', (data) => {
      const { targetDeviceId, fromUid, fromName } = data;
      const targetSocket = deviceRegistry.getSocketId(targetDeviceId);

      const request = {
        fromUid,
        fromName,
        timestamp: new Date().toISOString(),
      };

      if (targetSocket) {
        io.to(targetSocket).emit('contact-request', request);
      } else {
        deviceRegistry.storePendingRequest(targetDeviceId, request);
      }
    });

    socket.on('contact-accept', (data) => {
      const { targetDeviceId, fromUid, fromName, fromAvatarPath } = data;
      const targetSocket = deviceRegistry.getSocketId(targetDeviceId);

      const accept = {
        fromUid,
        fromName,
        fromAvatarPath,
        timestamp: new Date().toISOString(),
      };

      if (targetSocket) {
        io.to(targetSocket).emit('contact-accept', accept);
      }
    });

    socket.on('presence', (data) => {
      const { deviceId, online } = data;
      socket.broadcast.emit('presence', {
        deviceId,
        online,
        displayName: deviceRegistry.getModel(deviceId) || 'Unknown',
      });
    });

    socket.on('typing', (data) => {
      const { targetDeviceId, fromUid, isTyping } = data;
      const targetSocket = deviceRegistry.getSocketId(targetDeviceId);
      if (targetSocket) {
        io.to(targetSocket).emit('typing', { fromUid, isTyping });
      }
    });

    socket.on('call-signal', (data) => {
      const { targetDeviceId, signal, fromUid } = data;
      const targetSocket = deviceRegistry.getSocketId(targetDeviceId);
      if (targetSocket) {
        io.to(targetSocket).emit('call-signal', { fromUid, signal });
      }
    });

    socket.on('push-notification', (data) => {
      const { targetDeviceId, notification } = data;
      const targetSocket = deviceRegistry.getSocketId(targetDeviceId);

      if (targetSocket) {
        io.to(targetSocket).emit('push-notification', {
          notification: {
            title: notification.title || 'Lovely',
            body: notification.body || 'New message',
          },
          data: notification.data || {},
        });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Device disconnected: ${socket.id}`);
      const deviceId = deviceRegistry.getDeviceId(socket.id);
      deviceRegistry.unregister(socket.id);
      if (deviceId) {
        socket.broadcast.emit('presence', {
          deviceId,
          online: false,
          displayName: 'Unknown',
        });
      }
    });
  });
}

module.exports = { setupSocketHandlers };
