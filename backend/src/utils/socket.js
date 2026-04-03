const getIO = (app) => (app && app.get ? app.get('io') : null);

const emitToUser = (io, userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data);
};

const emitToAll = (io, event, data) => {
  if (io) io.emit(event, data);
};

module.exports = { getIO, emitToUser, emitToAll };
