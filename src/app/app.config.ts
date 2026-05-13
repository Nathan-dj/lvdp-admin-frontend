import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http'; // Importez ceci pour HttpClient

import { routes } from './app.routes'; // Importez vos routes depuis app.routes.ts

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), // Fournit le routeur avec vos routes
    provideHttpClient() // Fournit le client HTTP globalement
  ]
};