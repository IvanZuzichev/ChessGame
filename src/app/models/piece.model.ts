// Типы фигур
export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

// Цвета фигур
export type PieceColor = 'white' | 'black';

export interface Piece {
  type: PieceType;    
  color: PieceColor; 
  hasMoved: boolean;  
}

// Константы отображения фигур 
export const pieceSymbols: Record<PieceType, string> = {
  king: 'Кр',      // Король
  queen: 'Ф',      // Ферзь
  rook: 'Л',       // Ладья
  bishop: 'С',     // Слоняра
  knight: 'К',     // Конь
  pawn: 'П'        // Пешка
};

// Получить символ для отображения
export function getPieceSymbol(piece: Piece | null): string {
  if (!piece) return '';
  return pieceSymbols[piece.type];
}

export function getPieceColorSymbol(color: PieceColor): string {
  return color === 'white' ? 'Белые' : 'Черные';
}