import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccountProfileComponent } from './profile/profile.component';
import { PreferencesComponent } from './preferences/preferences.component';

const routes: Routes = [
  { path: 'profile', component: AccountProfileComponent },
  { path: 'preferences', component: PreferencesComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AccountRoutingModule {}
