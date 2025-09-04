# Coffee Check App

## Proyecto Overview
Coffee Check App es una aplicación móvil/web desarrollada con Ionic Angular que utiliza inteligencia artificial (Teachable Machine de Google) para detectar enfermedades y deficiencias en plantas de café mediante el análisis de imágenes de las hojas.

## Estado Actual del Proyecto
- **Estado**: ✅ Funcional, optimizado y listo para exportación Git
- **Última modificación**: 2025-09-04
- **Framework**: Ionic Angular v8 con Angular v17
- **Modelo de IA**: Teachable Machine Image Model con 6 clases de detección

## Clases de Detección del Modelo
El modelo puede detectar las siguientes condiciones en hojas de café:
1. **Antracnosis** - Enfermedad fúngica
2. **Mancha de Hierro** - Enfermedad fúngica
3. **Roya** - Enfermedad fúngica muy común en café
4. **Ojo de Gallo** - Enfermedad fúngica
5. **Deficiencia de Azufre** - Problema nutricional
6. **Deficiencia de Potasio** - Problema nutricional

## Arquitectura del Proyecto

### Frontend
- **Framework**: Ionic Angular 8 + Angular 17
- **Styling**: SCSS + Ionic Components
- **Ruta principal**: `/caracterizacion-ia` - Página de captura y análisis de imágenes
- **Puerto**: 5000 (configurado para Replit)

### Modelo de IA
- **Ubicación**: `src/assets/model/`
- **Archivos**: model.json, metadata.json, weights.bin
- **Tamaño de imagen**: 224x224 píxeles
- **Umbral de confianza**: 70% (configurado para evitar falsos positivos)
- **Mapeo automático**: Clases del modelo → IDs en data.json

### Funcionalidades Principales
1. **Captura de imagen**: Uso de Capacitor Camera API
2. **Procesamiento de imagen**: Redimensionamiento automático a 224x224px
3. **Predicción con IA**: Uso de @teachablemachine/image + TensorFlow.js
4. **Manejo de errores**: Respuesta "la imagen del error 404" para imágenes no reconocidas
5. **Navegación**: Redirección automática a ficha técnica de la enfermedad detectada

## Cambios Recientes Implementados (2025-09-04)
- ✅ **Modelo actualizado**: Cambiada ubicación de assets/modelos/ a assets/model/
- ✅ **Mapeo perfecto**: Sincronización exacta entre metadata.json y data.json
- ✅ **Swiper optimizado**: Loop dinámico que se desactiva cuando hay < 2 imágenes
- ✅ **Manejo de estados**: this.load correctamente gestionado para carga/error
- ✅ **Umbral de confianza**: 70% implementado correctamente
- ✅ **Redimensionamiento**: Imágenes automáticamente a 224x224px
- ✅ **Navegación inteligente**: Mapeo automático de clases a IDs
- ✅ **Proyecto optimizado**: Listo para exportación y deployment local

## Configuración de Desarrollo

### Comandos Disponibles
- `npm start` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm test` - Ejecuta las pruebas unitarias
- `npm run lint` - Ejecuta el linter

### Configuración de Servidor
- **Host**: 0.0.0.0 (permite acceso desde Replit proxy)
- **Puerto**: 5000
- **Hosts permitidos**: .replit.dev, .repl.co, localhost

## Dependencias Principales
- @angular/core: ^17.0.0
- @ionic/angular: ^8.0.0
- @teachablemachine/image: ^0.8.5
- @tensorflow/tfjs: Instalado como dependencia
- @capacitor/camera: ^6.0.1
- @capacitor/filesystem: ^6.0.0

## Uso de la Aplicación
1. Acceder a la página "Caracterización IA"
2. Tocar el botón de cámara para capturar una imagen de una hoja de café
3. La aplicación automáticamente:
   - Redimensiona la imagen a 224x224px
   - Ejecuta el modelo de IA
   - Si detecta una condición con >70% de confianza: navega a la ficha técnica
   - Si no reconoce la imagen: muestra "la imagen del error 404"

## Notas Técnicas
- El modelo utiliza la versión 1.3.1 de TensorFlow.js por compatibilidad con Teachable Machine
- Las imágenes se procesan usando Canvas API para el redimensionamiento
- La aplicación usa Capacitor para funcionalidades nativas como cámara
- Configuración optimizada para deployment en Replit y funcionamiento con proxy