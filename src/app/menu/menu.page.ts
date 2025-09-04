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
    console.log('🟡 [MENU-PREDICT] Iniciando predictPhoto desde menú...');
    console.log('🟡 [MENU-PREDICT] Foto recibida:', {
      webPath: photo.webPath,
      filePath: photo.filePath,
      webViewPath: photo.webViewPath
    });

    if (!this.model) {
      console.error('❌ [MENU-PREDICT] Modelo no cargado - abortando predicción');
      return;
    }
    console.log('✅ [MENU-PREDICT] Modelo disponible, continuando...');

    // Mostrar loader 
    this.isModalOpen = true;

    console.log('🟡 [MENU-PREDICT] Creando elemento Image...');
    const image = new Image();
    image.crossOrigin = 'anonymous';

    console.log('🟡 [MENU-PREDICT] Configurando promesa de carga de imagen...');
    const loadImage = new Promise<void>((resolve, reject) => {
      image.onload = () => {
        console.log('✅ [MENU-PREDICT] Imagen cargada exitosamente');
        console.log('🟡 [MENU-PREDICT] Dimensiones de la imagen:', image.width + 'x' + image.height);
        resolve();
      };
      image.onerror = (e) => {
        console.error('❌ [MENU-PREDICT] Error cargando imagen:', e);
        reject(e);
      };
    });

    console.log('🟡 [MENU-PREDICT] Estableciendo src de la imagen:', photo.webViewPath);
    image.src = photo.webViewPath;

    try {
      await loadImage;
      
      // Crear un canvas para redimensionar la imagen a 224x224 (tamaño esperado por el modelo)
      console.log('🟡 [MENU-PREDICT] Creando canvas para redimensionar a 224x224...');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      canvas.width = 224;
      canvas.height = 224;
      
      // Dibujar la imagen redimensionada en el canvas
      ctx.drawImage(image, 0, 0, 224, 224);
      console.log('✅ [MENU-PREDICT] Imagen redimensionada a 224x224');
      
      console.log('🔍 [MENU-PREDICT] Iniciando predicción con el modelo...');
      const predictions: Prediction[] = await this.model.predict(canvas);
      console.log('📊 [MENU-PREDICT] Predicciones obtenidas:', predictions);

      const highestPrediction = predictions.reduce((prev: Prediction, current: Prediction) => 
        (prev.probability > current.probability) ? prev : current
      );

      console.log('🎯 [MENU-PREDICT] Predicción con mayor probabilidad:', {
        clase: highestPrediction.className,
        confianza: (highestPrediction.probability * 100).toFixed(2) + '%'
      });

      this.prediction = highestPrediction;
      this.closeModal();

      // Definir un umbral de confianza mínimo (70%)
      const confidenceThreshold = 0.7;
      
      if (highestPrediction.probability < confidenceThreshold) {
        console.log('❌ [MENU-PREDICT] Confianza insuficiente (' + (highestPrediction.probability * 100).toFixed(2) + '% < 70%). Mostrando error');
        this.prediction = { 
          className: 'No fue posible reconocer el ítem capturado', 
          probability: highestPrediction.probability 
        };
        this.isModalOpen = true;
        return;
      }

      // Mapeo entre las clases del modelo de Teachable Machine y los IDs de los datos JSON
      const classToIdMapping: { [key: string]: string } = {
        'Antracnosis': 'Enfermedad_Antracnosis',
        'Mancha de Hierro': 'Enfermedad_ManchadeHierro',
        'Roya': 'Enfermedad_Roya',
        'Ojo de Gallo': 'Enfermedad_OjodeGallo',
        'Deficiencia de Azufre': 'Deficiencia_Azufre',
        'Deficiencia de Potasio': 'Deficiencia_Potasio'
      };

      console.log('🟡 [MENU-PREDICT] Buscando mapeo para clase:', highestPrediction.className);
      const mappedId = classToIdMapping[highestPrediction.className];

      if (!mappedId) {
        console.log('⚠️ [MENU-PREDICT] Clase no encontrada en el mapeo:', highestPrediction.className);
        console.log('📝 [MENU-PREDICT] Clases disponibles:', Object.keys(classToIdMapping));
        this.prediction = { 
          className: 'No fue posible reconocer el ítem capturado', 
          probability: highestPrediction.probability 
        };
        this.isModalOpen = true;
        return;
      }

      console.log('✅ [MENU-PREDICT] Clase detectada exitosamente:', {
        claseOriginal: highestPrediction.className,
        idMapeado: mappedId,
        confianza: (highestPrediction.probability * 100).toFixed(2) + '%'
      });
      
      console.log('🟡 [MENU-PREDICT] Intentando navegar a ficha técnica...');
      console.log('🟡 [MENU-PREDICT] Ruta destino: /ficha-tecnica/' + mappedId);
      console.log('🟡 [MENU-PREDICT] Parámetros de consulta: { cam: true }');
      
      setTimeout(async () => {
        try {
          await this.router.navigate(['/ficha-tecnica', mappedId], { queryParams: { cam: true } });
          console.log('✅ [MENU-PREDICT] Navegación exitosa');
        } catch (navigationError) {
          console.error('❌ [MENU-PREDICT] Error en navegación:', {
            error: navigationError,
            ruta: '/ficha-tecnica/' + mappedId
          });
        }
      }, 200);

    } catch (error) {
      console.error('💥 [MENU-PREDICT] Error en la predicción:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        detalles: error
      });
      
      this.closeModal();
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
