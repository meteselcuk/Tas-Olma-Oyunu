export function defineEra(config) {
  const requiredFields = ["id", "chapter", "name", "period", "duration", "summary", "environment", "camera"];
  requiredFields.forEach((field) => {
    if (config[field] === undefined) throw new Error(`Çağ config alanı eksik: ${field}`);
  });
  return Object.freeze({ factInterval: 5.5, ...config });
}
