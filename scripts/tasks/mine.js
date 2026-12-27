// Добыча по правилам командной добычи из оригинала: берём то, чего меньше всего в ядре.
const state = require("state");
const abilities = require("abilities");
const move = require("move");

let item = null, ore = null, returning = false;
let pickTimer = 0, oreTimer = 0, sendTimer = 0;

function pick(unit, core){
    let items = abilities.items(unit);
    let best = null, bestAmount = Infinity;
    for(let i = 0; i < items.length; i++){
        let it = items[i];
        if(!state.mineAuto && !state.selected(it)) continue;
        if(core.acceptStack(it, 1, unit) <= 0) continue;
        let amount = core.items.get(it);
        if(amount < bestAmount){
            best = it;
            bestAmount = amount;
        }
    }
    return best;
}

function findOre(unit, core){
    let type = unit.type;
    let tile = null;
    if(type.mineFloor) tile = Vars.indexer.findClosestOre(core.x, core.y, item);
    if(tile == null && type.mineWalls) tile = Vars.indexer.findClosestWallOre(core.x, core.y, item);
    return tile;
}

exports.reset = () => {
    item = null;
    ore = null;
    returning = false;
    pickTimer = 0;
    oreTimer = 0;
};

exports.update = (unit, player) => {
    let core = unit.closestCore();
    let stack = unit.stack;

    pickTimer -= Time.delta;
    let dropped = item != null && ((!state.mineAuto && !state.selected(item)) || !unit.canMine(item));
    if(pickTimer <= 0 || item == null || dropped){
        pickTimer = 240;
        let next = pick(unit, core);
        if(next != item){
            item = next;
            ore = null;
            oreTimer = 0;
        }
    }

    if(stack.amount == 0) returning = false;
    else if(stack.amount >= unit.type.itemCapacity || (item != null && stack.item != item)) returning = true;

    if(returning){
        unit.mineTile = null;
        state.setStatus("deposit");
        move.to(unit, core.x, core.y, 100);
        sendTimer -= Time.delta;
        if(sendTimer <= 0 && unit.within(core.x, core.y, 180)){
            sendTimer = 40;
            if(core.acceptStack(stack.item, stack.amount, unit) > 0){
                Call.transferInventory(player, core);
            }else{
                Call.dropItem(0);
            }
        }
        return;
    }

    if(item == null){
        unit.mineTile = null;
        state.setStatus("nomine");
        return;
    }

    oreTimer -= Time.delta;
    if(oreTimer <= 0 || ore == null){
        oreTimer = 60;
        ore = findOre(unit, core);
    }

    if(ore == null){
        unit.mineTile = null;
        state.setStatus("nomine");
        return;
    }

    state.setStatus("mine", item.localizedName);
    let range = unit.type.mineRange;
    move.to(unit, ore.worldx(), ore.worldy(), range / 2);
    unit.mineTile = unit.validMine(ore) ? ore : null;
};
