import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { register } from 'swiper/element/bundle';
import { SharedService } from '../services/shared.service';

register();

@Component({
  selector: 'app-ficha-tecnica',
  templateUrl: './ficha-tecnica.page.html',
  styleUrls: ['./ficha-tecnica.page.scss'],
})
export class FichaTecnicaPage implements OnInit {

  data: any[] = [];
  item: any = {};
  cam: boolean = false;
  load: boolean = false;


  constructor(
    private router: Router,
    private http: HttpClient,
    private route: ActivatedRoute,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    console.log('🟡 [FICHA] Iniciando ngOnInit de FichaTecnicaPage...');
    
    console.log('🟡 [FICHA] Cargando datos JSON...');
    this.http.get<any[]>('assets/data/data.json').subscribe({
      next: (responseData) => {
        console.log('✅ [FICHA] Datos JSON cargados:', responseData.length, 'elementos');
        this.data = responseData;

        console.log('🟡 [FICHA] Suscribiendo a paramMap...');
        this.route.paramMap.subscribe(params => {
          let id = params.get('id');
          console.log('🟡 [FICHA] ID recibido en la ruta:', id);
          
          if (id) {
            console.log('🟡 [FICHA] Buscando item con ID:', id);
            this.item = this.data.find((item: { id: string; }) => item.id === id);
            
            if (this.item) {
              console.log('✅ [FICHA] Item encontrado:', {
                id: this.item.id,
                name: this.item.name,
                type: this.item.type
              });
              this.load = true;
            } else {
              console.error('❌ [FICHA] Item NO encontrado para ID:', id);
              console.log('🟡 [FICHA] IDs disponibles en datos:', this.data.map(item => item.id));
              this.load = false;
            }
          } else {
            console.error('❌ [FICHA] No se recibió ID en la ruta');
            this.load = false;
          }
        });

        console.log('🟡 [FICHA] Suscribiendo a queryParams...');
        // Obtener parametro para saber si viene de la camara
        this.route.queryParams.subscribe(params => {
          let cam = params['cam']
          console.log('🟡 [FICHA] Parámetro cam recibido:', cam);

          if (cam) {
            this.cam = true;
            console.log('✅ [FICHA] Marcado como viniendo de cámara');
          }
        })

        console.log('✅ [FICHA] Configuración completada');
        console.log('🟡 [FICHA] Estado final:', {
          totalDatos: this.data.length,
          itemCargado: this.load,
          desdeCamara: this.cam,
          item: this.item ? this.item.id : 'ninguno'
        });
      },
      error: (error) => {
        console.error('❌ [FICHA] Error cargando datos JSON:', {
          mensaje: error.message,
          detalles: error
        });
      }
    });
  }


  goBack() {
    if (this.cam) {
      this.router.navigate(['/menu']);
      this.cam = false;
    } else {
      this.router.navigate(['/fichas']);
    }
  }

  navigateMenu() {
    this.router.navigate(['/menu']).then(() => {
      this.sharedService.triggerAddPhoto();
    });
  }

}
