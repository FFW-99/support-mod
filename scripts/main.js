const state = require("state");
const control = require("control");
const ui = require("ui");

Events.on(ClientLoadEvent, e => {
    state.load();
    control.init();
    ui.build();
});
