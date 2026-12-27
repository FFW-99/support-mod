// Что умеет текущий юнит. Панель показывает только это.
const RepairBeam = Packages.mindustry.type.weapons.RepairBeamWeapon;

function onMap(unit, item){
    let type = unit.type;
    return (type.mineFloor && Vars.indexer.hasOre(item)) || (type.mineWalls && Vars.indexer.hasWallOre(item));
}

const abilities = {
    repair(unit){
        let weapons = unit.type.weapons;
        for(let i = 0; i < weapons.size; i++){
            let w = weapons.get(i);
            if(w.bullet.heals() || (w instanceof RepairBeam && w.targetBuildings)) return true;
        }
        return false;
    },

    rebuild(unit){
        return unit.canBuild();
    },

    assist(unit){
        return unit.canBuild();
    },

    mine(unit){
        return unit.canMine() && this.items(unit).length > 0;
    },

    // ресурсы, которые юнит может копать на этой карте
    items(unit){
        let result = [];
        let all = Vars.content.items();
        for(let i = 0; i < all.size; i++){
            let item = all.get(i);
            if(unit.canMine(item) && onMap(unit, item)) result.push(item);
        }
        return result;
    }
};

module.exports = abilities;
