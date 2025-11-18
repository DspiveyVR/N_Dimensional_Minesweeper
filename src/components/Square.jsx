import { Grid, Typography } from "@mui/material";

const Square = props => {
  const {
    hasBomb,
    isHidden,
    adjacentCount,
    highlighted,
    onMouseEnter,
    onMouseLeave
  } = props;

  return (
    <Grid container onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} minHeight='30px' minWidth='30px' sx={{
      border: highlighted ? '2px solid blue' : '2px solid lightgrey', 
      backgroundColor: isHidden ? "white" : hasBomb ? "red" : "darkgrey",
    }} >
      {
        (!hasBomb && !isHidden && adjacentCount > 0) &&
          <Typography color="blue">
            {adjacentCount}
          </Typography>
      }
    </Grid >
  );
};

export default Square;