const state = require("state");
const control = require("control");
const abilities = require("abilities");

const SupportStats = Packages.mindustry.world.meta.StatValues;

// задачи мода и команды игры, у которых берём значок и название
const taskList = () => [
    ["repair", UnitCommand.repairCommand],
    ["rebuild", UnitCommand.rebuildCommand],
    ["assist", UnitCommand.assistCommand],
    ["mine", UnitCommand.mineCommand]
];

// ширина блока меню строительства при масштабе 1
const panelWidth = 322;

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

// кнопка как в меню командования: 50x50, 6 в ряд
function iconButton(table, index, icon, tooltip, action, checked){
    // переключатель только там, где есть состояние; крестик обычная кнопка и не остаётся выделенным
    let style = checked == null ? Styles.clearNonei : Styles.clearNoneTogglei;
    let cell = table.button(icon, style, run(action)).size(50).tooltip(tooltip, true);
    if(checked != null) cell.checked(boolf(b => checked()));
    if((index + 1) % 6 == 0) table.row();
}

function addCommands(body, available){
    body.table(cons(t => {
        t.left();
        available.forEach((task, i) => {
            let name = task[0], command = task[1];
            iconButton(t, i, Icon.icons.get(command.icon, Icon.cancel), command.localized(),
                () => control.setTask(name), () => state.task == name);
        });
    })).fillX().padTop(4).left().row();
}

// нижний ряд: отмена (выход из режима) и, при добыче, выбор ресурсов
function addStances(body, unit){
    body.table(cons(t => {
        t.left();
        iconButton(t, 0, UnitStance.stop.getIcon(), Core.bundle.get("support.exit"), () => control.stop(), null);
        if(state.task != "mine" || !abilities.mine(unit)) return;

        iconButton(t, 1, UnitStance.mineAuto.getIcon(), UnitStance.mineAuto.localized(),
            () => state.toggleAuto(), () => state.mineAuto);
        abilities.items(unit).forEach((item, i) => {
            let stance = ItemUnitStance.getByItem(item);
            iconButton(t, i + 2, stance.getIcon(), stance.localized(),
                () => state.toggleItem(item), () => state.selected(item));
        });
    })).fillX().padTop(4).left().row();
}

// панель справа снизу, копия меню командования юнитами
function buildPanel(){
    Vars.ui.hudGroup.fill(cons(full => {
        full.name = "support-panel";
        full.bottom().right();
        full.visibility = boolp(() => state.active);

        full.table(cons(frame => {
            frame.image().color(Pal.gray).height(4).growX().row();

            frame.table(Tex.pane2, cons(panel => {
                panel.touchable = Touchable.enabled;
                panel.add(Core.bundle.get("support.enable")).fill().center().labelAlign(Align.center).row();
                panel.image().color(Pal.accent).growX().pad(20).padTop(0).padBottom(4).row();

                let shown = null;
                panel.table(cons(body => {
                    body.left();
                    body.update(run(() => {
                        if(!state.active){
                            shown = null;
                            return;
                        }
                        let player = Vars.player;
                        let unit = player.dead() ? null : player.unit();
                        let available = unit == null ? [] : taskList().filter(task => abilities[task[0]](unit));
                        let key = unit == null ? "dead" : [
                            String(unit.type.name), state.task,
                            available.map(task => task[0]).join(","),
                            abilities.items(unit).map(it => String(it.name)).join(",")
                        ].join("|");
                        if(key === shown) return;
                        shown = key;

                        body.clearChildren();
                        if(unit == null) return;

                        body.table(cons(list => {
                            list.left();
                            list.add(SupportStats.stack(unit.type, 1)).pad(4).tooltip(unit.type.localizedName);
                        })).growX().left().row();

                        if(available.length > 0){
                            addCommands(body, available);
                            body.add(new Image(Tex.whiteui)).height(3).color(Pal.gray).pad(7).growX().row();
                        }
                        addStances(body, unit);
                    }));
                })).grow();
            })).width(panelWidth);
        }));
    }));
}

exports.build = () => {
    buildToggle();
    buildItems();
    buildPanel();
};
