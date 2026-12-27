// Восстановление разрушенных построек из списка команды (то же, что делает команда "восстановить").
const state = require("state");
const build = require("tasks/build");
const SupportBuild = Packages.mindustry.world.Build;
const SupportPlan = Packages.mindustry.entities.units.BuildPlan;
const SupportConstruct = Packages.mindustry.world.blocks.ConstructBlock.ConstructBuild;

let timer = 0, missing = false;

function inProgress(x, y, block){
    let b = Vars.world.build(x, y);
    return b instanceof SupportConstruct && b.current == block;
}

function pick(unit){
    let plans = unit.team.data().plans;
    let best = null, bestDst = Infinity;
    missing = false;
    for(let i = 0; i < plans.size; i++){
        let p = plans.get(i);
        if(p.removed) continue;
        let dst = Mathf.dst(unit.x, unit.y, p.x * Vars.tilesize, p.y * Vars.tilesize);
        if(dst >= bestDst) continue;
        if(!inProgress(p.x, p.y, p.block) && !SupportBuild.validPlace(p.block, unit.team, p.x, p.y, p.rotation)) continue;
        if(!build.affordable(unit, p.block)){
            missing = true;
            continue;
        }
        best = p;
        bestDst = dst;
    }
    return best;
}

exports.reset = () => {
    timer = 0;
};

exports.update = unit => {
    let current = unit.buildPlan();

    if(current != null && !build.affordable(unit, current.block)){
        unit.clearBuilding();
        current = null;
    }

    if(current == null){
        timer -= Time.delta;
        if(timer <= 0){
            timer = 20;
            let p = pick(unit);
            if(p != null) unit.addBuild(new SupportPlan(p.x, p.y, p.rotation, p.block, p.config));
        }
    }

    if(unit.buildPlan() == null){
        state.setStatus(missing ? "noitems" : "norebuild");
    }else{
        state.setStatus("rebuild");
        build.work(unit);
    }
};
