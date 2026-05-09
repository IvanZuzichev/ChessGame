import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChessGameService } from '../../services/chess-game';
import { getPieceSymbol, Piece, PieceColor } from '../../models/piece.model';

@Component({
  selector: 'app-chess-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chess-board.html',
  styleUrls: ['./chess-board.scss']
})
export class ChessBoardComponent {
  protected gameService = inject(ChessGameService);


 constructor() {
    // Отслеживаем изменения статуса игры
    effect(() => {
      const status = this.gameService.gameStatus();
      if (status === 'whiteWon') {
        // setTimeout нужен, чтобы alert не блокировал обновление Angular
        setTimeout(() => {
          alert('Поздравляем! Белые победили!');
        }, 10);
      } else if (status === 'blackWon') {
        setTimeout(() => {
          alert('Поздравляем! Черные победили!');
        }, 10);
      }
    });
  }
  
  // Ряды для отображения (8-1 для нумерации)
  rows = [0, 1, 2, 3, 4, 5, 6, 7];
  cols = [0, 1, 2, 3, 4, 5, 6, 7];
  
  // Буквы для колонок (A-H)
  colLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  
  // Символ фигуры для отображения
  getPieceSymbol(piece: Piece | null): string {
    if (!piece) return '';
    return getPieceSymbol(piece);
  }
  
  // SCSS класс для фигуры (для цвета)
  getPieceColorClass(piece: Piece | null): string {
    if (!piece) return '';
    return piece.color === 'white' ? 'piece-white' : 'piece-black';
  }
  
  // Обработка клика по клетке
  onCellClick(row: number, col: number): void {
    this.gameService.selectPosition(row, col);
  }
  
  // Проверка, выбрна ли клетка
  shouldHighlight(row: number, col: number): boolean {
    const selected = this.gameService.selectedPosition();
    if (!selected) return false;
    
    if (selected.row === row && selected.col === col) {
      return true;
    }
    
    return this.gameService.isValidMovePosition(row, col);
  }
  
  getHighlightClass(row: number, col: number): string {
    const selected = this.gameService.selectedPosition();
    if (selected && selected.row === row && selected.col === col) {
      return 'cell-selected';
    }
    if (this.gameService.isValidMovePosition(row, col)) {
      return 'cell-valid-move';
    }
    return '';
  }
  
  // Кто ходит
  getCurrentPlayerName(): string {
    return this.gameService.currentPlayer() === 'white' ? 'Белые' : 'Черные';
  }
  
  // Рестарт
  resetGame(): void {
    this.gameService.resetGame();
  }
}