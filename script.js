//intro canvas

/*const canvas = document.getElementById('board');
const context = board.getContext('2d');

console.log(context);
/*Canvas จะต้องใช้ค่า x (width) และค่า y (height) เพื่อกำหนดตำแหน่งใน canvas
.moveTo กำหนดจุดเริ่มต้นของเส้น
.lineTo กำหนดจเส้นที่จะวาดจากจุดเริ่มต้นไปยังจุดสิ้นสุด
.lineWidth กำหนดความหนาของเส้น
.strokeStyle กำหนดสีของเส้น
.stroke() function กำหนดให้ทุกอย่างเปลี่ยนสี .strokeStyle
.beginPath() คำสั่งที่ใช้ในการขึ้น path ใหม่
.consolePath() คำสั่งจบการทำงานของ path
.fillStyle กำหนดสีและแรงเงา
.fill() ระบายสี
.fillRect(x,y,width,height) function สร้างสามเหลี่ยม
.strokeRect(x,y,width,height) function สามเหลี่ยมเริ่มต้นไม่มีสี
.fillText(messeage,,x,y) function สร้างข้อความตามตำแหน่ง x , y
.strokeText(messeage,,x,y) function สร้างข้อความแบบไม่มีสี
.font = [normal][italic][normal/bold][ขนาด][ชื่อ font]
.drawImage(รูปภาพที่ต้องการ , x,y,width,height) function แสดงรูปภาพนั้นๆ ตามตำแหน่ง x , y

const myImage = new Image();
myImage.src = "main.png";
myImage.onload = function() {
    context.drawImage(myImage,10,10,100,130);
}
*/

//เริ่มสร้างเกม

//ตั้งค่าหน้าจอเกม
let board;
let boardWidth = 1500;
let boardHeight = 560;
let context;

let bgImgs = [];
let currentBgIndex = 0;
let bgImg;
let bgX1 = 0;
let bgX2 = boardWidth;   // เริ่มต่อท้ายภาพแรก
let bgSpeed = -2;


//ตั้งค่าตัวละครเกม
let playerWidth = 85;
let playerHeight = 240;
let playerX = 50;
let playerY =  320;
let playerImg;
let player = {
    x:playerX,
    y:playerY,
    width:playerWidth,
    height:playerHeight
}
let gameOver = false;
let score = 0;
let timer = 0;

//สร้างอุปสรรค
let boxImg;
let boxWidth = 120;
let boxHeight = 240;
let boxX = 1500;
let boxY = 420 ;

//setting อุปสรรค
let boxesArray = [];
let boxSpeed = -5  ;
//Gravity & velocity
let vellocityY = 0;
let gravity = 0.20 ;
 
console.log(player);

//การกำหนดเหตุการณ์เริ่มต้นเกม

window.onload = function() {
    board = document.getElementById('board');
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext('2d');
    
  bgImgs[0] = new Image();
bgImgs[0].src = "bgo1.png"; // ฉากเริ่มต้น

bgImgs[1] = new Image();
bgImgs[1].src = "bgo3.png"; // ฉากกลางเกม

bgImgs[2] = new Image();
bgImgs[2].src = "bgo4.png"; // ฉากยาก


    playerImg = new Image();
    playerImg.src = "youngj.png";
    playerImg.onload = function() {
        context.drawImage(playerImg , player.x , player.y , player.width , player.height);
    }

    requestAnimationFrame(update);
    document.addEventListener("keydown", movePlayer);

    boxImg = new Image();
    boxImg.src = "pee.png";

    // เริ่มสุ่มเวลาอุปสรรค
    randomBoxTime();
}

function randomBoxTime() {
    let randomTime = Math.random() * 1000 + 3000;

    setTimeout(() => {
        createBox();
        randomBoxTime(); // เรียกซ้ำ เพื่อสุ่มใหม่ทุกครั้ง
    }, randomTime);
}


//function update

