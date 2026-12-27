// Общее для восстановления и помощи: подойти к плану и строить.
const move = require("move");

exports.work = unit => {
    let plan = unit.buildPlan();
    if(plan == null) return;
    unit.updateBuilding = true;
    let type = unit.type;
    move.to(unit, plan.drawx(), plan.drawy(), Math.max(type.buildRange - type.hitSize * 2, Vars.tilesize * 4));
};

exports.affordable = (unit, block) => {
    let team = unit.team;
    if(Vars.state.rules.infiniteResources || team.rules().infiniteResources) return true;
    let core = unit.closestCore();
    let req = block.requirements;
    for(let i = 0; i < req.length; i++){
        if(core.items.get(req[i].item) <= 0) return false;
    }
    return true;
};
