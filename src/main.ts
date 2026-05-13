import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http'; // Pour fournir HttpClient
import { provideRouter } from '@angular/router'; // Pour fournir le routeur
import { AppComponent } from './app/app.component'; // Votre composant racine
import { routes } from './app/app.routes'; // Vos routes définies dans app.routes.ts

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(), // Fournit le client HTTP globalement
    provideRouter(routes) // Fournit le routeur avec vos routes
  ]
}).catch(err => console.error(err));