import { Component } from '@angular/core';
import { ChessBoardComponent } from './components/chess-board/chess-board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChessBoardComponent],
  template: `
    <app-chess-board></app-chess-board>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: #f0d9b5;
    }
  `]
})
export class App {
  title = 'ChessGame';
}