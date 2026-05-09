import { Injectable, signal } from '@angular/core';
import { Piece, PieceType, PieceColor } from '../models/piece.model';

// Тип для позиции на доске
export interface Position {
  row: number;
  col: number; 
}

// Тип для хода
export interface Move {
  from: Position;
  to: Position;
}


@Injectable({
  providedIn: 'root'
})
export class ChessGameService {
  // Доска 8x8, null - пустая клетка
  private boardSignal = signal<(Piece | null)[][]>([]);
  readonly board = this.boardSignal.asReadonly();

  // Статус игры
  private gameStatusSignal = signal<'active' | 'whiteWon' | 'blackWon'>('active');
  readonly gameStatus = this.gameStatusSignal.asReadonly();
  
  // Текущий игрок (белые ходят первыми)
  private currentPlayerSignal = signal<PieceColor>('white');
  readonly currentPlayer = this.currentPlayerSignal.asReadonly();
  
  // Выбранная клетка (для подсветки)
  private selectedPositionSignal = signal<Position | null>(null);
  readonly selectedPosition = this.selectedPositionSignal.asReadonly();
  
  // Возможные ходы для выбранной фигуры
  private validMovesSignal = signal<Position[]>([]);
  readonly validMoves = this.validMovesSignal.asReadonly();
  
  constructor() {
    this.initBoard();
  }
  
  private initBoard(): void {
    // Пустая доска 8 х 8
    const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Пешки
    for (let col = 0; col < 8; col++) {
      board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };  // Черные 
      board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };  // Белые 
    }
    
    // Черные
    const backRowBlack = [
      'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
    ];
    for (let col = 0; col < 8; col++) {
      board[0][col] = { 
        type: backRowBlack[col] as PieceType, 
        color: 'black', 
        hasMoved: false 
      };
    }
    
    // Белые
    const backRowWhite = [
      'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'
    ];
    for (let col = 0; col < 8; col++) {
      board[7][col] = { 
        type: backRowWhite[col] as PieceType, 
        color: 'white', 
        hasMoved: false 
      };
    }
    
    this.boardSignal.set(board);
  }
  
