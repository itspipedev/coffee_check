import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController, ModalController, NavController } from '@ionic/angular';
import { FormControl } from '@angular/forms';
import { PhotoService } from '../services/photo.service';
import { HttpClient } from '@angular/common/http';
import { Photo } from '../models/photo.interface';
import * as tmImage from '@teachablemachine/image';
import { SharedService } from '../services/shared.service';

interface Prediction {
  className: string;
  probability: number;
}

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})
export class MenuPage implements OnInit {

  searchControl = new FormControl();
  filteredItems: any[] = [];
  allItems: any[] = [];

  darkMode: boolean = false;

  data: any[] = [];

  public photos: Photo[] = [];
  public isModalOpen: boolean = false;
  public prediction: Prediction | null = null;
  private model: any;
  private maxPredictions: number = 0;

  constructor(
    private router: Router,
    private navCtrl: NavController,
    public photoService: PhotoService,
    public actionSheetController: ActionSheetController,
    public modalController: ModalController,
    private http: HttpClient,
    private sharedService: SharedService,

  ) { }

  async ngOnInit() {
    // Cargar servicio para ejecutar la camara desde otra pagina
    this.sharedService.triggerAddPhoto$.subscribe(() => {
      this.addPhotoToGallery();
    });

    // Cargar data del JSON
    this.http.get<any[]>('assets/data/data.json').subscribe((responseData) => {
      this.data = responseData;

    });

    await this.photoService.loadSaved();
    this.photos = this.photoService.photos;

    const modelURL = '../../assets/modelos/model.json';
    const metadataURL = '../../assets/modelos/metadata.json';

    this.model = await tmImage.load(modelURL, metadataURL);
    this.maxPredictions = this.model.getTotalClasses();
  }


  navigateIA() {
    this.router.navigate(['/caracterizacion-ia']);
  }

  navigateDataSheet() {
    this.router.navigate(['/fichas']);
  }

  navigateValidation() {
    this.router.navigate(['/validaciones']);
  }

  navigateRecomendations() {
    this.router.navigate(['/recomendaciones']);
  }


  // FUNCION PRARA CARACTERIZAR
  async addPhotoToGallery() {
    await this.photoService.addNewToGallery();
    await this.predictPhoto(this.photos[0]);
  }

  async predictPhoto(photo: Photo) {
    // Mostrar loader 
    this.isModalOpen = true;

    const image = new Image();
    const loadImage = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = (e) => reject(e);
    });

    image.src = photo.webViewPath;

    try {
      await loadImage;
      const predictions: Prediction[] = await this.model.predict(image);

      const highestPrediction = predictions.reduce((prev: Prediction, current: Prediction) => (prev.probability > current.probability) ? prev : current);
      this.prediction = highestPrediction;

      this.closeModal();
      console.log('PREDICTION: ', highestPrediction);


      if (highestPrediction.probability >= 0.94444) {
        setTimeout(() => {
          this.router.navigate(['/ficha-tecnica', highestPrediction.className], { queryParams: { cam: true } });
        }, 200)
      } else {

        setTimeout(() => {
          this.router.navigate(['/ficha-tecnica', 'false'], { queryParams: { cam: true } });
        }, 200)
      }



    } catch (error) {
      console.error('Error loading image or making prediction:', error);
    }
  }

  closeModal() {
    this.isModalOpen = false;
  }

  public newPhoto(): void {
    this.photoService.addNewToGallery();
  }

  async startPrediction() {
    if (this.photos.length > 0) {
      const lastPhoto = this.photos[0];
      await this.predictPhoto(lastPhoto);
    }
  }

}
