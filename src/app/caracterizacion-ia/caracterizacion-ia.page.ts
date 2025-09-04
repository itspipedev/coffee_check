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
    console.log('🟡 [INIT] Iniciando ngOnInit...');
    
    try {
      // Cargar data del JSON
      console.log('🟡 [INIT] Cargando datos JSON...');
      this.http.get<any[]>('assets/data/data.json').subscribe({
        next: (responseData) => {
          this.data = responseData;
          console.log('✅ [INIT] Datos JSON cargados exitosamente:', this.data.length, 'elementos');
        },
        error: (error) => {
          console.error('❌ [INIT] Error cargando datos JSON:', error);
        }
      });

      console.log('🟡 [INIT] Cargando fotos guardadas...');
      await this.photoService.loadSaved();
      this.photos = this.photoService.photos;
      console.log('✅ [INIT] Fotos cargadas:', this.photos.length, 'fotos');

      // Usar rutas absolutas desde assets
      const modelURL = 'assets/modelos/model.json';
      const metadataURL = 'assets/modelos/metadata.json';

      console.log('🟡 [INIT] Iniciando carga del modelo IA...');
      console.log('🟡 [INIT] URL del modelo:', modelURL);
      console.log('🟡 [INIT] URL de metadata:', metadataURL);
      console.log('🟡 [INIT] tmImage disponible:', typeof tmImage);

      this.model = await tmImage.load(modelURL, metadataURL);
      this.maxPredictions = this.model.getTotalClasses();
      console.log('✅ [INIT] Modelo cargado correctamente. Total de clases:', this.maxPredictions);
      console.log('✅ [INIT] Tipo de modelo:', typeof this.model);
      console.log('✅ [INIT] Métodos del modelo:', Object.getOwnPropertyNames(this.model));
      console.log('✅ [INIT] Mapeo de clases disponible:', Object.keys(this.classToIdMapping));
      
    } catch (error) {
      console.error('❌ [INIT] Error crítico en ngOnInit:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : null,
        detalles: error
      });
    }
    
    console.log('✅ [INIT] ngOnInit completado');
  }

  async addPhotoToGallery() {
    console.log('🟡 [CAMERA] Iniciando proceso de captura de foto...');
    
    try {
      console.log('🟡 [CAMERA] Llamando al servicio de foto...');
      await this.photoService.addNewToGallery();
      console.log('✅ [CAMERA] Foto capturada exitosamente');
      console.log('🟡 [CAMERA] Total de fotos después de captura:', this.photos.length);
      
      if (this.photos.length > 0) {
        console.log('🟡 [CAMERA] Iniciando predicción de la foto más reciente...');
        console.log('🟡 [CAMERA] Estado del modelo antes de predicción:', this.model ? 'CARGADO' : 'NO CARGADO');
        await this.predictPhoto(this.photos[0]);
      } else {
        console.error('❌ [CAMERA] No hay fotos disponibles para predicción');
      }
      
    } catch (error) {
      console.error('❌ [CAMERA] Error en addPhotoToGallery:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : null,
        detalles: error
      });
    }
  }

  async predictPhoto(photo: Photo) {
    console.log('🟡 [PREDICT] Iniciando predictPhoto...');
    console.log('🟡 [PREDICT] Foto recibida:', {
      webPath: photo.webPath,
      filePath: photo.filePath,
      webViewPath: photo.webViewPath
    });

    if (!this.model) {
      console.error('❌ [PREDICT] Modelo no cargado - abortando predicción');
      return;
    }
    console.log('✅ [PREDICT] Modelo disponible, continuando...');

    console.log('🟡 [PREDICT] Creando elemento Image...');
    const image = new Image();
    image.crossOrigin = 'anonymous';
    
    console.log('🟡 [PREDICT] Configurando promesa de carga de imagen...');
    const loadImage = new Promise<void>((resolve, reject) => {
      image.onload = () => {
        console.log('✅ [PREDICT] Imagen cargada exitosamente');
        console.log('🟡 [PREDICT] Dimensiones de la imagen:', image.width + 'x' + image.height);
        resolve();
      };
      image.onerror = (e) => {
        console.error('❌ [PREDICT] Error cargando imagen:', e);
        reject(e);
      };
    });

    console.log('🟡 [PREDICT] Estableciendo src de la imagen:', photo.webViewPath);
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
        console.log('🟡 [PREDICT] Buscando mapeo para clase:', highestPrediction.className);
        const mappedId = this.classToIdMapping[highestPrediction.className];
        
        if (!mappedId) {
          console.log('⚠️ [PREDICT] Clase no encontrada en el mapeo:', highestPrediction.className);
          console.log('📝 [PREDICT] Clases disponibles:', Object.keys(this.classToIdMapping));
          this.prediction = { 
            className: 'No fue posible reconocer el ítem capturado', 
            probability: highestPrediction.probability 
          };
          this.isModalOpen = true;
          return;
        }

        this.prediction = highestPrediction;
        console.log('✅ [PREDICT] Clase detectada exitosamente:', {
          claseOriginal: highestPrediction.className,
          idMapeado: mappedId,
          confianza: (highestPrediction.probability * 100).toFixed(2) + '%'
        });
        
        console.log('🟡 [PREDICT] Intentando navegar a ficha técnica...');
        console.log('🟡 [PREDICT] Ruta destino: /ficha-tecnica/' + mappedId);
        console.log('🟡 [PREDICT] Parámetros de consulta: { cam: true }');
        
        // Navegar a la ficha técnica usando el ID correcto
        try {
          await this.router.navigate(['/ficha-tecnica', mappedId], { queryParams: { cam: true } });
          console.log('✅ [PREDICT] Navegación exitosa');
        } catch (navigationError) {
          console.error('❌ [PREDICT] Error en navegación:', {
            error: navigationError,
            ruta: '/ficha-tecnica/' + mappedId
          });
        }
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
