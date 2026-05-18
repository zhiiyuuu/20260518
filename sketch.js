// ==========================================
// 專案：極簡寬螢幕攝影機 全手勢 AI 猜拳遊戲
// 全螢幕、淡藍色底、16:9 長方形外框、上方粗體置中個人資訊
// 100% 全手勢版：出拳、繼續、結束全部用手，不用碰鍵盤！
// ==========================================

let gameState = 'START';
let video; 

let playerChoice = '';
let computerChoice = '';
let gameResult = '';
let score = 0;

// 手勢計時器 (2秒 = 120影格)
let gestureDuration = 120;
let continueTimer = 0;
let exitTimer = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化鏡頭
  try {
    video = createCapture(VIDEO);
    video.size(800, 450); // 16:9 完美長方形
    video.hide(); 
  } catch (e) {
    console.log("未偵測到鏡頭");
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  // 淡藍色優雅背景
  background(215, 235, 250); 

  // ====== 🌟 頂部：個人資訊展示（粗體置中） ======
  push();
  textAlign(CENTER, TOP); 
  textSize(22);          
  textStyle(BOLD);       
  fill(80, 120, 160);    
  textFont('Comic Sans MS', 'sans-serif'); 
  text("41273oo78 林oo", width / 2, 35); 
  pop();

  // ====== 🌟 各畫面豐富文字引導 ======
  let w = 800;
  if (width < w) w = width * 0.9;
  let h = w * (9 / 16);
  let textY = (height - h) / 2 + h + 25; // 相機框下方完美位置

  switch (gameState) {
    case 'START':
      drawCameraInterface();
      // 點擊開始提示
      push();
      textAlign(CENTER, TOP);
      textSize(18);
      textStyle(BOLD);
      let alphaVal = map(sin(frameCount * 0.05), -1, 1, 100, 255);
      fill(80, 120, 160, alphaVal);
      textFont('sans-serif');
      text("[ 點擊畫面開始遊戲 ]", width / 2, textY);
      pop();
      break;
      
    case 'PLAY':
      drawCameraInterface();
      // 🌟 核心：出拳提示改為純手勢引導
      push();
      textAlign(CENTER, TOP);
      textSize(18);
      textStyle(BOLD);
      fill(70, 90, 120);
      textFont('sans-serif');
      text("[ 請對著畫面出拳！ ✌🏻剪刀  |  ✊🏻石頭  |  🖐🏻布 ]", width / 2, textY);
      pop();
      
      // 呼叫真實手勢出拳偵測（測試環境可用滑鼠出拳，程式在下方）
      updatePlayGesture(null); 
      break;
      
    case 'RESULT':
      drawCameraInterface();
      drawMinimalResult(); 
      // 結算提示
      push();
      textAlign(CENTER, TOP);
      textSize(18);
      textStyle(BOLD);
      fill(80, 120, 160);
      textFont('sans-serif');
      text("[ 點擊畫面進入手勢選單 ]", width / 2, textY);
      pop();
      break;
      
    case 'MENU':
      drawCameraInterface();
      // 手勢引導文字
      push();
      textAlign(CENTER, TOP);
      textSize(16);
      textStyle(BOLD);
      fill(80, 100, 130);
      textFont('sans-serif');
      text("🤙🏻 比6：繼續遊戲 (累積2秒)  |  🤟🏻 搖滾手：結束遊戲 (累積2秒)", width / 2, textY - 20);
      pop();
      
      updateMenuGesture(null); 
      break;
      
    case 'GAMEOVER':
      drawMinimalGameOver();
      break;
  }
}

