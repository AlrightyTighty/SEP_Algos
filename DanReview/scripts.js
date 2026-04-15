// ===== SLIDE NAVIGATION =====
let currentSlide = 0;
const totalSlides = 9;

function goToSlide(n) {
  document
    .querySelectorAll(".slide")
    .forEach((s) => s.classList.remove("active"));
  currentSlide = n;
  document.getElementById("slide-" + n).classList.add("active");
  updateNav();
}
function changeSlide(d) {
  let next = currentSlide + d;
  if (next < 0 || next >= totalSlides) return;
  goToSlide(next);
}
function updateNav() {
  document.getElementById("slideCounter").textContent =
    currentSlide + 1 + " / " + totalSlides;
  document.getElementById("prevBtn").disabled = currentSlide === 0;
  document.getElementById("nextBtn").disabled =
    currentSlide === totalSlides - 1;
}
updateNav();

// Keyboard nav
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
  if (e.key === "ArrowRight" || e.key === " ") changeSlide(1);
  if (e.key === "ArrowLeft") changeSlide(-1);
});

// ===== HELPER =====
function norm(s) {
  return s.trim().toUpperCase().replace(/\s+/g, "");
}
function normList(s) {
  return s
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/,+/g, ",")
    .replace(/^,|,$/g, "");
}
function markInput(el, correct) {
  el.classList.remove("correct", "incorrect");
  el.classList.add(correct ? "correct" : "incorrect");
}
function showScore(id, got, total) {
  const el = document.getElementById(id);
  const pct = Math.round((got / total) * 100);
  const color =
    pct === 100
      ? "var(--correct)"
      : pct >= 50
        ? "var(--yellow)"
        : "var(--incorrect)";
  el.innerHTML = `<span style="color:${color}">${got}/${total} correct (${pct}%)</span>`;
}

// ===== SLIDE 2: DFS/BFS/Best-First =====
/*
  Graph (undirected):
  A: B, D
  B: A, C, D
  C: B, E
  D: A, B, E, F
  E: C, D, F
  F: D, E, G
  G: F

  DFS from A (stack, alphabetical tie-break — push neighbors in reverse alpha so alpha pops first):
    Start: push A
    Pop A → visit A. Neighbors (alpha): B, D → push D, B
    Pop B → visit B. Neighbors (alpha): A(visited), C, D → push D, C
    Pop C → visit C. Neighbors: B(visited), E → push E
    Pop E → visit E. Neighbors: C(visited), D, F → push F, D
    Pop F → visit F. Neighbors: D, E(visited), G → push G, D
    Pop G → visit G.
    Pop D (already visited? No, not yet!) → visit D.
    Actually let me redo carefully.

    Stack approach with alphabetical ordering:
    Visit A, push neighbors reverse-alpha: D, B
    Stack: [D, B]
    Pop B, visit B, unvisited neighbors alpha: C, D → push D, C
    Stack: [D, D, C]
    Pop C, visit C, unvisited neighbors: E → push E
    Stack: [D, D, E]
    Pop E, visit E, unvisited neighbors: D, F → push F, D
    Stack: [D, D, D, F]
    Pop F, visit F, unvisited neighbors: D, G → push G, D
    Stack: [D, D, D, D, G]
    Pop G, visit G. No unvisited neighbors.
    Stack: [D, D, D, D]
    Pop D, visit D. No unvisited neighbors (A visited, B visited, E visited, F visited).
    Order: A, B, C, E, F, G, D

  BFS from A (queue, alphabetical tie-break):
    Enqueue A
    Dequeue A → visit A. Neighbors alpha: B, D → enqueue B, D
    Queue: [B, D]
    Dequeue B → visit B. Unvisited neighbors alpha: C → enqueue C (D already in queue/visited? D not visited yet but we should mark when enqueuing)
    Actually in standard BFS, we mark visited when we enqueue:
    Enqueue A, mark A
    Dequeue A. Neighbors alpha: B, D. Enqueue B, D. Mark B, D.
    Dequeue B. Neighbors alpha: A(marked), C, D(marked). Enqueue C. Mark C.
    Dequeue D. Neighbors alpha: A(marked), B(marked), E, F. Enqueue E, F. Mark E, F.
    Dequeue C. Neighbors: B(marked), E(marked). Nothing new.
    Dequeue E. Neighbors: C(marked), D(marked), F(marked). Nothing.
    Dequeue F. Neighbors: D(marked), E(marked), G. Enqueue G. Mark G.
    Dequeue G. Done.
    Order: A, B, D, C, E, F, G

  Best-First from A (min h(n), goal=G):
    h: A=6, B=4, C=5, D=3, E=4, F=1, G=0
    PQ: add A(h=6)
    Pop A(6). Neighbors: B(4), D(3). Add B, D.
    PQ: D(3), B(4)
    Pop D(3). Neighbors: A(visited), B(4), E(4), F(1). Add E, F. B already in PQ.
    PQ: F(1), B(4), E(4)
    Pop F(1). Neighbors: D(visited), E(4), G(0). Add G.
    PQ: G(0), B(4), E(4)
    Pop G(0). Goal reached!
    Order: A, D, F, G
*/
function checkSlide2() {
  let score = 0,
    total = 6;

  const dfs = document.getElementById("dfs-order");
  const bfs = document.getElementById("bfs-order");
  const bestfs = document.getElementById("bestfs-order");

  const dfsCorrect = normList(dfs.value) === "A,B,C,E,D,F,G";
  const bfsCorrect = normList(bfs.value) === "A,B,D,C,E,F,G";
  const bestCorrect = normList(bestfs.value) === "A,D,F,G,B,E,C";

  markInput(dfs, dfsCorrect);
  if (dfsCorrect) score++;
  markInput(bfs, bfsCorrect);
  if (bfsCorrect) score++;
  markInput(bestfs, bestCorrect);
  if (bestCorrect) score++;

  const dsAnswers = {
    "dfs-ds": "stack",
    "bfs-ds": "queue",
    "bestfs-ds": "priority queue",
  };
  for (const [id, ans] of Object.entries(dsAnswers)) {
    const el = document.getElementById(id);
    const ok = el.value === ans;
    markInput(el, ok);
    if (ok) score++;
  }

  showScore("score-slide2", score, total);
}