function updateBackgroundByScore() {
    if (score < 1500) {
        currentBgIndex = 0;
    } else if (score < 3500) {
        currentBgIndex = 1;
    } else {
        currentBgIndex = 2;
    }
}

function update() {
    requestAnimationFrame(update); //Update Animaion ตลอดเวลา

    if(gameOver) { //ตรวจสอบว่าเกม Over รึเปล่า
        return;
    }

    context.clearRect(0,0,board.width,board.height); //เคลียร์ภาพซ้อน

    updateBackgroundByScore();

// background scrolling
bgX1 += bgSpeed;
bgX2 += bgSpeed;

if (bgX1 <= -boardWidth) {
    bgX1 = bgX2 + boardWidth;
}
if (bgX2 <= -boardWidth) {
    bgX2 = bgX1 + boardWidth;
}

let bgImg = bgImgs[currentBgIndex];
context.drawImage(bgImg, bgX1, 0, boardWidth, boardHeight);
context.drawImage(bgImg, bgX2, 0, boardWidth, boardHeight);

    vellocityY += gravity;

    //create player object
    player.y = Math.min(player.y + vellocityY, playerY);
    context.drawImage(playerImg , player.x , player.y , player.width ,player.height);

    // เพิ่มความเร็วตามคะแนน
    // ยิ่งคะแนนสูงยิ่งเร็ว (เชิงเส้น)
let maxSpeed = -20; // ความเร็วสูงสุด
let speedIncrease = Math.floor(score / 100) * -0.5; // ทุก 100 คะแนน เพิ่มความเร็ว -0.5
boxSpeed = Math.max(speedIncrease - 5, maxSpeed); // -5 คือความเร็วเริ่มต้น


    //create Array Box
    for(let i = 0 ; i < boxesArray.length ; i++) {
        let box = boxesArray[i];
        box.x += boxSpeed;
        context.drawImage(boxImg,box.x,box.y,box.width,box.height);

        //ตรวจสอบเงืื่อนไขการชนของอุปสรรค
        if(onCollision(player,box)) {
            gameOver = true;

            //แจ้งเตือนผู้เล่น
            context.font = "normal bold 40px Arial";
            context.textAlign = "center";
            context.fillText("Game Over",boardWidth/2 , boardHeight/2);
            context.font = "bold 30px Arial";
            context.fillText("Score : " + (score+1),boardWidth/2 , boardHeight/2 + 40);
            context.font = "bold 20px Arial";
            context.fillText("Time : " + timer.toFixed(2) + " seconds",boardWidth/2 , boardHeight/2 + 70);
        }
    }
    //นับคะแนน
    score++;
    context.font = "normal bold 20px Arial";
    context.fillStyle = "white";
    context.textAlign = "left";
    context.fillText("Score : " + score , 40 , 30);

    //นับเวลา
    timer += 0.01;
    context.font = "normal bold 20px Arial";
    context.textAlign = "right";
    context.fillText("Time : " + timer.toFixed(2), 1450, 30);
}


//function เคลื่อนตัวละคร
function movePlayer(e) {
    if(gameOver) {
        return;
    }

    if(e.code == "Space" && player.y == playerY) {
        vellocityY = -10;
    }
}

function createBox() {
    if(gameOver) {
        return;
    }

    let box = {
        img:boxImg,
        x:boxX,
        y:boxY,
        width:boxWidth,
        height:boxHeight
    }

    boxesArray.push(box);

    if(boxesArray.length > 5) {
        boxesArray.shift;
    }
}

function onCollision(obj1 , obj2) {
    return obj1.x < (obj2.x + obj2.width) &&
              (obj1.x + obj1.width) > obj2.x //ตรวจสอบการชนกันในแนวนอน
              && 
              obj1.y < (obj2.y + obj2.height) &&
              (obj1.y + obj1.height) > obj2.y //ตรวจสอบการชนกันในแนวตั้ง

}

//restart game
function restartGame() {
    location.reload();
}
