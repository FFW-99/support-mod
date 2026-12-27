// Полёт/ходьба к точке. Обычное управление в режиме заблокировано, поэтому двигаем юнита сами.
const vec = new Vec2();

exports.to = (unit, x, y, range) => {
    let type = unit.type;
    let dst = Mathf.dst(unit.x, unit.y, x, y);
    let left = dst - range;

    // мехи, умеющие взлетать, летят издалека и садятся у цели, чтобы стрелять
    Vars.player.boosting = type.canBoost && (left > 40 || unit.floorOn().isDeep());

    if(left > 1){
        vec.set(x - unit.x, y - unit.y).setLength(unit.speed() * Math.min(left / 20, 1));
        unit.movePref(vec);
        unit.lookAt(x, y);
    }
    return dst;
};
