// Настройки режима. Всё, что должно переживать перезапуск игры, лежит в Core.settings.
const state = {
    active: false,
    task: "",
    mineAuto: true,
    mineItems: {},
    status: "",

    load(){
        this.task = String(Core.settings.getString("support-task", ""));
        this.mineAuto = Core.settings.getBool("support-mine-auto", true);
        this.mineItems = {};
        let names = String(Core.settings.getString("support-mine-items", "")).split(",");
        for(let i = 0; i < names.length; i++){
            if(names[i] != "") this.mineItems[names[i]] = true;
        }
    },

    save(){
        Core.settings.put("support-task", this.task);
        Core.settings.put("support-mine-auto", java.lang.Boolean.valueOf(this.mineAuto));
        Core.settings.put("support-mine-items", Object.keys(this.mineItems).join(","));
    },

    selected(item){
        return this.mineItems[String(item.name)] === true;
    },

    // как в оригинале: шестерёнка и выбор ресурсов исключают друг друга
    toggleItem(item){
        let name = String(item.name);
        if(this.mineItems[name]){
            delete this.mineItems[name];
        }else{
            this.mineItems[name] = true;
            this.mineAuto = false;
        }
        this.save();
    },

    toggleAuto(){
        this.mineAuto = !this.mineAuto;
        if(this.mineAuto) this.mineItems = {};
        this.save();
    },

    setStatus(key, arg){
        this.status = arg === undefined
            ? String(Core.bundle.get("support.status." + key))
            : String(Core.bundle.format("support.status." + key, arg));
    }
};

module.exports = state;
