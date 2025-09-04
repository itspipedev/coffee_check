import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory, WriteFileResult } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { Photo } from '../models/photo.interface';

@Injectable({
  providedIn: 'root'
})
export class PhotoService {

  public photos: Photo[] = [];
  private PHOTO_STORAGE: string = 'photos';

  constructor() {}

  public async addNewToGallery(): Promise<void> {
    console.log('🟡 [PHOTO-SERVICE] Iniciando addNewToGallery...');
    
    try {
      console.log('🟡 [PHOTO-SERVICE] Intentando acceder a la cámara...');
      // Tomar una foto
      const capturedPhoto = await Camera.getPhoto({
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
        quality: 100
      });
      
      console.log('✅ [PHOTO-SERVICE] Foto capturada exitosamente');
      console.log('🟡 [PHOTO-SERVICE] Detalles de la foto capturada:', {
        webPath: capturedPhoto.webPath,
        format: capturedPhoto.format,
        saved: capturedPhoto.saved
      });

      console.log('🟡 [PHOTO-SERVICE] Guardando imagen...');
      const savedImageFile = await this.savePicture(capturedPhoto);
      console.log('✅ [PHOTO-SERVICE] Imagen guardada exitosamente');
      
      this.photos.unshift(savedImageFile);
      console.log('✅ [PHOTO-SERVICE] Foto agregada al array. Total fotos:', this.photos.length);

      console.log('🟡 [PHOTO-SERVICE] Guardando en Preferences...');
      // Guardar en Preferences
      await Preferences.set({
        key: this.PHOTO_STORAGE,
        value: JSON.stringify(this.photos),
      });
      console.log('✅ [PHOTO-SERVICE] Fotos guardadas en Preferences exitosamente');
      
    } catch (error) {
      console.error('❌ [PHOTO-SERVICE] Error en addNewToGallery:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : null,
        detalles: error
      });
      throw error; // Re-throw para que el componente pueda manejarlo
    }
  }

  public async savePicture(photo: any): Promise<Photo> {
    console.log('🟡 [PHOTO-SERVICE] Iniciando savePicture...');
    
    try {
      console.log('🟡 [PHOTO-SERVICE] Convirtiendo a base64...');
      const base64Data = await this.readAsBase64(photo);
      console.log('✅ [PHOTO-SERVICE] Conversión a base64 exitosa, longitud:', base64Data.length);
      
      const fileName = new Date().getTime() + '.jpeg';
      console.log('🟡 [PHOTO-SERVICE] Nombre de archivo generado:', fileName);

      console.log('🟡 [PHOTO-SERVICE] Escribiendo archivo en sistema...');
      const savedFile: WriteFileResult = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Data
      });
      console.log('✅ [PHOTO-SERVICE] Archivo guardado exitosamente:', savedFile.uri);

      const photoObject = {
        webPath: fileName,
        filePath: savedFile.uri,
        webViewPath: photo.webPath,
      };
      console.log('✅ [PHOTO-SERVICE] Objeto Photo creado:', photoObject);
      
      return photoObject;
      
    } catch (error) {
      console.error('❌ [PHOTO-SERVICE] Error en savePicture:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : null,
        detalles: error
      });
      throw error;
    }
  }

  public async loadSaved(): Promise<void> {
    console.log('🟡 [PHOTO-SERVICE] Iniciando loadSaved...');
    
    try {
      console.log('🟡 [PHOTO-SERVICE] Obteniendo fotos de Preferences...');
      const photoList = await Preferences.get({ key: this.PHOTO_STORAGE });
      
      if (photoList.value) {
        console.log('✅ [PHOTO-SERVICE] Fotos encontradas en Preferences');
        this.photos = JSON.parse(photoList.value) || [];
        console.log('✅ [PHOTO-SERVICE] Fotos cargadas:', this.photos.length, 'fotos');
      } else {
        console.log('🟡 [PHOTO-SERVICE] No hay fotos guardadas, inicializando array vacío');
        this.photos = [];
      }
      
    } catch (error) {
      console.error('❌ [PHOTO-SERVICE] Error en loadSaved:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : null,
        detalles: error
      });
      this.photos = []; // Fallback a array vacío
    }
  }

  private async readAsBase64(photo: any): Promise<string> {
    console.log('🟡 [PHOTO-SERVICE] Iniciando readAsBase64...');
    console.log('🟡 [PHOTO-SERVICE] webPath de la foto:', photo.webPath);
    
    try {
      console.log('🟡 [PHOTO-SERVICE] Realizando fetch de la imagen...');
      const response = await fetch(photo.webPath);
      console.log('✅ [PHOTO-SERVICE] Fetch exitoso, status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      console.log('🟡 [PHOTO-SERVICE] Convirtiendo respuesta a blob...');
      const blob = await response.blob();
      console.log('✅ [PHOTO-SERVICE] Blob creado, tamaño:', blob.size, 'bytes, tipo:', blob.type);
      
      console.log('🟡 [PHOTO-SERVICE] Convirtiendo blob a base64...');
      const base64Result = await this.convertBlobToBase64(blob) as string;
      console.log('✅ [PHOTO-SERVICE] Conversión a base64 exitosa, longitud:', base64Result.length);
      
      return base64Result;
      
    } catch (error) {
      console.error('❌ [PHOTO-SERVICE] Error en readAsBase64:', {
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : null,
        detalles: error
      });
      throw error;
    }
  }

  private convertBlobToBase64 = (blob: Blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(blob);
    });
}
