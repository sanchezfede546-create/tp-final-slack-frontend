export const unwrapList = (data, key) => {
  if (Array.isArray(data)) return data;
  const list = data && (data[key] || data.data);
  return Array.isArray(list) ? list : [];
};

export const unwrapItem = (data, key) => (data && (data[key] || data.data)) || data;