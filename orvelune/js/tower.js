    function getTowerFloorData(floor) {
      const isBoss = floor % 10 === 0;
      const biomeIdx = Math.floor((floor - 1) / 10) % BIOMES.length;
      const {P:basePow,B:rewardCoins,xp:rewardXp}=floor03(floor)
 const rewardPack=null,rewardItem=null
 let squad = [];
      if (isBoss) {
        const boss = BOSSES_DB[((floor / 10) - 1) % BOSSES_DB.length];
        squad = [
          {
            isBoss: true,
            boss,
            floor,
            element: boss.element,
            name: boss.name,
            power: Math.round(basePow * 1.14)
          }
        ];
      } else {
        squad = [0, 1, 2].map(i => {
          const m = creatures[biomeIdx][floor%10===5 && i===1 ? 3 : (floor+i-1)%3];
          return {
            isMob: true,
            mob: m,
            element: m.element,
            name: m.name,
            power: Math.round(basePow * (0.31 + i * 0.03))
          };
        });
      }
      return tuneEnemies({ floor, isBoss, biomeIdx, totalPow: squad.reduce((s, x) => s + x.power, 0), squad, rewardCoins, rewardXp, rewardPack, rewardItem },null,0,0,0);
    }

    // Helper to render any enemy unit (Boss / Mob / Arena Hero Card)
    function renderEnemyUnitCard(unit, size = 'sm') {
      if (unit.isBoss) return renderBossVisual(unit.boss, unit.floor, unit.power);
      if (unit.isMob) return renderTowerMobCard(unit.mob, unit.power);
      return renderFramedCard(unit.card, { size, forceUnlocked: true, customLvl: unit.lvl, customPower: unit.power });
    }

    // Patch renderTowerSub to display mob names cleanly
