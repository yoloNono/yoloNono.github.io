//Import What I need
import { Sprites } from "./stopped_classes.js";
import { Player } from "./stopped_classes.js";
import { Enemy } from "./stopped_classes.js";
import { Bullet } from "./stopped_classes.js";
import { Heart } from "./stopped_classes.js";
import { Range } from "./stopped_classes.js";
import { Upgrade } from "./stopped_classes.js";

const canvas = document.querySelector("canvas");
export const c = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

let camera = {
  x: null,
  y: null,
  width: canvas.width,
  height: canvas.height,
};
let addEnemies;
let addHealth;
let shoot;
let text = 'nothing';
let killThreshold = 0;

let playerShooting = false;
let pFireRate = 15;
let fireRateCounter = 0;
let gundamage = 5;

let enemies = [];
let bullets = [];
let enemyBullets = [];
let medkits = [];

const mouse = { x: 0, y: 0 };
const healthBar = {
  x: canvas.width / 2 - 200 / 2,
  y: 55,
  width: 200,
  height: 20,
  dead: false,
  totalhealth: undefined,
  text: false,
  draw(strokeWidth) {
    c.fillStyle = "red";
    c.strokeStyle = "white";
    c.lineWidth = 3;
    c.save();
    c.translate(camera.x, camera.y);
    c.fillRect(this.x, this.y, this.width, this.height);
    c.strokeRect(this.x, this.y, strokeWidth, this.height);
    c.restore();
  },
  update(health) {
    this.draw(health * 2);
    if (!this.totalhealth && this.totalhealth !== 0) this.totalhealth = health;
    if (this.width > this.totalhealth * 2) {
      if(this.totalhealth < 0 && this.width < 0){
        this.dead = true;
      }else {
        this.width--;
      }
    } else if (this.width < this.totalhealth * 2) {
      this.width += 10;
    }
  },
};

const gameWorld = new Sprites(
  0,
  0,
  /*11250*/5590,
  /*25000*/5900,
  "blue"
);
const player = new Player(
  gameWorld.width / 2 - 15,
  gameWorld.height / 2 - 15,
  30,
  30,
  "red",
  4,
  gameWorld
);

const smashBorder = new Range(player.x + player.width / 2, player.y + player.height / 2, 30, 'rgba(0, 0, 0, 0.2)');
smashBorder.fullCharge = false;

const collBorder = new Range(
  player.x + player.width / 2,
  player.y + player.height / 2,
  120,
  "rgba(0, 255, 255, 0)"
);
let upgrade = new Upgrade(
  Math.random() * gameWorld.width,
  Math.random() * gameWorld.height,
  15,
  15,
  'white'
);

const fireRange = new Range(
  player.x + player.width / 2,
  player.y + player.height / 2,
  700,
  "rgba(255, 255, 0, 0)"
);
const meleRange = new Range(
  player.x + player.width / 2,
  player.y + player.height / 2,
  200,
  "rgba(255, 0, 0, 0)"
);

const gun = {
  x: player.x + player.width / 2,
  y: player.x + player.height / 2,
  width: 40,
  height: 15,
  angle: 0,
  draw(target) {
    c.fillStyle = "yellow";
    const distanceX = target.x - this.x + camera.x;
    const distanceY = target.y - this.y + camera.y;
    const angle = Math.atan2(distanceY, distanceX);
    this.angle = angle;
    c.save();
    c.translate(this.x, this.y);
    c.rotate(angle);
    c.fillRect(-10, -this.height / 2, this.width, this.height);
    c.restore();
  },
  update(target) {
    this.draw(target);
    this.x = player.x + player.width / 2;
    this.y = player.y + player.height / 2;
  },
};

