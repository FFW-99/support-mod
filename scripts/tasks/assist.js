// Помощь: повторяем стройку ближайшего союзника. Если никто не строит, держимся рядом.
const move = require("move");
const build = require("tasks/build");
const SupportPlan = Packages.mindustry.entities.units.BuildPlan;

function find(unit){
    let me = Vars.player;
    let builder = null, builderDst = Infinity;
    let near = null, nearDst = Infinity;

    Groups.player.each(p => {
        if(p == me || p.dead() || p.team() != me.team()) return;
        let other = p.unit();
        let dst = Mathf.dst(unit.x, unit.y, other.x, other.y);
        if(dst < nearDst){
            near = p;
            nearDst = dst;
        }
        if(other.canBuild() && other.buildPlan() != null && dst < builderDst){
            builder = p;
            builderDst = dst;
        }
    });

    return {builder: builder, near: near};
}

exports.reset = () => {};

exports.update = unit => {
    let found = find(unit);

    if(found.builder != null){
        let plan = found.builder.unit().buildPlan();
        let own = unit.buildPlan();
        let same = own != null && own.x == plan.x && own.y == plan.y && own.breaking == plan.breaking && own.block == plan.block;
        if(!same){
            unit.clearBuilding();
            unit.addBuild(plan.breaking
                ? new SupportPlan(plan.x, plan.y)
                : new SupportPlan(plan.x, plan.y, plan.rotation, plan.block, plan.config));
        }
        build.work(unit);
        return;
    }

    if(unit.buildPlan() != null) unit.clearBuilding();

    if(found.near != null){
        let other = found.near.unit();
        move.to(unit, other.x, other.y, 60);
    }
};
