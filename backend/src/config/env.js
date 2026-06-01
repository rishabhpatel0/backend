const required = ['JWT_SECRET'];

export const validateEnv = () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET?.length < 32) {
    console.warn('Warning: JWT_SECRET should be at least 32 characters in production');
  }
};
