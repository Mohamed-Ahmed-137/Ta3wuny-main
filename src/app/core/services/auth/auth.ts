import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseUrl } from '../../../shared/environments/base-url';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private httpClient = inject(HttpClient);

  Login(form: object): Observable<any> {
    return this.httpClient.post(`${BaseUrl.url}api/Auth/login`, form);
  }
  Register(form: object): Observable<any> {
    return this.httpClient.post(`${BaseUrl.url}api/Auth/register`, form);
  }
}
