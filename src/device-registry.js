class DeviceRegistry {
  constructor() {
    this._socketToDevice = new Map();
    this._deviceToSocket = new Map();
    this._pendingRequests = new Map();
    this._offlineMessages = new Map();
  }

  register(socketId, deviceId, deviceModel) {
    this._socketToDevice.set(socketId, { deviceId, deviceModel });
    this._deviceToSocket.set(deviceId, socketId);
  }

  unregister(socketId) {
    const entry = this._socketToDevice.get(socketId);
    if (entry) {
      this._deviceToSocket.delete(entry.deviceId);
      this._socketToDevice.delete(socketId);
    }
  }

  getSocketId(deviceId) {
    return this._deviceToSocket.get(deviceId) || null;
  }

  getDeviceId(socketId) {
    const entry = this._socketToDevice.get(socketId);
    return entry ? entry.deviceId : null;
  }

  getModel(deviceId) {
    const socketId = this._deviceToSocket.get(deviceId);
    if (!socketId) return null;
    const entry = this._socketToDevice.get(socketId);
    return entry ? entry.deviceModel : null;
  }

  storePendingRequest(deviceId, request) {
    if (!this._pendingRequests.has(deviceId)) {
      this._pendingRequests.set(deviceId, []);
    }
    this._pendingRequests.get(deviceId).push(request);
  }

  getPendingRequests(deviceId) {
    return this._pendingRequests.get(deviceId) || [];
  }

  clearPendingRequests(deviceId) {
    this._pendingRequests.delete(deviceId);
  }

  storeOfflineMessage(deviceId, message) {
    if (!this._offlineMessages.has(deviceId)) {
      this._offlineMessages.set(deviceId, []);
    }
    this._offlineMessages.get(deviceId).push(message);
  }

  getOfflineMessages(deviceId) {
    return this._offlineMessages.get(deviceId) || [];
  }

  clearOfflineMessages(deviceId) {
    this._offlineMessages.delete(deviceId);
  }
}

module.exports = new DeviceRegistry();