function ranNum(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

addEnemies = setInterval(() => {
  if (enemies.length < 350) {
    enemies.push(
      new Enemy(
        ranNum(0, gameWorld.width - 25),
        ranNum(0, gameWorld.height - 25),
        25,
        25,
        "green",
        ranNum(0.45, 0.75)
      )
    );
  }
}, 100);

shoot = setInterval(() => {
if(enemies.length !== 0){
  const index = ranNum(0, enemies.length - 1);
  const e = enemies[index];
  if (e.canShoot) {
    enemyBullets.push(
      new Bullet(
        e.x + e.width / 2,
        e.y + e.height / 2,
        10,
        10,
        "rgb(255, 69, 0)",
        5,
        player.x + player.width / 2,
        player.y + player.height / 2,
        new Range(100, 100, 30, "rgba(0, 255, 255, 0)")
      )
    );
  }}
}, 500);

addHealth = setInterval(() => {
  setTimeout(() => {
    if (medkits.length < 1) {
      medkits.push(
        new Heart(
          ranNum(0, gameWorld.width - 10),
          ranNum(0, gameWorld.height - 10),
          10,
          10,
          "yellow"
        )
      );
    }
  }, Math.random() * 15000);
}, 7000);

let upgradeInt = setInterval(() => {
  if(killThreshold + 30 < player.kills){
    changeUpgrade();
    upgradeColor();
    upgrade.visible = true;
    killThreshold = player.kills;
  }
}, 1000);

document.addEventListener("keydown", (event) => {
  if (event.key === "w") player.direct.up = true;
  if (event.key === "s") player.direct.down = true;
  if (event.key === "a") player.direct.left = true;
  if (event.key === "d") player.direct.right = true;
  if (event.key === "k") enemies = [];
  if (event.key === "p") clearInterval(addEnemies);
  if(event.key === 'l') player.kills++;
  if(event.key === ';') smashBorder.fullCharge = true;
});
document.addEventListener("keyup", (event) => {
  if (event.key === "w") player.direct.up = false;
  if (event.key === "s") player.direct.down = false;
  if (event.key === "a") player.direct.left = false;
  if (event.key === "d") player.direct.right = false;
});

document.addEventListener("mousemove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});
document.addEventListener("mousedown", (event) => {
  playerShooting = true;
  if(healthBar.dead) location.reload();
});
document.addEventListener("mouseup", (event) => {
  playerShooting = false;
});

function upgradeColor(){
  //(upgrade.type);
  switch(upgrade.type){
    case 'Fast Fire':
      upgrade.color = 'orange';
      break;
    case "Peircing Rounds":
      upgrade.color = 'yellow';
      break;
    default:
      //('Default Case Reached for upgrade color');
  }
}

function changeUpgrade(){
  upgrade = new Upgrade(
    Math.random() * gameWorld.width,
    Math.random() * gameWorld.height,
    15, 15,
    'white'
  );
  upgrade.change();
}

function upgradePlayer(){
  switch(upgrade.type){
    case 'Fast Fire':
      pFireRate = 8;
      break;
    case 'Peircing Rounds':
      gundamage = 10;
      break;
    default:
      //('Default Case Reached for upgrade player');
  }
  upgrade.visible = false;
}

function coll(target, object) {
  return (
    target.x <= object.x + object.width &&
    target.x + target.width >= object.x &&
    target.y <= object.y + object.height &&
    target.y + target.height >= object.y
  );
}

function rcColl(rect, circ) {
  const distanceX = rect.x + rect.width / 2 - circ.x;
  const distanceY = rect.y + rect.height / 2 - circ.y;
  const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
  return distance <= rect.width / 2 + circ.size;
}

function gameOver() {
  if (healthBar.dead === 0) {
    clearInterval(addEnemies);
    clearInterval(addHealth);
    c.fillStyle = "red";
    c.font = "30px Arial";
    c.fillText("GAME OVER", canvas.width / 2 - 30 / 2, 100);
    c.fillText(
      `${medkits.length} ${healthBar.totalhealth} ${healthBar.text}  ${healthBar.dead}`,
      canvas.width / 2,
      300
    );
  } else {
    if (playerShooting) {
      fireRateCounter += 1;
      console.log("THE PLAYER IS SHOOTING BULLETS");
      if (fireRateCounter % pFireRate === 0 && fireRateCounter !== 0) {
        bullets.push(
          new Bullet(
           gun.x + Math.cos(gun.angle) * gun.width,
           gun.y + Math.sin(gun.angle) * gun.width,
            10,
            10,
            "white",
            7,
            mouse.x + camera.x,
            mouse.y + camera.y,
            new Range(
              gun.x + Math.cos(gun.angle) * gun.width,
              gun.y + Math.sin(gun.angle) * gun.width,
              30,
              "rgba(255, 0, 255, 0)"
            )
          )
        );
      }
    }

    camera.x = player.x - canvas.width / 2 + player.width / 2;
    camera.y = player.y - canvas.height / 2 + player.height / 2;
    c.save();
    c.translate(-camera.x, -camera.y);
    gameWorld.draw();
    player.update();
    if(upgrade.visible){
      upgrade.draw();
    }
    if(coll(player, upgrade)){
      upgradePlayer();
    }
    if (enemies) {
      enemies.forEach((e, index) => {
        if (e.justSpawned) {
          if (coll(camera, e)) {
            enemies.splice(index, 1);
          } else {
            e.justSpawned = false;
          }
        } else {
          e.update(player);
        }
        if (rcColl(e, fireRange) && !e.canShoot) {
          e.canShoot = true;
        } else if (rcColl(e, meleRange) && e.canShoot) {
          e.canShoot = false;
          if (coll(player, e)) {
            if (healthBar.totalhealth > 0) healthBar.totalhealth -= 10;
            player.hurt = true;
            setTimeout(() => {
              player.hurt = false;
            }, 100);
            enemies.splice(index, 1);
          }
        }
        enemies = enemies.filter(enemy => !enemy.shouldRemove);
      });
    }

    if (enemyBullets) {
      enemyBullets.forEach((eb, index) => {
        if (
          eb.x < 0 ||
          eb.x + eb.width > gameWorld.width ||
          eb.y < 0 ||
          eb.y + eb.height > gameWorld.height
        ) {
          eb.shouldRemove = true;
        }
        eb.update();
        if (rcColl(player, eb.collBorder)) {
          if (coll(player, eb)) {
            eb.shouldRemove = true;
            if(healthBar.totalhealth > 0) healthBar.totalhealth -=5;
          }
        }
        enemyBullets = enemyBullets.filter((eb) => !eb.shouldRemove);
      });
    }

    if (bullets) {
      bullets.forEach((b, bindex) => {
        if (
          b.x < 0 ||
          b.x + b.width > gameWorld.width ||
          b.y < 0 ||
          b.y + b.height > gameWorld.height
        ) {
          // bullets.splice(bindex, 1);
          b.shouldRemove = true;
        }
        b.update();
        enemies.forEach((e, eindex) => {
          if (coll(b, e)) {
            // bullets.splice(bindex, 1);
            // enemies.splice(eindex, 1);
            b.shouldRemove = true;
            e.width -= gundamage;
            e.height -= gundamage;
            if (e.width < 20 && e.height < 20) {
              player.kills++;
              e.shouldRemove = true;
            };
            if(e.x > player.x) e.x += 10;
            else e.x -= 10;
            if(e.y > player.y) e.y += 10;
            else e.y -= 10;
          }
        });
      });
      bullets = bullets.filter((bullet) => !bullet.shouldRemove);
    }

    gun.update(mouse);
    healthBar.update(100);

    if (medkits) {
      medkits.forEach((health, index) => {
        health.draw();
        if (coll(player, health)) {
          if (healthBar.totalhealth < 100) {
            healthBar.totalhealth += 10;
            medkits.splice(index, 1);
          } else {
            medkits.splice(index, 1);
          }
        }
      });
    }

    fireRange.update(player);
    meleRange.update(player);
    smashBorder.update(player);
    if(smashBorder.fullCharge) smashBorder.size = 30;
    else smashBorder.size = 1;
    c.restore();

    c.fillText(
      `${pFireRate} ${gundamage}. ${player.kills}  ${healthBar.dead} ${upgrade.type} ${killThreshold}  ${enemies.length}  ${smashBorder.fullCharge}`,
      canvas.width / 2,
      100
    );
  }
}

function gameLoop() {
  requestAnimationFrame(gameLoop);
  c.clearRect(0, 0, canvas.width, canvas.height);
  gameOver();
}
gameLoop();
