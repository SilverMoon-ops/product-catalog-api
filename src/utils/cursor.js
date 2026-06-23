exports.encodeCursor = (timestamp, id) => {
  return Buffer.from(`${new Date(timestamp).getTime()}_${id}`).toString('base64');
};

exports.decodeCursor = (cursorString) => {
  if (!cursorString) return null;
  const decoded = Buffer.from(cursorString, 'base64').toString('ascii');
  const [timestampStr, id] = decoded.split('_');
  return {
    timestamp: new Date(parseInt(timestampStr, 10)),
    id
  };
};