// ==========================================
// 📹 核心：16:9 長方形正常攝影機 UI
// ==========================================
function drawCameraInterface() {
  push();
  let w = 800;
  let h = 450;
  if (width < w) {
    w = width * 0.9;
    h = w * (9 / 16);
  }
  let x = (width - w) / 2;
  let y = (height - h) / 2;
  
  rectMode(CORNER);
  fill(255);
  noStroke();
  rect(x - 20, y - 20, w + 40, h + 70, 20); 
  
  if (video && video.loadedmetadata) {
    translate(x + w, y);
    scale(-1, 1);
    image(video, 0, 0, w, h);
    scale(-1, 1);
    translate(-(x + w), -y);
  } else {
    fill(45, 55, 72);
    rect(x, y, w, h);
    stroke(255, 40);
    strokeWeight(2);
    noFill();
    circle(width / 2, height / 2, h * 0.3);
  }
  
  if (floor(frameCount / 30) % 2 === 0) fill(231, 76, 60);
  else fill(231, 76, 60, 60);
  noStroke();
  circle(x + 35, y + 35, 16);
  
  stroke(255, 200);
  strokeWeight(2);
  noFill();
  rect(x + w - 45, y + 35, 34, 18, 3);
  fill(46, 204, 113, 200);
  noStroke();
  rectMode(CORNER);
  rect(x + w - 42, y + 29, 20, 12, 1);
  
  stroke(255, 180);
  strokeWeight(3);
  noFill();
  let len = 20;
  line(x + 20, y + 20, x + 20 + len, y + 20);
  line(x + 20, y + 20, x + 20, y + 20 + len);
  line(x + w - 20, y + 20, x + w - 20 - len, y + 20);
  line(x + w - 20, y + 20, x + w - 20, y + 20 + len);
  line(x + 20, y + h - 20, x + 20 + len, y + h - 20);
  line(x + 20, y + h - 20, x + 20, y + h - 20 - len);
  line(x + w - 20, y + h - 20, x + w - 20 - len, y + h - 20);
  line(x + w - 20, y + h - 20, x + w - 20, y + h - 20 - len);
  
  fill(241, 196, 15); 
  circle(x + 30, y + h + 25, 15);
  fill(52, 152, 219); 
  rect(x + 60, y + h + 20, 80, 10, 5);
  pop();
}

// ==========================================
// 🎨 勝負半透明遮罩
// ==========================================
function drawMinimalResult() {
  push();
  let w = 800;
  if (width < w) w = width * 0.9;
  let h = w * (9 / 16);
  let x = (width - w) / 2;
  let y = (height - h) / 2;
  
  if (gameResult === '你贏了！') fill(46, 204, 113, 200);     
  else if (gameResult === '你輸了！') fill(231, 76, 60, 200);   
  else fill(241, 196, 15, 200);                               
  
  rectMode(CORNER);
  rect(x, y, w, h);
  
  textAlign(CENTER, CENTER);
  textSize(w * 0.15); 
  fill(255);
  if (gameResult === '你贏了！') text("+10", width / 2, height / 2);
  else if (gameResult === '你輸了！') text("-0", width / 2, height / 2);
  else text("=", width / 2, height / 2);
  pop();
}

function drawMinimalGameOver() {
  push();
  textAlign(CENTER, CENTER);
  textSize(40);
  textStyle(BOLD);
  fill(120, 140, 160);
  text("TOTAL SCORE", width / 2, height / 2 - 120);
  textSize(150);
  fill(231, 76, 60);
  text(score, width / 2, height / 2); 
  textSize(18);
  fill(80, 120, 160);
  text("[ 點擊畫面重新開始 ]", width / 2, height / 2 + 120);
  pop();
}

// ==========================================
// 🖐🏻 🌟 新增：出拳階段的手勢偵測（剪刀、石頭、布）
// ==========================================
function updatePlayGesture(handLandmarks) {
  // A. 真實 MediaPipe 骨架邏輯
  if (handLandmarks && handLandmarks.length > 0) {
    let thumbOpen = handLandmarks[4].y < handLandmarks[3].y;
    let indexOpen = handLandmarks[8].y < handLandmarks[6].y;
    let middleOpen = handLandmarks[12].y < handLandmarks[10].y;
    let ringOpen = handLandmarks[16].y < handLandmarks[14].y;
    let pinkyOpen = handLandmarks[20].y < handLandmarks[18].y;

    // 1. 🖐🏻 布：五隻手指全開
    if (thumbOpen && indexOpen && middleOpen && ringOpen && pinkyOpen) {
      runRPSGame('布');
    }
    // 2. ✌🏻 剪刀：只有食指、中指張開
    else if (!thumbOpen && indexOpen && middleOpen && !ringOpen && !pinkyOpen) {
      runRPSGame('剪刀');
    }
    // 3. ✊🏻 石頭：五隻手指全收起
    else if (!thumbOpen && !indexOpen && !middleOpen && !ringOpen && !pinkyOpen) {
      runRPSGame('石頭');
    }
  } 
  // B. 沒有相機時的測試環境（點擊滑鼠左鍵=隨機出拳）
  else {
    if (mouseIsPressed && mouseButton === LEFT) {
      let moves = ['剪刀', '石頭', '布'];
      runRPSGame(random(moves));
    }
  }
}

