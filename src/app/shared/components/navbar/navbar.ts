import { isPlatformBrowser } from '@angular/common';
import { Component, HostListener, inject, PLATFORM_ID } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink,RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
   private ID: any = inject(PLATFORM_ID);
  isLoggedIn: boolean = true;
  isSidebarOpen = false;
  isMobileScreen: boolean = false;

  ngOnInit() {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    if (isPlatformBrowser(this.ID)) {
      this.isMobileScreen = window.innerWidth < 768;
    }
    if (!this.isMobileScreen && this.isSidebarOpen) {
      this.isSidebarOpen = false;
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  isVisible = true;
  lastScrollY = 0;

  @HostListener('window:scroll')
  onScroll() {
    const currentScrollY = window.scrollY;

    if (currentScrollY < 100) {
      this.isVisible = true;
    } else if (currentScrollY > this.lastScrollY) {
      this.isVisible = false;
    } else {
      this.isVisible = true;
    }

    this.lastScrollY = currentScrollY;
  }
}
