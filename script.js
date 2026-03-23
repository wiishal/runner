const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const playerImg = new Image();
playerImg.src = "./assets/j.png";

const spriteWidth = 575;
const spriteHeight = 523;
const staggerFrames = 3;
let frame = 0;
let scrollOffset = 0;
let currentLevel = 1;

class Platform {
  constructor(x, y, width, height) {
    this.position = { x, y };
    this.width = width;
    this.height = height;
  }

  draw() {
    ctx.fillRect(this.position.x, this.position.y, this.width, this.height);
  }
}
const gameLevels = {
  1: {
    platforms: [
      new Platform(300, 750, 300, 20),
      new Platform(600, 500, 300, 20),
      new Platform(1200, 500, 300, 20),
      new Platform(1400, 700, 300, 20),
      new Platform(1600, 800, 300, 20),
      new Platform(1800, 500, 300, 20),
      new Platform(2000, 900, 300, 20),
    ],
  },
};
const currentLevelData = gameLevels[currentLevel];

class Player {
  constructor() {
    this.position = {
      x: 105,
      y: 700,
    };

    this.velocity = {
      x: 0,
      y: 0,
    };
    this.direction = "right";
    this.speed = 5;
    this.gravity = 0.5;
    this.jumpStrength = 15;
    this.onGround = false;
    this.frameX = 0;
    this.state = "idle";
    this.isjumping = false;
    this.animations = {
      idle: { row: 0, frame: 4 },
      jump: { row: 1, frame: 5 },
      run: { row: 3, frame: 8 },
      fall: { row: 2, frame: 5 },
      emote: { row: 4, frame: 6 },
    };
  }

  draw() {
    const currentAnimation = this.animations[this.state];
    if (this.direction === "right") {
      ctx.drawImage(
        playerImg,
        this.frameX * spriteWidth,
        currentAnimation.row * spriteHeight,
        spriteWidth,
        spriteHeight,
        this.position.x,
        this.position.y,
        100,
        100,
      );
      return;
    }

    // for left direction we need to flip the image
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(
      playerImg,
      this.frameX * spriteWidth,
      currentAnimation.row * spriteHeight,
      spriteWidth,
      spriteHeight,
      -this.position.x - 100,
      this.position.y,
      100,
      100,
    );
    ctx.restore();
  }

  update() {
    this.draw();

    // gravity
    this.velocity.y += this.gravity;

    // X movement
    this.position.x += this.velocity.x;

    // Y movement
    currentLevelData.platforms.forEach((platform) => {
      const playerBottom = this.position.y + 100;
      const nextBottom = playerBottom + this.velocity.y;

      const playerRight = this.position.x + 100;
      const playerLeft = this.position.x;

      const platformTop = platform.position.y;
      const platformLeft = platform.position.x;
      const platformRight = platform.position.x + platform.width;

      // check collision ONLY when falling
      if (
        playerBottom <= platformTop &&
        nextBottom >= platformTop &&
        playerRight > platformLeft &&
        playerLeft < platformRight
      ) {
        this.velocity.y = 0;
        this.position.y = platformTop - 100;
        this.onGround = true;
      }
    });

    this.position.y += this.velocity.y;

    // ✅ SAFETY: prevent falling forever

    if (!this.onGround) {
      this.state = this.velocity.y < 0 ? "jump" : "fall";
    } else if (keys.ArrowRight.pressed || keys.ArrowLeft.pressed) {
      this.state = "run";
    } else {
      this.state = "idle";
    }

    // reset horizontal velocity AFTER state check
    this.velocity.x = 0;

    // prevent falling through the floor
    if (this.position.y + 100 >= canvas.height) {
      this.position.y = canvas.height - 100;
      this.velocity.y = 0;
      this.onGround = true;
    }
    // animation
    if (frame % staggerFrames === 0) {
      this.frameX++;
      if (this.frameX >= 6) {
        this.frameX = 0;
      }
    }
  }
}

const keys = {
  ArrowLeft: {
    pressed: false,
  },
  ArrowRight: {
    pressed: false,
  },
  ArrowUp: {
    pressed: false,
  },
  ArrowDown: {
    pressed: false,
  },
  Space: {
    pressed: false,
  },
};
const player = new Player();

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  player.update();
  currentLevelData.platforms.forEach((platform) => {
    platform.draw();
  });

  // detecting key presses
  if (keys.ArrowRight.pressed) {
    if (player.position.x < 400) {
      player.velocity.x = player.speed;
    } else {
      scrollOffset += player.speed;
      currentLevelData.platforms.forEach((p) => (p.position.x -= player.speed));
    }
  }

  if (keys.ArrowLeft.pressed) {
    if (player.position.x > 100) {
      player.velocity.x = -player.speed;
    } else if (scrollOffset > 0) {
      scrollOffset -= player.speed;
      currentLevelData.platforms.forEach((p) => (p.position.x += player.speed));
    }
  }
  if (keys.Space.pressed && player.onGround) {
    player.velocity.y = -player.jumpStrength;
    player.onGround = false;
  }
  frame++;
  requestAnimationFrame(animate);
}

animate();

window.addEventListener("keydown", function (e) {
  switch (e.code) {
    case "ArrowUp":
      keys.ArrowUp.pressed = true;
      break;

    case "ArrowDown":
      keys.ArrowDown.pressed = true;
      break;

    case "ArrowLeft":
      keys.ArrowLeft.pressed = true;
      player.direction = "left";
      break;

    case "ArrowRight":
      keys.ArrowRight.pressed = true;
      player.direction = "right";
      break;

    case "KeyE":
      player.state = "emote";
      break;

    case "Space":
      keys.Space.pressed = true;
      break;
  }
});

window.addEventListener("keyup", function (e) {
  switch (e.code) {
    case "ArrowUp":
      keys.ArrowUp.pressed = false;
      break;

    case "ArrowLeft":
      keys.ArrowLeft.pressed = false;
      break;

    case "ArrowRight":
      keys.ArrowRight.pressed = false;
      break;

    case "ArrowDown":
      keys.ArrowDown.pressed = false;
      break;
    case "Space":
      keys.Space.pressed = false;
      break;
  }
});
