import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-recomendaciones',
  templateUrl: './recomendaciones.page.html',
  styleUrls: ['./recomendaciones.page.scss'],
})
export class RecomendacionesPage implements OnInit {

  constructor(
    private router: Router,
  ) { }

  ngOnInit() {
    console.log('XD');
    
  }

  goBack() {
    this.router.navigate(['/menu']);
  }

}
