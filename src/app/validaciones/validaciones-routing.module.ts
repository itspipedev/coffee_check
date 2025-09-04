import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ValidacionesPage } from './validaciones.page';

const routes: Routes = [
  {
    path: '',
    component: ValidacionesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ValidacionesPageRoutingModule {}
