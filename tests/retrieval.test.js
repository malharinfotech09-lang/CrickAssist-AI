import test from "node:test";
import assert from "node:assert/strict";
import {retrieve} from "../src/retrieval.js";
const examples=[
["Does the over finish after a wide and five legitimate deliveries?","OV-17","All"],
["The striker's pad is struck after the ball takes an inside edge. Is it LBW?","LB-36","All"],
["On a delivery after a no-ball, the striker's hit is caught. Free hit rule?","FH-21","T20"],
["A wicketkeeper breaks the wicket when the striker has stepped forward on a wide. Stumping?","ST-39","All"],
["The ball lands on the grass and rolls across the boundary rope. Four or six?","BD-19","All"],
["Can wickets be taken after the umpire calls dead ball?","DB-20","All"],
["A no-ball hits the stumps and breaks the wicket. Is bowled allowed?","NB-21","All"],
["Can a catch be completed after the ball bounces on the ground?","CA-33","All"],
["A delivery is called wide. How many penalty runs?","WD-22","All"],
["A fielder breaks the wicket while the runner is outside their ground. Run out?","RO-38","All"]
];
for(const [question,expected,format] of examples)test("retrieval of unseen wording: "+expected,()=>assert.ok(retrieve(question,format).some(r=>r.id===expected)));
test("free-hit question outside indexed T20 conditions has no supporting rule",()=>assert.equal(retrieve("Would a catch on a free hit dismiss the striker?","Test").length,0));
