import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-fichas',
  templateUrl: './fichas.page.html',
  styleUrls: ['./fichas.page.scss'],
})
export class FichasPage implements OnInit {

  data: any[] = [];

  constructor(
    private router: Router,
    private http: HttpClient,
    private popoverController: PopoverController
  ) { }

  ngOnInit(): void {
    this.http.get<any[]>('assets/data/data.json').subscribe((responseData) => {
      this.data = responseData;
      // console.log('DATA: ', responseData);
    });

  }

  goBack() {
    this.router.navigate(['/menu']);
  }

  navigateDataSheet(id: string) {
    this.router.navigate(['/ficha-tecnica/' + id]);
  }


}
