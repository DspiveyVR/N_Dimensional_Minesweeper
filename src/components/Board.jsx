import { Grid } from "@mui/material";
import Square from "./Square";
import { useState } from "react";
import { deepCopy } from './utils';

const BOARD_SIDE = 4;
const DIMENSIONS = 4;

const findAdjacentInPlane = (squares, x, y) => {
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

// coords is a list of coords following the form [..., y, x] so basically the reverse of regular coords.
const findAdjacent = (squares, coords) => {
  let adjacentBombsCount = 0;
  let adjacencyMatrix = [];
  if (coords[0]) {
    if (coords.length !== 2) {
      for (let i = coords[0] - 1; i < coords[0] + 2; i++) {
        if (squares[i]) {
          const adj = findAdjacent(squares[i], coords.slice(1));
          adjacencyMatrix = [...adjacencyMatrix, ...adj.adjacencyMatrix];
          adjacentBombsCount += adj.adjacentBombs;
        }
      }
    } else {
      return findAdjacentInPlane(squares, coords[1], coords[0]);
    }
  }

  return {adjacentBombs: adjacentBombsCount, adjacencyMatrix};
};

const getPlane = () => {
  const getSquareRow = () => Array.from({ length: BOARD_SIDE }, () => 
  { return {hasBomb: Math.random() <= 0.10, isHidden: true, adjacentCount: 0}; });
  const initSquares = Array.from({length: BOARD_SIDE}, () => getSquareRow());
  // initSquares.forEach((row, y) => 
  //   row.forEach((sq, x) => { sq.adjacentCount = findAdjacent(initSquares, x, y).adjacentBombs}));

  return initSquares;
};

const getInitialSquares = dimensions => {
  // const numPlanes = BOARD_SIDE ** (dimensions - 2);

  return dimensions !== 2 
    ? Array.from({length: BOARD_SIDE}, () => getInitialSquares(dimensions - 1))
    : getPlane();
};

const Board = () => {
  const [squares, setSquares] = useState(getInitialSquares(DIMENSIONS));
  const [highlighted, setHighlighted] = useState([]);

  const handleSetHighlighted = coords => setHighlighted(findAdjacent(squares, coords).adjacencyMatrix);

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