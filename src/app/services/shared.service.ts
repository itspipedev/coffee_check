import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private triggerAddPhotoSource = new Subject<void>();
  triggerAddPhoto$ = this.triggerAddPhotoSource.asObservable();

  triggerAddPhoto() {
    this.triggerAddPhotoSource.next();
  }
}
