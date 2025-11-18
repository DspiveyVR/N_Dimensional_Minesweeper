import { Grid } from "@mui/material";
import Square from "./Square";
import { useState } from "react";
import { deepCopy } from './utils';

const BOARD_SIDE = 4;

const findAdjacent = (squares, x, y) => {
  let adjacentBombsCount = 0;
  let adjacencyMatrix = [];
  for (let i = y - 1; i < y + 2; i++) {
    for (let j = x - 1; j < x + 2; j++) {
      if (squares[i] && squares[i][j]) {
        adjacentBombsCount =  squares[i][j].hasBomb ? adjacentBombsCount + 1 : adjacentBombsCount;
        adjacencyMatrix.push({ x: j, y: i });
      }
    }
  }

  return {adjacentBombs: adjacentBombsCount, adjacencyMatrix};
};

const getInitialSquares = () => {
  const getSquareRow = () => Array.from({ length: BOARD_SIDE }, () => 
  { return {hasBomb: Math.random() <= 0.20, isHidden: true, adjacentCount: 0}; });
  const initSquares = Array.from({length: BOARD_SIDE}, () => getSquareRow());
  initSquares.forEach((row, y) => 
    row.forEach((sq, x) => { sq.adjacentCount = findAdjacent(initSquares, x, y).adjacentBombs}));

  return initSquares;
};

// const getInitialSquares = () => {
//   return Array.from({length: BOARD_SIDE}, () => getPlane());
// };

const Board = () => {
  const [squares, setSquares] = useState(getInitialSquares());
  const [highlighted, setHighlighted] = useState([]);

  const handleSetHighlighted = (x, y) => setHighlighted(findAdjacent(squares, x, y).adjacencyMatrix);

  const clearSquareWithAdjacent = (x, y, newSquares) => {
    newSquares[y][x].isHidden = false;

    if (newSquares[y][x].adjacentCount == 0) {
      for (let i = y - 1; i < y + 2; i++) {
        for (let j = x - 1; j < x + 2; j++) {
          if (newSquares[i] && newSquares[i][j] && !newSquares[i][j].visited) {
            newSquares[i][j].visited = true;
            if (newSquares[i][j].adjacentCount == 0) {
              clearSquareWithAdjacent(j, i, newSquares);
            } else {
              newSquares[i][j].isHidden = false;
            }
          }
        }
      }
    }
  };

  const handleSquareClick = (x, y) => {
    const newSquares = deepCopy(squares).map(row => row.map(sq => { return { ...sq, visited: false }}));
    clearSquareWithAdjacent(x, y, newSquares);

    setSquares(newSquares);
  };

  return (
    <Grid container direction='column'>
      {
        squares.map((row, y) => (
          <Grid key={y} container direction='row'>
            {row.map((s, x) => {
              console.log(`${x}, ${y}`);
              return (
                <Grid key={`${x}, ${y}`} onClick={() => handleSquareClick(x, y)}>
                  <Square 
                    hasBomb={s.hasBomb} 
                    isHidden={s.isHidden} 
                    adjacentCount={s.adjacentCount} 
                    onMouseEnter={() => handleSetHighlighted(x, y)}
                    onMouseLeave={() => setHighlighted([])}
                    highlighted={!!highlighted.find(c => c.x === x && c.y === y)}
                  />
                </ Grid>
              )})}
          </Grid >
        ))
      }
    </Grid>
  );
};

export default Board;