// ===== SLIDE 4: Dijkstra =====
/*
  Graph: S→A:2, S→B:6, A→C:3, A→B:7, B→D:1, C→D:2, D→T:4, B→T:10

  Dijkstra from S:
  dist: S=0, rest=∞
  PQ: S(0)

  Pop S(0): relax S→A: d[A]=2, S→B: d[B]=6
  PQ: A(2), B(6)

  Pop A(2): relax A→C: d[C]=2+3=5, A→B: 2+7=9 > 6 no change
  PQ: C(5), B(6)

  Pop C(5): relax C→D: d[D]=5+2=7
  PQ: B(6), D(7)

  Pop B(6): relax B→D: 6+1=7 = 7 no change, B→T: 6+10=16
  PQ: D(7), T(16)

  Pop D(7): relax D→T: 7+4=11 < 16, d[T]=11
  PQ: T(11)

  Pop T(11): done.

  Results: S=0, A=2(S), B=6(S), C=5(A), D=7(C), T=11(D)
*/
function checkSlide4() {
  let score = 0,
    total = 10;
  const answers = {
    "dijk-a": "2",
    "dijk-a-p": "S",
    "dijk-b": "6",
    "dijk-b-p": "S",
    "dijk-c": "5",
    "dijk-c-p": "A",
    "dijk-d": "7",
    "dijk-d-p": "C",
    "dijk-t": "11",
    "dijk-t-p": "D",
  };
  for (const [id, ans] of Object.entries(answers)) {
    const el = document.getElementById(id);
    const ok = norm(el.value) === norm(ans);
    markInput(el, ok);
    if (ok) score++;
  }
  showScore("score-slide4", score, total);
}

