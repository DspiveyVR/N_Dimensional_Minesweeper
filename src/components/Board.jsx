import { Grid } from "@mui/material";
import Square from "./Square";
import { useMemo, useState } from "react";
import { deepCopy } from './utils';

const BOARD_SIDE = 8;
const DIMENSIONS = 4;

const findAdjacent = (squares, coords) => {
  let adjacentBombs = 0;
  let adjacencyMatrix = [];
  for (let w = coords[3] - 1; w < coords[3] + 2; w++) {
    for (let z = coords[2] - 1; z < coords[2] + 2; z++) {
      for (let y = coords[1] - 1; y < coords[1] + 2; y++) {
        for (let x = coords[0] - 1; x < coords[0] + 2; x++) {
          adjacencyMatrix.push([x, y, z, w]);
          try {
            adjacentBombs = squares[w][z][y][x].hasBomb ? adjacentBombs + 1 : adjacentBombs;
          } catch (error) { error;}
        }
      }
    }
  }
  return {adjacentBombs, adjacencyMatrix};
};

const getPlane = () => {
  const getSquareRow = () => Array.from({ length: BOARD_SIDE }, () => 
  { return {hasBomb: Math.random() <= 0.02, isHidden: true, adjacentCount: 0}; });
  const initSquares = Array.from({length: BOARD_SIDE}, () => getSquareRow());

  return initSquares;
};

const constructSquareArray = dimensions => {
  // const numPlanes = BOARD_SIDE ** (dimensions - 2);
  return dimensions !== 2 
    ? Array.from({length: DIMENSIONS}, () => constructSquareArray(dimensions - 1))
    : getPlane();

};

const getInitialSquares = dimensions => { 
  const squares = constructSquareArray(dimensions);

  squares.forEach((planeRow, i) => 
    planeRow.forEach((plane, j) => 
      plane.forEach((row, k) =>
        row.forEach((sq, l) => 
        { sq.adjacentCount = findAdjacent(squares, [l, k, j, i]).adjacentBombs}))));

  return squares;
}

const Board = () => {
  const [squares, setSquares] = useState(useMemo(() => getInitialSquares(DIMENSIONS), []));
  const [highlighted, setHighlighted] = useState([]); 
  /*
    state could just be the hovered square and then if highlighted could be determined based on the indices
    being in range of the indices of the hovered one.
  */

  const handleSetHighlighted = coords => setHighlighted(() => findAdjacent(squares, coords).adjacencyMatrix);

  const clearSquareWithAdjacent = (x, y, z, w, newSquares) => {
    newSquares[w][z][y][x].isHidden = false;

    if (newSquares[w][z][y][x].adjacentCount == 0) {

      for (let i = w - 1; i < w + 2; i++) {
        for (let j = z - 1; j < z + 2; j++) {
          for (let k = y - 1; k < y + 2; k++) {
            for (let l = x - 1; l < x + 2; l++) {
              if (newSquares[i] && newSquares[i][j] && newSquares[i][j][k] && newSquares[i][j][k][l] && !newSquares[i][j][k][l].visited) {
                newSquares[i][j][k][l].visited = true;
                if (newSquares[i][j][k][l].adjacentCount == 0) {
                  clearSquareWithAdjacent(l, k, j, i, newSquares);
                } else {
                  newSquares[i][j][k][l].isHidden = false;
                }
              }
            }
          }
        }
      }
    }
  };

  const handleSquareClick = (x, y, z, w) => {
    const newSquares = deepCopy(squares).map(planeRow => planeRow.map(plane => plane.map(row => row.map(sq => { return { ...sq, visited: false }}))));
    clearSquareWithAdjacent(x, y, z, w, newSquares);

    setSquares(newSquares);
  };

  return (
    <>
      {squares?.map((planeRow, w) => 
        <Grid container key={`${w}`} direction='row' padding='20px'>
          {planeRow?.map((plane, z) => (
            <Grid container key={`${w}, ${z}`} direction='column' padding='20px'>
              {plane?.map((row, y) => (
                <Grid key={`${w}, ${z}, ${y}`} item container direction='row'>
                  {row?.map((s, x) => {
                    return (
                      <Grid key={`${w}, ${z}, ${y}, ${x}`} onClick={() => handleSquareClick(x, y, z, w)}>
                        <Square 
                          hasBomb={s.hasBomb} 
                          isHidden={s.isHidden} 
                          adjacentCount={s.adjacentCount} 
                          onMouseEnter={() => handleSetHighlighted([x, y, z, w])}
                          onMouseLeave={() => setHighlighted([])}
                          highlighted={!!highlighted.find(h => h[0] === x && h[1] === y && h[2] === z && h[3] === w)}
                        />
                      </ Grid>
                    )})}
                </Grid >
              ))}
            </Grid >
          ))}
        </Grid >
      )}
    </>
  );
};

export default Board;