export const apiUrl = (): string => String(Cypress.expose('apiUrl') ?? 'http://127.0.0.1:8000');

export const maxResponseMs = (): number => Number(Cypress.expose('maxResponseMs') ?? 3000);

export const slowBackendMs = (): number => Number(Cypress.expose('slowBackendMs') ?? 1800);

export const timeoutBackendMs = (): number => Number(Cypress.expose('timeoutBackendMs') ?? 2500);

export const authTokenKey = (): string =>
  String(Cypress.expose('authTokenKey') ?? 'universidad.session.token');

export const authUserKey = (): string =>
  String(Cypress.expose('authUserKey') ?? 'universidad.session.user');
