/**
 * Notification & Realtime Event Dispatcher
 * Currently records/dispatches events via REST lifecycle hooks.
 * Structured so Socket.IO (`io.to(...).emit(...)`) can be attached seamlessly via `setSocketServer(io)`.
 */
class NotificationService {
  constructor() {
    this.io = null;
  }

  setSocketServer(ioInstance) {
    this.io = ioInstance;
  }

  emitNewMessage({ requestId, message }) {
    if (this.io) {
      this.io.to(`request:${requestId}`).emit('message:new', message);
    }
  }

  emitStatusUpdated({ requestId, status, assignedDeliveryDate }) {
    if (this.io) {
      this.io.to(`request:${requestId}`).emit('request:updated', {
        requestId,
        status,
        assignedDeliveryDate,
      });
    }
  }
}

export default new NotificationService();
