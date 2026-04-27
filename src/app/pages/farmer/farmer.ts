import { NgIf } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-farmer',
  imports: [NgIf],
  templateUrl: './farmer.html',
  styleUrl: './farmer.scss',
})
export class Farmer {
    activeTab: string = 'products';

}
