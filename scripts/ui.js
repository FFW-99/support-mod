const state = require("state");
const control = require("control");
const abilities = require("abilities");

const taskList = [
    ["repair", "modeSurvival"],
    ["rebuild", "hammer"],
    ["assist", "players"],
    ["mine", "production"]
];

function inGame(){
    return Vars.state.isGame() && !Vars.state.isEditor();
}

// кнопка включения
function buildToggle(){
    Vars.ui.hudGroup.fill(cons(t => {
        t.name = "support-toggle";
        t.left();
        t.visibility = boolp(() => inGame() && !state.active && Vars.ui.hudfrag.shown && !Vars.player.dead());
        t.button(Icon.units, Styles.cleari, run(() => control.start())).size(48)
            .tooltip(Core.bundle.get("support.enable"));
    }));
}

// ресурсы ядра сверху
function buildItems(){
    Vars.ui.hudGroup.fill(cons(t => {
        t.name = "support-items";
        t.top();
        t.visibility = boolp(() => state.active);

        let shown = null;
        t.table(Styles.black6, cons(box => {
            box.margin(4);
            box.update(run(() => {
                let core = Vars.player.team().core();
                let all = Vars.content.items();
                let list = [];
                for(let i = 0; core != null && i < all.size; i++){
                    if(core.items.get(all.get(i)) > 0) list.push(all.get(i));
                }
                let key = list.map(it => String(it.name)).join(",");
                if(key === shown) return;
                shown = key;
                box.clearChildren();
                list.forEach((item, i) => {
                    box.image(item.uiIcon).size(24).padRight(3);
                    box.label(prov(() => {
                        let c = Vars.player.team().core();
                        return c == null ? "0" : UI.formatAmount(c.items.get(item));
                    })).padRight(6).minWidth(44).left();
                    if(i % 4 == 3) box.row();
                });
            }));
        }));
    }));
}

function addTask(panel, name, icon){
    panel.button(Core.bundle.get("support." + name), Icon[icon], Styles.flatTogglet, 24, run(() => control.setTask(name)))
        .size(220, 46).marginLeft(8).checked(boolf(b => state.task == name)).row();
}

function addItems(panel, unit){
    panel.table(cons(t => {
        let count = 0;
        let add = cell => {
            cell.size(44);
            if(++count % 5 == 0) t.row();
        };
        add(t.button(Icon.settings, Styles.clearNoneTogglei, 28, run(() => state.toggleAuto()))
            .checked(boolf(b => state.mineAuto)).tooltip(Core.bundle.get("support.auto")));
        abilities.items(unit).forEach(item => {
            add(t.button(new TextureRegionDrawable(item.uiIcon), Styles.clearNoneTogglei, 28, run(() => state.toggleItem(item)))
                .checked(boolf(b => state.selected(item))).tooltip(item.localizedName));
        });
    })).width(220).row();
}

// панель справа снизу
function buildPanel(){
    Vars.ui.hudGroup.fill(cons(t => {
        t.name = "support-panel";
        t.bottom().right();
        t.visibility = boolp(() => state.active);

        let shown = null;
        t.table(Styles.black6, cons(panel => {
            panel.margin(6);
            panel.update(run(() => {
                if(!state.active){
                    shown = null;
                    return;
                }
                let player = Vars.player;
                let unit = player.dead() ? null : player.unit();
                let available = unit == null ? [] : taskList.filter(task => abilities[task[0]](unit));
                let key = unit == null ? "dead" : [
                    String(unit.type.name), state.task,
                    available.map(task => task[0]).join(","),
                    abilities.items(unit).map(it => String(it.name)).join(",")
                ].join("|");
                if(key === shown) return;
                shown = key;

                panel.clearChildren();
                panel.add(Core.bundle.get("support.title")).color(Pal.accent).padBottom(4).row();
                available.forEach(task => {
                    addTask(panel, task[0], task[1]);
                    if(task[0] == "mine" && state.task == "mine") addItems(panel, unit);
                });
                panel.label(prov(() => state.status)).width(220).wrap().color(Color.lightGray).padTop(4).row();
                panel.button(Core.bundle.get("support.exit"), Icon.cancel, Styles.flatt, 24, run(() => control.stop()))
                    .size(220, 46).marginLeft(8).row();
            }));
        }));
    }));
}

exports.build = () => {
    buildToggle();
    buildItems();
    buildPanel();
};
