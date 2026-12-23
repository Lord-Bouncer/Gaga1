    function getTowerFloorData(floor) {
      const isBoss = floor % 10 === 0;
      const biomeIdx = Math.floor((floor - 1) / 10) % BIOMES.length;
      const basePow = Math.round(180 * 1.084 ** Math.min(floor-1,99) * (1+Math.max(0,floor-100)*0.018));
      const rewardCoins = Math.round((110 + floor * 45) * (isBoss ? 2.8 : 1));
      const rewardXp = Math.round((25 + floor * 12) * (isBoss ? 2.5 : 1));
      let rewardPack = null, rewardItem = null;
      if (isBoss) {
        const pIdx = Math.min(STANDARD_RANKS.length - 1, Math.floor((floor - 1) / 10));
        rewardPack = STANDARD_RANKS[pIdx];
        rewardItem = (floor % 20 === 0) ? 'revive' : (floor % 30 === 0 ? 'ult' : 'heal');
      } else if (floor % 5 === 0) {
        rewardItem = ['heal', 'shield', 'fury', 'ult'][floor % 4];
      }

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
      return { floor, isBoss, biomeIdx, totalPow: squad.reduce((s, x) => s + x.power, 0), squad, rewardCoins, rewardXp, rewardPack, rewardItem };
    }

    // Helper to render any enemy unit (Boss / Mob / Arena Hero Card)
    function renderEnemyUnitCard(unit, size = 'sm') {
      if (unit.isBoss) return renderBossVisual(unit.boss, unit.floor, unit.power);
      if (unit.isMob) return renderTowerMobCard(unit.mob, unit.power);
      return renderFramedCard(unit.card, { size, forceUnlocked: true, customLvl: unit.lvl, customPower: unit.power });
    }

    // Patch renderTowerSub to display mob names cleanly