checkKingPresence(color: PieceColor): boolean
{
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = this.boardSignal()[row][col];
      if (piece?.type === 'king' && piece?.color === color) {
        return true; // Король найден
      }
    }
  }
  return false; // Король не найден
}
  
  selectPosition(row: number, col: number): void {

    if (this.gameStatusSignal() !== 'active') {
      return;
    }

    const selected = this.selectedPositionSignal();
    const piece = this.boardSignal()[row][col];
    
    if (selected === null) {
     
      if (piece && piece.color === this.currentPlayerSignal()) {
        this.selectedPositionSignal.set({ row, col });
        this.calculateValidMoves(row, col);
      }
    } 
    else {
      const isValidMove = this.isValidMove(selected.row, selected.col, row, col);
      
      if (isValidMove) {
        this.makeMove(selected.row, selected.col, row, col);
      }
      
      this.selectedPositionSignal.set(null);
      this.validMovesSignal.set([]);
    }
  }

  private isValidMove(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean {
    const piece = this.boardSignal()[fromRow][fromCol];
    if (!piece) return false;
    
    const targetPiece = this.boardSignal()[toRow][toCol];
    
    if (targetPiece && targetPiece.color === piece.color) return false;
    
    const deltaRow = toRow - fromRow;
    const deltaCol = toCol - fromCol;
    
    switch (piece.type) {
      case 'pawn':
        return this.isValidPawnMove(piece, fromRow, fromCol, toRow, toCol, deltaRow, deltaCol);
      case 'rook':
        return this.isValidRookMove(fromRow, fromCol, toRow, toCol, deltaRow, deltaCol);
      case 'knight':
        return this.isValidKnightMove(deltaRow, deltaCol);
      case 'bishop':
        return this.isValidBishopMove(fromRow, fromCol, toRow, toCol, deltaRow, deltaCol);
      case 'queen':
        return this.isValidQueenMove(fromRow, fromCol, toRow, toCol, deltaRow, deltaCol);
      case 'king':
        return this.isValidKingMove(deltaRow, deltaCol);
      default:
        return false;
    }
  }
  
  private isValidPawnMove(
    piece: Piece, 
    fromRow: number, fromCol: number, 
    toRow: number, toCol: number,
    deltaRow: number, deltaCol: number
  ): boolean {
    const direction = piece.color === 'white' ? -1 : 1;
    const startRow = piece.color === 'white' ? 6 : 1; 
    
    if (deltaCol === 0 && deltaRow === direction) {
      return this.boardSignal()[toRow][toCol] === null;
    }
    
    if (deltaCol === 0 && deltaRow === direction * 2 && fromRow === startRow) {
      const intermediateRow = fromRow + direction;
      return this.boardSignal()[toRow][toCol] === null && 
             this.boardSignal()[intermediateRow][fromCol] === null;
    }
    
    if (Math.abs(deltaCol) === 1 && deltaRow === direction) {
      const targetPiece = this.boardSignal()[toRow][toCol];
      return targetPiece !== null && targetPiece.color !== piece.color;
    }
    
    return false;
  }
  
  // Ход ладьи
  private isValidRookMove(
    fromRow: number, fromCol: number, 
    toRow: number, toCol: number,
    deltaRow: number, deltaCol: number
  ): boolean {
    if (deltaRow !== 0 && deltaCol !== 0) return false;
    return this.isPathClear(fromRow, fromCol, toRow, toCol);
  }
  
  // Ход коня
  private isValidKnightMove(deltaRow: number, deltaCol: number): boolean {
    return (Math.abs(deltaRow) === 2 && Math.abs(deltaCol) === 1) ||
           (Math.abs(deltaRow) === 1 && Math.abs(deltaCol) === 2);
  }
  
  // Ход слоняры
  private isValidBishopMove(
    fromRow: number, fromCol: number, 
    toRow: number, toCol: number,
    deltaRow: number, deltaCol: number
  ): boolean {
    if (Math.abs(deltaRow) !== Math.abs(deltaCol)) return false;
    return this.isPathClear(fromRow, fromCol, toRow, toCol);
  }
  
  // Ход ферзя
  private isValidQueenMove(
    fromRow: number, fromCol: number, 
    toRow: number, toCol: number,
    deltaRow: number, deltaCol: number
  ): boolean {
    // Ферзь ходит как ладья или слон
    const isRookMove = deltaRow === 0 || deltaCol === 0;
    const isBishopMove = Math.abs(deltaRow) === Math.abs(deltaCol);
    
    if (!isRookMove && !isBishopMove) return false;
    return this.isPathClear(fromRow, fromCol, toRow, toCol);
  }
  
  // Ход короля
  private isValidKingMove(deltaRow: number, deltaCol: number): boolean {
    return Math.abs(deltaRow) <= 1 && Math.abs(deltaCol) <= 1;
  }
  
  private isPathClear(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean {
    const deltaRow = Math.sign(toRow - fromRow);
    const deltaCol = Math.sign(toCol - fromCol);
    
    let currentRow = fromRow + deltaRow;
    let currentCol = fromCol + deltaCol;
    
    while (currentRow !== toRow || currentCol !== toCol) {
      if (this.boardSignal()[currentRow][currentCol] !== null) {
        return false; 
      }
      currentRow += deltaRow;
      currentCol += deltaCol;
    }
    
    return true;
  }
  
  // Рассчитать все возможные ходы для фигуры на позиции
  private calculateValidMoves(row: number, col: number): void {
    const moves: Position[] = [];
    
    for (let toRow = 0; toRow < 8; toRow++) {
      for (let toCol = 0; toCol < 8; toCol++) {
        if (this.isValidMove(row, col, toRow, toCol)) {
          moves.push({ row: toRow, col: toCol });
        }
      }
    }
    
    this.validMovesSignal.set(moves);
  }
  
private makeMove(fromRow: number, fromCol: number, toRow: number, toCol: number): void {
  const newBoard = this.boardSignal().map(row => [...row]);
  const piece = newBoard[fromRow][fromCol];
  
  if (!piece) return;
  
  const currentPlayer = this.currentPlayerSignal();
  
  newBoard[toRow][toCol] = { ...piece, hasMoved: true };
  newBoard[fromRow][fromCol] = null;
  
  this.boardSignal.set(newBoard);
  
  const opponent = currentPlayer === 'white' ? 'black' : 'white';
  
  const kingExists = this.checkKingPresence(opponent);
  
  if (!kingExists) {
    if (currentPlayer === 'white') {
      this.gameStatusSignal.set('whiteWon');
    } else {
      this.gameStatusSignal.set('blackWon');
    }
    return; // Игра окончена 
  }
  
  this.currentPlayerSignal.set(opponent);
}
  
  resetGame(): void {
    this.initBoard();
    this.currentPlayerSignal.set('white');
    this.selectedPositionSignal.set(null);
    this.validMovesSignal.set([]);
    this.gameStatusSignal.set('active');
  }
  
  isValidMovePosition(row: number, col: number): boolean {
    return this.validMovesSignal().some(move => move.row === row && move.col === col);
  }
  
  // Получить фигуру на позиции
  getPieceAt(row: number, col: number): Piece | null {
    return this.boardSignal()[row][col];
  }
}