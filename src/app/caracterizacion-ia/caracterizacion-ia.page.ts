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
  
  // Mapeo entre las clases del modelo de Teachable Machine y los IDs de los datos JSON
  private classToIdMapping: { [key: string]: string } = {
    'Antracnosis': 'Enfermedad_Antracnosis',
    'Mancha de Hierro': 'Enfermedad_ManchadeHierro',
    'Roya': 'Enfermedad_Roya',
    'Ojo de Gallo': 'Enfermedad_OjodeGallo',
    'Deficiencia de Azufre': 'Deficiencia_Azufre',
    'Deficiencia de Potasio': 'Deficiencia_Potasio'
  };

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
      
      console.log('🔍 Iniciando predicción con el modelo...');
      
      // Realizar la predicción
      const predictions: Prediction[] = await this.model.predict(canvas);
      console.log('📊 Predicciones obtenidas:', predictions);

      // Encontrar la predicción con mayor probabilidad
      const highestPrediction = predictions.reduce((prev: Prediction, current: Prediction) => 
        (prev.probability > current.probability) ? prev : current
      );

      console.log('🎯 Predicción con mayor probabilidad:', {
        clase: highestPrediction.className,
        confianza: (highestPrediction.probability * 100).toFixed(2) + '%'
      });

      // Definir un umbral de confianza mínimo (70%)
      const confidenceThreshold = 0.7;
      
      if (highestPrediction.probability < confidenceThreshold) {
        // Si la confianza es baja, mostrar imagen de error 404
        console.log('❌ Confianza insuficiente (' + (highestPrediction.probability * 100).toFixed(2) + '% < 70%). Mostrando error 404');
        this.prediction = { 
          className: 'No fue posible reconocer el ítem capturado', 
          probability: highestPrediction.probability 
        };
        this.isModalOpen = true;
      } else {
        // Mapear la clase del modelo al ID correcto en los datos JSON
        const mappedId = this.classToIdMapping[highestPrediction.className];
        
        if (!mappedId) {
          console.log('⚠️ Clase no encontrada en el mapeo:', highestPrediction.className);
          console.log('📝 Clases disponibles:', Object.keys(this.classToIdMapping));
          this.prediction = { 
            className: 'No fue posible reconocer el ítem capturado', 
            probability: highestPrediction.probability 
          };
          this.isModalOpen = true;
          return;
        }

        this.prediction = highestPrediction;
        console.log('✅ Clase detectada exitosamente:', {
          claseOriginal: highestPrediction.className,
          idMapeado: mappedId,
          confianza: (highestPrediction.probability * 100).toFixed(2) + '%'
        });
        
        // Navegar a la ficha técnica usando el ID correcto
        this.router.navigate(['/ficha-tecnica', mappedId], { queryParams: { cam: true } });
      }

    } catch (error) {
      console.error('💥 Error en la predicción:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        detalles: error
      });
      
      // En caso de error, mostrar mensaje de error 404
      this.prediction = { 
        className: 'Error al procesar la imagen. Por favor intenta de nuevo.', 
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
