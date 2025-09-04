import { Component, OnInit } from '@angular/core';
import { PhotoService } from '../services/photo.service';
import { ActionSheetController, ModalController } from '@ionic/angular';
import { Photo } from '../models/photo.interface';

import * as tmImage from '@teachablemachine/image';
import * as tf from '@tensorflow/tfjs';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface Prediction {
  className: string;
  probability: number;
}

@Component({
  selector: 'app-caracterizacion-ia',
  templateUrl: './caracterizacion-ia.page.html',
  styleUrls: ['./caracterizacion-ia.page.scss'],
})
export class CaracterizacionIaPage implements OnInit {

  public photos: Photo[] = [];
  public isModalOpen: boolean = false;
  public prediction: Prediction | null = null;
  private model: any;
  private maxPredictions: number = 0;

  data: any[] = [];

  constructor(
    public photoService: PhotoService,
    public actionSheetController: ActionSheetController,
    public modalController: ModalController,
    private router: Router,
    private http: HttpClient
  ) { }

  goBack() {
    this.router.navigate(['/menu']);
  }

  async ngOnInit() {
    // Cargar data del JSON
    this.http.get<any[]>('assets/data/data.json').subscribe((responseData) => {
      this.data = responseData;
    });

    await this.photoService.loadSaved();
    this.photos = this.photoService.photos;

    // Usar rutas absolutas desde assets
    const modelURL = 'assets/modelos/model.json';
    const metadataURL = 'assets/modelos/metadata.json';

    try {
      this.model = await tmImage.load(modelURL, metadataURL);
      this.maxPredictions = this.model.getTotalClasses();
      console.log('Modelo cargado correctamente. Total de clases:', this.maxPredictions);
    } catch (error) {
      console.error('Error cargando el modelo:', error);
    }
  }

  async addPhotoToGallery() {
    await this.photoService.addNewToGallery();
    await this.predictPhoto(this.photos[0]);
  }

  async predictPhoto(photo: Photo) {
    if (!this.model) {
      console.error('Modelo no cargado');
      return;
    }

    const image = new Image();
    image.crossOrigin = 'anonymous';
    
    const loadImage = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = (e) => reject(e);
    });

    image.src = photo.webViewPath;

    try {
      await loadImage;
      
      // Crear un canvas para redimensionar la imagen a 224x224 (tamaño esperado por el modelo)
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      canvas.width = 224;
      canvas.height = 224;
      
      // Dibujar la imagen redimensionada en el canvas
      ctx.drawImage(image, 0, 0, 224, 224);
      
      // Realizar la predicción
      const predictions: Prediction[] = await this.model.predict(canvas);
      console.log('Predicciones:', predictions);

      // Encontrar la predicción con mayor probabilidad
      const highestPrediction = predictions.reduce((prev: Prediction, current: Prediction) => 
        (prev.probability > current.probability) ? prev : current
      );

      // Definir un umbral de confianza mínimo (por ejemplo, 70%)
      const confidenceThreshold = 0.7;
      
      if (highestPrediction.probability < confidenceThreshold) {
        // Si la confianza es baja, mostrar imagen de error 404
        console.log('Imagen no reconocida, mostrando error 404');
        this.prediction = { 
          className: 'la imagen del error 404', 
          probability: 0 
        };
        this.isModalOpen = true;
      } else {
        this.prediction = highestPrediction;
        console.log('Clase detectada:', highestPrediction.className, 'Confianza:', highestPrediction.probability);
        
        // Navegar a la ficha técnica solo si la predicción es confiable
        this.router.navigate(['/ficha-tecnica', highestPrediction.className], { queryParams: { cam: true } });
      }

    } catch (error) {
      console.error('Error loading image or making prediction:', error);
      // En caso de error, mostrar mensaje de error 404
      this.prediction = { 
        className: 'la imagen del error 404', 
        probability: 0 
      };
      this.isModalOpen = true;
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
