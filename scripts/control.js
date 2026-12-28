const state = require("state");
const abilities = require("abilities");
const move = require("move");
const tasks = {
    repair: require("tasks/repair"),
    rebuild: require("tasks/rebuild"),
    assist: require("tasks/assist"),
    mine: require("tasks/mine")
};

const camTarget = new Vec2();
let hudWasShown = true;
let lockedInput = null;
let pinchStart = -1, pinchScale = 1;

// Отпустить всё, чем управлял режим
function release(){
    let player = Vars.player;
    player.shooting = false;
    player.boosting = false;
    if(player.dead()) return;

    let unit = player.unit();
    unit.mineTile = null;
    unit.clearBuilding();
    unit.controlWeapons(false, false);
    move.stop(unit);
    // на телефоне юнит летит за камерой, поэтому ставим её ровно на него
    Core.camera.position.set(unit.x, unit.y);
}

// кнопки телефона (стройка, "командовать") живут отдельно от остального интерфейса
function showInputButtons(show){
    let group = Vars.control.input.uiGroup;
    if(group != null) group.visible = show;
}

const control = {
    init(){
        Events.run(Trigger.update, () => this.update());
        Events.on(WorldLoadEvent, e => this.stop());
        Events.on(ResetEvent, e => this.stop());

        // щипок для зума на телефоне (штатный отключается блокировкой)
        Core.input.addProcessor(new Packages.arc.input.GestureDetector(new Packages.arc.input.GestureDetector.GestureListener({
            zoom(initial, distance){
                if(!state.active || Core.scene.hasDialog() || initial <= 0) return false;
                if(initial != pinchStart){
                    pinchStart = initial;
                    pinchScale = Vars.renderer.getScale();
                }
                Vars.renderer.setScale(distance / initial * pinchScale);
                return true;
            }
        })));
    },

    start(){
        if(state.active || Vars.player.dead()) return;
        let input = Vars.control.input;
        // пока режим включён, игра не двигает юнита, камеру и не реагирует на касания мира
        if(input != lockedInput){
            input.addLock(() => state.active);
            lockedInput = input;
        }
        input.block = null;
        input.selectPlans.clear();
        input.commandMode = false;

        hudWasShown = Vars.ui.hudfrag.shown;
        release();
        state.active = true;
    },

    stop(){
        if(!state.active) return;
        state.active = false;
        release();
        Vars.ui.hudfrag.shown = hudWasShown;
        showInputButtons(true);
    },

    setTask(task){
        state.task = state.task == task ? "" : task;
        state.save();
        release();
        for(let key in tasks) tasks[key].reset();
    },

    update(){
        if(!state.active) return;
        if(!Vars.state.isGame()){
            this.stop();
            return;
        }

        Vars.ui.hudfrag.shown = false;
        showInputButtons(false);

        let zoom = Core.input.axisTap(Binding.zoom);
        if(Math.abs(zoom) > 0 && !Core.scene.hasScroll() && !Core.scene.hasDialog()){
            Vars.renderer.scaleCamera(zoom);
        }

        let player = Vars.player;
        if(player.dead()) return;

        let unit = player.unit();
        camTarget.set(unit.x, unit.y);
        Core.camera.position.lerpDelta(camTarget, 0.1);

        if(Vars.state.isPaused()) return;

        player.shooting = false;
        player.boosting = unit.type.canBoost && unit.floorOn().isDeep();
        move.begin();

        if(state.task != ""){
            if(!abilities[state.task](unit)){
                unit.mineTile = null;
            }else if(unit.closestCore() != null){
                Vars.control.input.isBuilding = true;
                tasks[state.task].update(unit, player);
            }
        }

        move.finish(unit);
        if(!player.shooting) unit.controlWeapons(false, false);
    }
};

module.exports = control;
