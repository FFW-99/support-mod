// Ремонт: ближайшая повреждённая постройка своей команды.
const state = require("state");
const move = require("move");
const SupportConstruct = Packages.mindustry.world.blocks.ConstructBlock.ConstructBuild;

let target = null, timer = 0;

function find(unit){
    let damaged = Vars.indexer.getDamaged(unit.team);
    let best = null, bestDst = Infinity;
    for(let i = 0; i < damaged.size; i++){
        let b = damaged.get(i);
        if(b instanceof SupportConstruct || !b.isValid() || !b.damaged()) continue;
        let dst = Mathf.dst(unit.x, unit.y, b.x, b.y);
        if(dst < bestDst){
            best = b;
            bestDst = dst;
        }
    }
    return best;
}

exports.reset = () => {
    target = null;
    timer = 0;
};

exports.update = (unit, player) => {
    timer -= Time.delta;
    if(timer <= 0 || target == null || !target.isValid() || !target.damaged()){
        timer = 20;
        target = find(unit);
    }

    if(target == null){
        state.setStatus("norepair");
        return;
    }

    state.setStatus("repair");
    let range = unit.type.range;
    let dst = move.to(unit, target.x, target.y, range * 0.65);

    unit.aim(target.x, target.y);
    player.mouseX = target.x;
    player.mouseY = target.y;

    if(dst <= range + target.block.size * Vars.tilesize / 2 && !player.boosting){
        unit.lookAt(target.x, target.y);
        player.shooting = true;
        unit.controlWeapons(true, true);
    }
};
