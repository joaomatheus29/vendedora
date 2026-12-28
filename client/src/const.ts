const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "O login foi cancelado.",
  server_error: "Não foi possível entrar. Tente de novo.",
};

// Motivo da falha, no endereço para onde o servidor volta. Enquanto existir,
// o login não recomeça sozinho.
export const loginError = () =>
  new URLSearchParams(window.location.search).get("login_error");

export const loginErrorMessage = () => {
  const reason = loginError();
  if (!reason) return null;
  return LOGIN_ERROR_MESSAGES[reason] ?? LOGIN_ERROR_MESSAGES.server_error;
};

export const startLogin = () => window.location.assign("/api/auth/google");
