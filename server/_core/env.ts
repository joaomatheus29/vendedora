function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} não está configurada neste ambiente`);
  return value;
}

export const ENV = {
  get googleClientId() {
    return required("GOOGLE_CLIENT_ID");
  },
  get googleClientSecret() {
    return required("GOOGLE_CLIENT_SECRET");
  },
  get sessionSecret() {
    const secret = required("SESSION_SECRET");
    if (secret.length < 32)
      throw new Error("SESSION_SECRET precisa ter 32 caracteres ou mais");
    return new TextEncoder().encode(secret);
  },
  get adminEmail() {
    return process.env.ADMIN_EMAIL?.trim().toLowerCase();
  },
};
