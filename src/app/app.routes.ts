import { Routes } from '@angular/router';

// Importez TOUS vos composants standalone ici
// Modules d'Administration
import { AdminUserListComponent } from './modules/admin-users/admin-users-list/admin-users-list.component';
import { AdminUserFormComponent } from './modules/admin-users/admin-users-form/admin-users-form.component';
import { RoleListComponent } from './modules/roles/roles-list/roles-list.component';
import { RoleFormComponent } from './modules/roles/roles-form/roles-form.component';
import { AdminlogsListComponent } from './modules/adminlogs/adminlogs-list/adminlogs-list.component';

// Modules Utilisateur/Contenu
import { UserListComponent } from './modules/users/users-list/users-list.component';
import { UserFormComponent } from './modules/users/users-form/users-form.component';
import { SubscriptionListComponent } from './modules/subscriptions/subscriptions-list/subscriptions-list.component';
import { SubscriptionFormComponent } from './modules/subscriptions/subscriptions-form/subscriptions-form.component';
import { ArticleListComponent } from './modules/articles/articles-list/articles-list.component';
import { ArticleFormComponent } from './modules/articles/articles-form/articles-form.component';
import { BookListComponent } from './modules/books/books-list/books-list.component';
import { BookFormComponent } from './modules/books/books-form/books-form.component';
import { JournalsListComponent } from './modules/journals/journals-list/journals-list.component';
import { JournalsFormComponent } from './modules/journals/journals-form/journals-form.component';
import { UsercontentinteractionsListComponent } from './modules/usercontentinteractions/usercontentinteractions-list/usercontentinteractions-list.component';
import { UsercontentinteractionsFormComponent } from './modules/usercontentinteractions/usercontentinteractions-form/usercontentinteractions-form.component';

// Modules Paiement/Notifications
import { PaymentListComponent } from './modules/payments/payments-list/payments-list.component';
import { PaymentFormComponent } from './modules/payments/payments-form/payments-form.component';
import { NotificationListComponent } from './modules/notifications/notifications-list/notifications-list.component';
import { NotificationFormComponent } from './modules/notifications/notifications-form/notifications-form.component';
import { NotificationsrecipientsListComponent } from './modules/notificationsrecipients/notificationsrecipients-list/notificationsrecipients-list.component';
import { NotificationsrecipientsFormComponent } from './modules/notificationsrecipients/notificationsrecipients-form/notificationsrecipients-form.component';
import { LoginComponent } from './modules/auth/login/login.component';
import { AuthGuard } from './core/auth.guard';


export const routes: Routes = [
  // Routes pour la page de connexion
  { path: 'login', component: LoginComponent },

  // Routes pour Admin_users
  { path: 'admin_users', component: AdminUserListComponent, canActivate: [AuthGuard]},
  { path: 'admin_users/new', component: AdminUserFormComponent },
  { path: 'admin_users/edit/:id', component: AdminUserFormComponent },

  // Routes pour Subscriptions
  { path: 'subscriptions', component: SubscriptionListComponent, canActivate: [AuthGuard]},
  { path: 'subscriptions/new', component: SubscriptionFormComponent },
  { path: 'subscriptions/edit/:id', component: SubscriptionFormComponent },

  // Routes pour Users
  { path: 'users', component: UserListComponent, canActivate: [AuthGuard]},
  { path: 'users/new', component: UserFormComponent },
  { path: 'users/edit/:id', component: UserFormComponent },

  // Routes pour Roles
  { path: 'roles', component: RoleListComponent, canActivate: [AuthGuard]},
  { path: 'roles/new', component: RoleFormComponent },
  { path: 'roles/edit/:id', component: RoleFormComponent },

  // Routes pour Articles
  { path: 'articles', component: ArticleListComponent, canActivate: [AuthGuard]},
  { path: 'articles/new', component: ArticleFormComponent },
  { path: 'articles/edit/:id', component: ArticleFormComponent },

  // Routes pour Books
  { path: 'books', component: BookListComponent, canActivate: [AuthGuard]},
  { path: 'books/new', component: BookFormComponent },
  { path: 'books/edit/:id', component: BookFormComponent },

  // Routes pour Journals
  { path: 'journals', component: JournalsListComponent, canActivate: [AuthGuard]},
  { path: 'journals/new', component: JournalsFormComponent },
  { path: 'journals/edit/:id', component: JournalsFormComponent },

  // Routes pour Usercontentinteractions
  { path: 'usercontentinteractions', component: UsercontentinteractionsListComponent, canActivate: [AuthGuard]},
  { path: 'usercontentinteractions/new', component: UsercontentinteractionsFormComponent },
  { path: 'usercontentinteractions/edit/:id', component: UsercontentinteractionsFormComponent },

  // Routes pour Payment
  { path: 'payments', component: PaymentListComponent, canActivate: [AuthGuard]},
  { path: 'payments/new', component: PaymentFormComponent },
  { path: 'payments/edit/:id', component: PaymentFormComponent },

  // Routes pour Notification
  { path: 'notifications', component: NotificationListComponent, canActivate: [AuthGuard]},
  { path: 'notifications/new', component: NotificationFormComponent },
  { path: 'notifications/edit/:id', component: NotificationFormComponent },

  // Routes pour Notificationsrecipients
  { path: 'notificationrecipients', component: NotificationsrecipientsListComponent, canActivate: [AuthGuard]},
  { path: 'notificationrecipients/new', component: NotificationsrecipientsFormComponent },
  { path: 'notificationrecipients/edit/:id', component: NotificationsrecipientsFormComponent },

  // Routes pour Adminlogs (lecture seule)
  { path: 'adminlogs', component: AdminlogsListComponent, canActivate: [AuthGuard]},

  { path: '', redirectTo: '/admin_users', pathMatch: 'full' }, // Route par défaut
  { path: '**', redirectTo: '/admin_users' } // Route Wildcard pour les chemins inconnus
];