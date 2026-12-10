import { c } from "./stopped_main.js";

export class Sprites {
  constructor(x, y, width, height, color) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.shouldRemove = false;
  }
  draw() {
    c.fillStyle = this.color;
    c.fillRect(this.x, this.y, this.width, this.height);
  }
}

export class Player extends Sprites {
  constructor(x, y, width, height, color, speed, boundary) {
    super(x, y, width, height, color);
    this.speed = speed;
    this.boundary = boundary;
    this.direct = {
      up: false,
      down: false,
      left: false,
      right: false,
    };
    this.hurt = false;
    this.kills = 0;
  }
  update() {
    if (this.hurt) this.color = "white";
    else this.color = "red";
    this.draw();
    if (this.direct.up) if (this.y - this.speed > 0) this.y -= this.speed;
    if (this.direct.down)
      if (this.y + this.height + this.speed < this.boundary.height)
        this.y += this.speed;
    if (this.direct.left) if (this.x - this.speed > 0) this.x -= this.speed;
    if (this.direct.right)
      if (this.x + this.width + this.speed < this.boundary.width)
        this.x += this.speed;
  }
}

export class Enemy extends Sprites {
  constructor(x, y, width, height, color, speed) {
    super(x, y, width, height, color);
    this.speed = speed;
    this.hurt = false;
    this.justSpawned = true;
    this.canShoot = false;
    this.distanceX = null;
    this.distanceY = null;
  }
  update(target) {
    this.draw();
    const dx = target.x - this.x + target.width / 2 - this.width / 2;
    const dy = target.y - this.y + target.height / 2 - this.height / 2;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this.x += (dx / distance) * this.speed;
    this.y += (dy / distance) * this.speed;
    if (this.hurt) {
      this.width -= 5;
      this.height -= 5;
    }
    this.distanceX = dx;
    this.distanceY = dy;
  }
}

export class Range {
  constructor(x, y, size, color) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
  }
  draw() {
    c.fillStyle = this.color;
    c.beginPath();
    c.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
    c.fill();
    c.closePath();
  }
  update(target) {
    this.draw();
    this.x = target.x + target.width / 2;
    this.y = target.y + target.height / 2;
  }
}

export class Bullet extends Sprites {
  constructor(
    x,
    y,
    width,
    height,
    color,
    speed,
    directionX,
    directionY,
    collBorder
  ) {
    super(x, y, width, height, color);
    this.speed = speed;
    this.distanceX = directionX - this.x;
    this.distanceY = directionY - this.y;
    this.collBorder = collBorder;
    this.angle = Math.atan2(this.distanceY, this.distanceX);
    this.vx = Math.cos(this.angle) * this.speed;
    this.vy = Math.sin(this.angle) * this.speed;
  }
  update() {
    this.draw();
    this.collBorder.x = this.x + this.width / 2;
    this.collBorder.y = this.y + this.height / 2;
    this.collBorder.draw();
    this.x += this.vx;
    this.y += this.vy;
  }
}

export class Heart extends Sprites {
  constructor(x, y, width, height, color) {
    super(x, y, width, height, color);
  }
  draw() {
    c.fillStyle = this.color;
    c.fillRect(this.x, this.y, this.width, this.height);
  }
}

export class Upgrade extends Sprites {
  constructor(x, y, width, height, color) {
    super(x, y, width, height, color);
    this.upgrades = [
      // "Shotgun",
      "Fast Fire",
      // "Missles", Add this after first game is finished
      // "Explosive Shots", Add this after first game is finished
      "Peircing Rounds"
    ];
    this.type = null;
    this.visible = false;
  }
  change(){
    this.type = this.upgrades[Math.floor(Math.random() * this.upgrades.length)];
  }
}