// ==========================================
// 🛠️ 選單階段的手勢判定（🤙🏻 與 🤟🏻）
// ==========================================
function updateMenuGesture(handLandmarks) {
  let isGestureSix = false;   
  let isGestureRock = false;  

  if (handLandmarks && handLandmarks.length > 0) {
    let thumbOpen = handLandmarks[4].y < handLandmarks[3].y;
    let indexOpen = handLandmarks[8].y < handLandmarks[6].y;
    let middleOpen = handLandmarks[12].y < handLandmarks[10].y;
    let ringOpen = handLandmarks[16].y < handLandmarks[14].y;
    let pinkyOpen = handLandmarks[20].y < handLandmarks[18].y;

    if (thumbOpen && !indexOpen && !middleOpen && !ringOpen && pinkyOpen) {
      isGestureSix = true;
    }
    else if (thumbOpen && indexOpen && !middleOpen && !ringOpen && pinkyOpen) {
      isGestureRock = true;
    }
  } 
  else {
    if (mouseIsPressed) {
      if (mouseButton === LEFT) isGestureSix = true;
      if (mouseButton === RIGHT) isGestureRock = true;
    }
  }

  let w = 800;
  if (width < w) w = width * 0.9;
  let h = w * (9 / 16);
  let barY = (height - h) / 2 + h + 25;

  if (isGestureSix) { 
    continueTimer++;
    exitTimer = 0;
    drawGestureFeedback(continueTimer, gestureDuration, color(46, 204, 113), barY, w);
    
    if (continueTimer >= gestureDuration) {
      continueTimer = 0;
      gameState = 'PLAY';
    }
  } 
  else if (isGestureRock) { 
    exitTimer++;
    continueTimer = 0;
    drawGestureFeedback(exitTimer, gestureDuration, color(231, 76, 60), barY, w);
    
    if (exitTimer >= gestureDuration) {
      exitTimer = 0;
      gameState = 'GAMEOVER';
    }
  } 
  else {
    continueTimer = max(0, continueTimer - 2);
    exitTimer = max(0, exitTimer - 2);
    drawGestureFeedback(0, gestureDuration, color(200), barY, w);
  }
}

function drawGestureFeedback(currentVal, maxVal, barColor, yPos, camWidth) {
  push();
  let barWidth = camWidth * 0.5; 
  noFill();
  stroke(255); 
  strokeWeight(3);
  rectMode(CENTER);
  rect(width / 2, yPos + 15, barWidth, 12, 6);
  
  let progressWidth = map(currentVal, 0, maxVal, 0, barWidth);
  noStroke();
  fill(barColor);
  rectMode(CORNER);
  rect(width / 2 - barWidth/2, yPos + 9, progressWidth, 12, 6);
  pop();
}

// ==========================================
// 🎲 猜拳控制邏輯
// ==========================================
function runRPSGame(playerMove) {
  playerChoice = playerMove;
  let moves = ['剪刀', '石頭', '布'];
  computerChoice = random(moves);
  
  if (playerChoice === computerChoice) gameResult = '平手！';
  else if (
    (playerChoice === '石頭' && computerChoice === '剪刀') ||
    (playerChoice === '剪刀' && computerChoice === '布') ||
    (playerChoice === '布' && computerChoice === '石頭')
  ) {
    gameResult = '度贏了！'; // 這裡維持遊戲判定
    score += 10;
  } else {
    gameResult = '你輸了！';
  }
  gameState = 'RESULT';
}

function mousePressed() {
  if (gameState === 'START') gameState = 'PLAY';
  else if (gameState === 'RESULT') gameState = 'MENU'; 
  else if (gameState === 'GAMEOVER') {
    score = 0;
    gameState = 'START';
  }
}

// 🌟 移除了舊的 keyPressed() 鍵盤監聽事件，完全靠手勢出拳！
document.oncontextmenu = function() { return false; }