// ===== SLIDE 5: Bellman-Ford =====
/*
  Edges in relaxation order: S→A(4), S→B(3), A→B(-2), A→C(1), B→D(5), C→D(-1), D→T(2)

  Init: S=0, A=∞, B=∞, C=∞, D=∞, T=∞

  Iteration 1:
    S→A: d[A] = min(∞, 0+4) = 4
    S→B: d[B] = min(∞, 0+3) = 3
    A→B: d[B] = min(3, 4+(-2)) = min(3, 2) = 2
    A→C: d[C] = min(∞, 4+1) = 5
    B→D: d[D] = min(∞, 2+5) = 7
    C→D: d[D] = min(7, 5+(-1)) = min(7, 4) = 4
    D→T: d[T] = min(∞, 4+2) = 6
  After iter 1: S=0, A=4, B=2, C=5, D=4, T=6

  Iteration 2:
    S→A: 0+4=4, d[A]=4 no change
    S→B: 0+3=3 > 2 no change
    A→B: 4-2=2, d[B]=2 no change
    A→C: 4+1=5, d[C]=5 no change
    B→D: 2+5=7 > 4 no change
    C→D: 5-1=4, d[D]=4 no change
    D→T: 4+2=6, d[T]=6 no change
  After iter 2: S=0, A=4, B=2, C=5, D=4, T=6

  Converged. Iteration 3 same.
  No negative cycle.
  Shortest S→T = 6.
*/
function checkSlide5() {
  let score = 0,
    total = 20;
  const iter1 = {
    "bf-1a": "4",
    "bf-1b": "2",
    "bf-1c": "5",
    "bf-1d": "4",
    "bf-1t": "6",
  };
  const iter2 = {
    "bf-2a": "4",
    "bf-2b": "2",
    "bf-2c": "5",
    "bf-2d": "4",
    "bf-2t": "6",
  };
  const iter3 = {
    "bf-3a": "4",
    "bf-3b": "2",
    "bf-3c": "5",
    "bf-3d": "4",
    "bf-3t": "6",
  };

  for (const obj of [iter1, iter2, iter3]) {
    for (const [id, ans] of Object.entries(obj)) {
      const el = document.getElementById(id);
      const ok = norm(el.value) === norm(ans);
      markInput(el, ok);
      if (ok) score++;
    }
  }

  const ncEl = document.getElementById("bf-negcycle");
  const ncOk = ncEl.value === "no";
  markInput(ncEl, ncOk);
  if (ncOk) score++;

  const ftEl = document.getElementById("bf-final-t");
  const ftOk = norm(ftEl.value) === "6";
  markInput(ftEl, ftOk);
  if (ftOk) score++;

  // Total: 15 + 2 + 3 skip... let me recount: iter1 has 5 fields, iter2 5, iter3 5 = 15, plus negcycle 1, final-t 1 = 17
  showScore("score-slide5", score, 17);
}

// ===== SLIDE 6: Floyd-Warshall =====
/*
  Edges: 1→2:3, 1→3:6, 2→3:2, 2→4:7, 3→4:1, 4→1:4

  Initial D matrix:
       1    2    3    4
  1 [  0,   3,   6,   ∞ ]
  2 [  ∞,   0,   2,   7 ]
  3 [  ∞,   ∞,   0,   1 ]
  4 [  4,   ∞,   ∞,   0 ]

  k=1 (through vertex 1):
  d[2][3] = min(2, d[2][1]+d[1][3]) = min(2, ∞) = 2
  d[2][4] = min(7, ∞) = 7
  d[3][2] = min(∞, ∞) = ∞
  d[4][2] = min(∞, 4+3) = 7
  d[4][3] = min(∞, 4+6) = 10

  After k=1:
       1    2    3    4
  1 [  0,   3,   6,   ∞ ]
  2 [  ∞,   0,   2,   7 ]
  3 [  ∞,   ∞,   0,   1 ]
  4 [  4,   7,  10,   0 ]

  k=2 (through vertex 2):
  d[1][3] = min(6, 3+2) = 5
  d[1][4] = min(∞, 3+7) = 10
  d[3][1] = min(∞, ∞) = ∞
  d[4][1] = min(4, 7+∞) = 4
  d[4][3] = min(10, 7+2) = 9

  After k=2:
       1    2    3    4
  1 [  0,   3,   5,  10 ]
  2 [  ∞,   0,   2,   7 ]
  3 [  ∞,   ∞,   0,   1 ]
  4 [  4,   7,   9,   0 ]

  k=3 (through vertex 3):
  d[1][4] = min(10, 5+1) = 6
  d[2][4] = min(7, 2+1) = 3
  d[4][1] = min(4, 9+∞) = 4
  d[4][2] = min(7, 9+∞) = 7
  d[1][2] = min(3, 5+∞) = 3
  d[2][1] = min(∞, 2+∞) = ∞

  After k=3:
       1    2    3    4
  1 [  0,   3,   5,   6 ]
  2 [  ∞,   0,   2,   3 ]
  3 [  ∞,   ∞,   0,   1 ]
  4 [  4,   7,   9,   0 ]

  k=4 (through vertex 4):
  d[1][1] = 0 (no change)
  d[1][2] = min(3, 6+7) = 3
  d[1][3] = min(5, 6+9) = 5
  d[2][1] = min(∞, 3+4) = 7
  d[2][3] = min(2, 3+9) = 2
  d[3][1] = min(∞, 1+4) = 5
  d[3][2] = min(∞, 1+7) = 8

  Final:
       1    2    3    4
  1 [  0,   3,   5,   6 ]
  2 [  7,   0,   2,   3 ]
  3 [  5,   8,   0,   1 ]
  4 [  4,   7,   9,   0 ]
*/
function checkSlide6() {
  let score = 0,
    total = 12;
  const answers = {
    "fw-12": "3",
    "fw-13": "5",
    "fw-14": "6",
    "fw-21": "7",
    "fw-23": "2",
    "fw-24": "3",
    "fw-31": "5",
    "fw-32": "8",
    "fw-34": "1",
    "fw-41": "4",
    "fw-42": "7",
    "fw-43": "9",
  };
  for (const [id, ans] of Object.entries(answers)) {
    const el = document.getElementById(id);
    const ok = norm(el.value) === norm(ans);
    markInput(el, ok);
    if (ok) score++;
  }
  showScore("score-slide6", score, total);
}

