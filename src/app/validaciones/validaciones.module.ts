import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ValidacionesPageRoutingModule } from './validaciones-routing.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import { ValidacionesPage } from './validaciones.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ValidacionesPageRoutingModule
  ],
  declarations: [ValidacionesPage],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ValidacionesPageModule {}
