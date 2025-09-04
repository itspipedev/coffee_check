import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { register } from 'swiper/element/bundle';

register();

@Component({
  selector: 'app-validaciones',
  templateUrl: './validaciones.page.html',
  styleUrls: ['./validaciones.page.scss'],
})
export class ValidacionesPage implements OnInit {

  constructor(private router: Router) { }

  ngOnInit() {
    console.log('xd');

  }

  goMenu() {
    this.router.navigate(['/menu']);
  }

  slideTo() {
    const swiperEl = document.querySelector('swiper-container');
    if (swiperEl) {
      swiperEl.swiper.slideNext();
    }

  }

}