// ===== SLIDE 7: Max Flow =====
/*
  Network: S→A:10, S→B:8, A→B:5, A→C:7, B→D:9, C→D:3, C→T:6, D→T:11

  Find max flow using Ford-Fulkerson:

  Path 1: S→A→C→T, bottleneck = min(10,7,6) = 6. Flow = 6.
    Residual: S→A:4, A→C:1, C→T:0

  Path 2: S→A→C→D→T, bottleneck = min(4,1,3,11) = 1. Flow = 7.
    Residual: S→A:3, A→C:0, C→D:2, D→T:10

  Path 3: S→A→B→D→T, bottleneck = min(3,5,9,10) = 3. Flow = 10.
    Residual: S→A:0, A→B:2, B→D:6, D→T:7

  Path 4: S→B→D→T, bottleneck = min(8,6,7) = 6. Flow = 16.
    Residual: S→B:2, B→D:0, D→T:1

  Path 5: S→B→D→T, bottleneck = min(2,0,...) = 0. No more augmenting paths to T.

  Wait, let me recheck. Let me be more careful.

  Actually let me redo. After path 3, B→D remaining = 9 - 3 = 6. S→B remaining = 8.
  Path 4: S→B→D→T: bottleneck = min(8, 6, 7) = 6. Total = 16.
  Residual: S→B:2, B→D:0, D→T:1

  Path 5: S→B→... B→D is 0. Can we go S→B→? B only goes to D. Dead end.
  Can we use reverse edges? S→B(2)→A(reverse, cap 3)→... no that doesn't help for reaching T.

  Actually wait. Let me reconsider. With reverse edge A→B having been used 3 forward, we have reverse B→A with cap 3.
  S→B→(reverse)A? No, we need to reach T.

  Let me re-examine: after the 4 paths, total flow = 16.

  Check: flow out of S = flow into A (10) + flow into B (something).
  Path1: S→A 6→C→T
  Path2: S→A 1→C→D→T
  Path3: S→A 3→B→D→T
  So S→A total = 10 (saturated).
  Path4: S→B 6→D→T
  S→B total so far = 6. S→B capacity = 8. Still 2 left.

  But where can S→B→? B→D: used 3+6=9 (saturated). Only reverse edges from B.
  B has reverse edge to A (cap 3). So S→B→A(reverse)→... but A→C is saturated, A→B forward is 5-3=2.
  S(2)→B→A(reverse, 3 avail)→C? A→C is saturated (7 used). Dead end.

  So max flow = 16.

  Flows on edges:
  S→A: 10 (paths 1,2,3: 6+1+3)
  S→B: 6 (path 4)
  A→B: 3 (path 3)
  A→C: 7 (paths 1,2: 6+1)
  B→D: 9 (paths 3,4: 3+6)
  C→D: 1 (path 2)
  C→T: 6 (path 1)
  D→T: 10 (paths 2,3,4: 1+3+6)

  Verify conservation:
  Node A: in=10(S→A), out=3(A→B)+7(A→C)=10 ✓
  Node B: in=6(S→B)+3(A→B)=9, out=9(B→D) ✓
  Node C: in=7(A→C), out=1(C→D)+6(C→T)=7 ✓
  Node D: in=9(B→D)+1(C→D)=10, out=10(D→T) ✓
  Total: S out = 10+6=16, T in = 6+10=16 ✓

  Max flow = 16.

  Min cut: We need to find the cut. In the residual graph after max flow, find reachable nodes from S.
  Residual capacities:
  S→A: 0 (saturated) — reverse A→S: 10
  S→B: 2 remaining — reverse B→S: 6
  A→B: 2 remaining — reverse B→A: 3
  A→C: 0 (saturated) — reverse C→A: 7
  B→D: 0 (saturated) — reverse D→B: 9
  C→D: 2 remaining — reverse D→C: 1
  C→T: 0 (saturated) — reverse T→C: 6
  D→T: 1 remaining — reverse T→D: 10

  From S in residual: S can reach B (S→B has 2 remaining). From B: B→A (reverse, 3), B→D (0). So reach A. From A: A→B (2 remaining), A→C (0), A→S (reverse). Can't reach C from A.
  Reachable from S: {S, B, A}
  Not reachable: {C, D, T}

  Min cut = edges from {S,A,B} to {C,D,T}:
  A→C: capacity 7
  B→D: capacity 9
  Total: 7+9 = 16 ✓

  So min cut edges: A→C and B→D, or written as A-C, B-D.
*/
function checkSlide7() {
  let score = 0,
    total = 10;

  const flowAnswers = {
    "mf-sa": "10",
    "mf-sb": "6",
    "mf-ab": "3",
    "mf-ac": "7",
    "mf-bd": "9",
    "mf-cd": "1",
    "mf-ct": "6",
    "mf-dt": "10",
  };
  for (const [id, ans] of Object.entries(flowAnswers)) {
    const el = document.getElementById(id);
    const ok = norm(el.value) === norm(ans);
    markInput(el, ok);
    if (ok) score++;
  }

  const totalEl = document.getElementById("mf-total");
  const totalOk = norm(totalEl.value) === "16";
  markInput(totalEl, totalOk);
  if (totalOk) score++;

  // Min cut: accept various formats for A-C, B-D
  const mcEl = document.getElementById("mf-mincut");
  const mcVal = norm(mcEl.value)
    .replace(/-/g, "")
    .replace(/>/g, "")
    .replace(/,/g, " ")
    .replace(/AND/g, " ");
  // Check if it contains AC and BD (in either order)
  const hasAC = mcVal.includes("AC") || mcVal.includes("CA");
  const hasBD = mcVal.includes("BD") || mcVal.includes("DB");
  const mcOk = hasAC && hasBD;
  markInput(mcEl, mcOk);
  if (mcOk) score++;

  showScore("score-slide7", score, total);
}

