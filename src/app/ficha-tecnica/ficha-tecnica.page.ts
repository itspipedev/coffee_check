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
    this.http.get<any[]>('assets/data/data.json').subscribe((responseData) => {
      this.data = responseData;

      this.route.paramMap.subscribe(params => {
        let id = params.get('id');
        // Ahora puedes usar el id
        console.log('ID:', id);
        this.item = this.data.find((item: { id: string; }) => item.id === id);

        if (this.item) {
          this.load = true;
        } else {
          this.load = false;
        }

      });

      // Obtener parametro para saber si viene de la camara
      this.route.queryParams.subscribe(params => {
        let cam = params['cam']
        console.log('CAM PARAMA: ', cam);

        if (cam) {
          this.cam = true
        }
      })

      console.log('DATA: ', this.data);
      console.log('DATA ITEM: ', this.item);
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
