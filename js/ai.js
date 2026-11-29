import {
  legalMoves, applyMove, applyWall, wallPlacementError,
  blocksHorizontal, blocksVertical, GOAL_ROW, SIZE,
} from './board';

function edgeBlocked(state, r, c, r2, c2) {
  if (r2 === r) return blocksHorizontal(state, r, Math.min(c, c2));
  return blocksVertical(state, Math.min(r, r2), c);
}

export function distanceToGoal(state, player) {
  const goal = GOAL_ROW[player];
  const start = state.pawns[player];
  const seen = new Set([start.r + ',' + start.c]);
  const queue = [{ r: start.r, c: start.c, d: 0 }];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.r === goal) return cur.d;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let i = 0; i < 4; i += 1) {
      const nr = cur.r + dirs[i][0];
      const nc = cur.c + dirs[i][1];
      if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
      const k = nr + ',' + nc;
      if (seen.has(k)) continue;
      if (edgeBlocked(state, cur.r, cur.c, nr, nc)) continue;
      seen.add(k);
      queue.push({ r: nr, c: nc, d: cur.d + 1 });
    }
  }
  return 999;
}

function cloneState(state) {
  return {
    pawns: [{ r: state.pawns[0].r, c: state.pawns[0].c }, { r: state.pawns[1].r, c: state.pawns[1].c }],
    wallsLeft: [state.wallsLeft[0], state.wallsLeft[1]],
    hWalls: new Set(state.hWalls),
    vWalls: new Set(state.vWalls),
    turn: state.turn,
    winner: state.winner,
    moves: state.moves,
  };
}

function eachWall(state, fn) {
  for (let r = 0; r < SIZE - 1; r += 1) {
    for (let c = 0; c < SIZE - 1; c += 1) {
      if (!wallPlacementError(state, 'h', r, c)) fn('h', r, c);
      if (!wallPlacementError(state, 'v', r, c)) fn('v', r, c);
    }
  }
}

export function chooseAction(state, me) {
  const opp = 1 - me;
  const moves = legalMoves(state, me);

  for (let i = 0; i < moves.length; i += 1) {
    if (moves[i].r === GOAL_ROW[me]) {
      return { type: 'move', r: moves[i].r, c: moves[i].c };
    }
  }

  const oppD = distanceToGoal(state, opp);

  if (state.wallsLeft[me] > 0 && oppD === 1) {
    let block = null;
    let blockD = 1;
    eachWall(state, (o, r, c) => {
      const s2 = cloneState(state);
      s2.turn = me;
      applyWall(s2, me, o, r, c);
      const d = distanceToGoal(s2, opp);
      if (d > blockD) {
        blockD = d;
        block = { type: 'wall', o, r, c };
      }
    });
    if (block) return block;
  }

  const myD = distanceToGoal(state, me);
  let best = null;
  let bestScore = -Infinity;

  for (let i = 0; i < moves.length; i += 1) {
    const m = moves[i];
    const s2 = cloneState(state);
    s2.turn = me;
    applyMove(s2, me, m);
    const score = (oppD - distanceToGoal(s2, me)) * 2 + 0.3;
    if (score > bestScore) {
      bestScore = score;
      best = { type: 'move', r: m.r, c: m.c };
    }
  }

  if (state.wallsLeft[me] > 0 && oppD <= myD + 2) {
    eachWall(state, (o, r, c) => {
      const s2 = cloneState(state);
      s2.turn = me;
      applyWall(s2, me, o, r, c);
      const oppD2 = distanceToGoal(s2, opp);
      if (oppD2 <= oppD) return;
      const myD2 = distanceToGoal(s2, me);
      const score = (oppD2 - myD2) * 2 - 0.5;
      if (score > bestScore) {
        bestScore = score;
        best = { type: 'wall', o, r, c };
      }
    });
  }

  if (best) return best;
  return { type: 'move', r: moves[0].r, c: moves[0].c };
}