// ===== SLIDE 8: Topological Sort =====
/*
  DAG: A→B, A→C, B→D, B→E, C→D, C→E, D→F, E→F

  In-degrees:
  A: 0 (no incoming)
  B: 1 (A)
  C: 1 (A)
  D: 2 (B, C)
  E: 2 (B, C)
  F: 2 (D, E)

  Kahn's (alphabetical tie-break):
  Queue: [A] (in-degree 0)
  Dequeue A. Decrement B(→0), C(→0). Enqueue B, C.
  Queue: [B, C]
  Dequeue B. Decrement D(→1), E(→1).
  Queue: [C]
  Dequeue C. Decrement D(→0), E(→0). Enqueue D, E.
  Queue: [D, E]
  Dequeue D. Decrement F(→1).
  Queue: [E]
  Dequeue E. Decrement F(→0). Enqueue F.
  Queue: [F]
  Dequeue F.

  Order: A, B, C, D, E, F
*/
function checkSlide8() {
  let score = 0,
    total = 12;

  const inDeg = {
    "ts-in-a": "0",
    "ts-in-b": "1",
    "ts-in-c": "1",
    "ts-in-d": "2",
    "ts-in-e": "2",
    "ts-in-f": "2",
  };
  for (const [id, ans] of Object.entries(inDeg)) {
    const el = document.getElementById(id);
    const ok = norm(el.value) === norm(ans);
    markInput(el, ok);
    if (ok) score++;
  }

  const order = {
    "ts-o1": "A",
    "ts-o2": "B",
    "ts-o3": "C",
    "ts-o4": "D",
    "ts-o5": "E",
    "ts-o6": "F",
  };
  for (const [id, ans] of Object.entries(order)) {
    const el = document.getElementById(id);
    const ok = norm(el.value) === norm(ans);
    markInput(el, ok);
    if (ok) score++;
  }

  showScore("score-slide8", score, total);
}
