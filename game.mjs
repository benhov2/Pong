// HTML interaksjon -----------------------------------------------------------
const canvas = document.getElementById("canvas"); // GI meg et ark
const brush = canvas.getContext("2d"); // Gi meg en malekost.

// GAME VARIABLES -------------------------------------------------------------
let gameOver = false;
let playerScore = 0;
let NPCScore = 0;
let timer = 91;
const MIN_SPEED = 1;
const MAX_SPEED = 3;

const PADDLE_PADDING = 10;
const PADDLE_WIDTH = 20;
const PADDLE_HEIGHT = 75;

let NPC_SPEED = 2;
let npcFrozen = false;

const CENTER = canvas.width / 2;
const RIGHT_BORDER = canvas.width;
const LEFT_BORDER = 0;

const ball = {
  x: 310,
  y: 230,
  radius: 10,
  color: "#FFFFFF",
  speedX: 0,
  speedY: 0,
};

const paddle = {
  x: PADDLE_PADDING,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#daff33",
};

const npcPaddle = {
  x: canvas.width - PADDLE_PADDING - PADDLE_WIDTH,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#ff33e4ff",
};

const pitch = {
  x: 0,
  y: 0,
  width: canvas.width,
  height: canvas.height,
  color: "#000",
};

// GAME ENGINE ----------------------------------------------------------------
function update() {
  if (gameOver) return
  moveBall(ball);
  movePaddle(npcPaddle);
  keepBallOnPitch(ball);
  dealWithColision(paddle, ball);
  dealWithColision(npcPaddle, ball);
  draw();
  requestAnimationFrame(update);
}

function draw() {
  clearCanvas();
  drawPitch(pitch);
  drawBall(ball);
  drawPaddle(paddle);
  drawPaddle(npcPaddle);
  drawScore();
  drawTimer();
}

function init() {
  centerVericalyItemIn(paddle, canvas);
  centerVericalyItemIn(npcPaddle, canvas);
  giveBallRandomSpeed(ball);
  countdown();
  update();
  
}

init();

// GAME FUNCTIONS -------------------------------------------------------------

function movePaddle(paddle) {
  //paddle.y = ball.y - paddle.height * 0.5;

  let delta = ball.y - (paddle.y + paddle.height * 0.5);
  if (delta < 0) {
    paddle.y -= NPC_SPEED;
  } else {
    paddle.y += NPC_SPEED;
  }
}
  

function keepBallOnPitch(ball) {
  const leftBorder = ball.radius;
  const rightBorder = canvas.width - ball.radius;
  const topBorder = 0 + ball.radius;
  const bottomBorder = canvas.height - ball.radius;

  if (ball.x < leftBorder || ball.x > rightBorder) {
    // MÅL!!!!!!
    if (ball.x < leftBorder){
      NPCScore++
      console.log("npcscore ",NPCScore)
      putBallInCenterOfPitch(ball)
    } 
    if (ball.x > rightBorder){
      playerScore++
      console.log("playerscore ",playerScore)
      putBallInCenterOfPitch(ball)
    } 
    giveBallRandomSpeed(ball);

  }

  if (ball.y <= topBorder || ball.y >= bottomBorder) {
    ball.speedY = ball.speedY * -1;
  }
}

function putBallInCenterOfPitch(ball) {
  ball.x = (canvas.width - ball.radius * 2) * 0.5;
  ball.y = (canvas.height - ball.radius * 2) / 2;
}

function giveBallRandomSpeed(ball) {
  ball.speedX = randomNumberBetween(MAX_SPEED, MIN_SPEED);
  ball.speedY = randomNumberBetween(MAX_SPEED, MIN_SPEED);

  if (Math.random() > 0.5) {
    ball.speedX = ball.speedX * -1;
  }
  if (Math.random() > 0.5) {
    ball.speedY = ball.speedY * -1;
  }
}

function dealWithColision(paddle, ball) {
  const paddleTop = paddle.y;
  const paddleBottom = paddle.y + paddle.height;
  let paddleBorder = paddle.x + paddle.width + ball.radius;
  let isRightSide = false;
  let isLeftSide = false;

  if (ball.x > CENTER && paddle.x > CENTER) {
    isRightSide = true;
    paddleBorder = paddle.x - ball.radius;
  } else if (ball.x < CENTER && paddle.x < CENTER) {
    isLeftSide = true;
  }

  let changeVector = false;
  if (inBounds(ball.y, paddleTop, paddleBottom)) {
    changeVector =
      (isRightSide && ball.x >= paddleBorder) ||
      (isLeftSide && ball.x <= paddleBorder);
  }

  if (changeVector) {
    
    ball.speedX = ball.speedX * -1.5;
    ball.speedY = ball.speedY * -1.5;
    if (ball.speedX > MAX_SPEED){
    ball.speedX = MAX_SPEED;
    }
    if (ball.speedY > MAX_SPEED){
    ball.speedY = MAX_SPEED;
    }
    if (ball.speedX < -MAX_SPEED){
    ball.speedX = -MAX_SPEED;
    }
    if (ball.speedY < -MAX_SPEED){
    ball.speedY = -MAX_SPEED;
    }

    console.log(ball.speedX);
  }
}

function moveBall(ball) {
  ball.x = ball.x + ball.speedX;
  ball.y = ball.y + ball.speedY;
}

function drawBall(ball) {
  brush.beginPath();
  brush.fillStyle = ball.color;
  brush.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
  brush.fill();
}

function drawScore () {
  brush.beginPath();
  brush.fillStyle = "green";
  brush.fillText(playerScore, 30, 60);
  brush.fillText(NPCScore, canvas.width - 50, 60);
  brush.font = "48px serif";
  brush.fill();
}

function drawPaddle(paddle) {
  brush.fillStyle = paddle.color;
  brush.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawPitch(pitch) {
  brush.fillStyle = pitch.color;
  brush.fillRect(pitch.x, pitch.y, pitch.width, pitch.height);

  brush.fillStyle = "white";
  brush.fillRect(pitch.width * 0.5, 0, 4, pitch.height);
}

function drawTimer(){
  brush.beginPath();
  brush.fillStyle = "blue";
  brush.fillText(`Timer: ${timer}`, 200, 50);
  brush.font = "48px serif";
  brush.fill();
}

function drawGameOver(){
  brush.clearRect(0, 0, canvas.width, canvas.height);
  brush.beginPath();
  brush.fillStyle = "black";
  brush.fillRect(0, 0, canvas.width, canvas.height);
  brush.fillStyle = "red";
  brush.font = "72px serif";
  brush.fillText ("GAME OVER", 100, canvas.height/2);
}

// UTILITY FUNCTIONS ----------------------------------------------------------

canvas.addEventListener("mousemove", onMouseMove);

function onMouseMove(event) {
  paddle.y = event.offsetY;
}

function randomNumberBetween(max, min) {
  return Math.round(Math.random() * (max - min)) + min;
}

function centerVericalyItemIn(item, target) {
  item.y = target.height * 0.5 - item.height * 0.5;
}

function clearCanvas() {
  brush.clearRect(0, 0, canvas.width, canvas.height);
}

function inBounds(value, min, max) {
  return value >= min && value <= max;
}

function countdown() {
  if (timer >= 0) { 
   timer--; 
    setTimeout(countdown, 1000); 
  } else { 
  gameOver = true;
  drawGameOver()
  }
}

document.addEventListener("keydown", (event) => { 
console.log("keyPressed: ", event.key)

if (event.key == "l"){
  let tempSpeed = NPC_SPEED;
  NPC_SPEED = 0;
  setTimeout(() => {
      NPC_SPEED = tempSpeed; 
      console.log("NPC unfrozen!");
    }, 2000);
} 
if (event.key == "c"){
  paddle.y = ball.y
} 
if (event.key == "+"){
  ball.radius += 5
 
} 
if (event.key == "-"){
  ball.radius -= 5

} 
})

onkeydown = (event) => {

 }

  
