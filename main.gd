extends Node3D

const PLAYER_SCRIPT = preload("res://scripts/player.gd")
const PORT := 2456
const MAX_PLAYERS := 20

var players: Dictionary = {}
var status_label: Label
var ip_input: LineEdit
var touch_state := {"forward": false, "back": false, "left": false, "right": false, "jump": false}

func _ready() -> void:
    _make_world()
    _make_menu()
    multiplayer.peer_connected.connect(_on_peer_connected)
    multiplayer.peer_disconnected.connect(_on_peer_disconnected)
    _spawn_player(multiplayer.get_unique_id())

func _make_world() -> void:
    var world_env := WorldEnvironment.new()
    var env := Environment.new()
    env.background_mode = Environment.BG_SKY
    env.sky = Sky.new()
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color(0.75, 0.82, 0.95)
    env.ambient_light_energy = 0.8
    world_env.environment = env
    add_child(world_env)

    var sun := DirectionalLight3D.new()
    sun.rotation_degrees = Vector3(-55, -25, 0)
    sun.light_energy = 1.2
    add_child(sun)

    _box("Island floor", Vector3(0, -0.6, 0), Vector3(100, 1, 100), Color(0.25, 0.52, 0.28))
    # Simple colorful buildings and obstacles
    for i in range(12):
        var x := float((i % 4) * 13 - 20)
        var z := float((i / 4) * 13 - 13)
        _box("Building", Vector3(x, 1.5, z), Vector3(6, 3, 6),
            [Color(0.82,0.57,0.35), Color(0.45,0.65,0.82), Color(0.8,0.75,0.42)][i % 3])
    for i in range(24):
        var x := randf_range(-45, 45)
        var z := randf_range(-45, 45)
        _tree(Vector3(x, 0, z))

func _box(label: String, pos: Vector3, size: Vector3, color: Color) -> void:
    var body := StaticBody3D.new()
    body.name = label
    body.position = pos
    var mesh := MeshInstance3D.new()
    var box := BoxMesh.new()
    box.size = size
    mesh.mesh = box
    var mat := StandardMaterial3D.new()
    mat.albedo_color = color
    mesh.material_override = mat
    body.add_child(mesh)
    var shape := CollisionShape3D.new()
    var collision := BoxShape3D.new()
    collision.size = size
    shape.shape = collision
    body.add_child(shape)
    add_child(body)

func _tree(pos: Vector3) -> void:
    var trunk := MeshInstance3D.new()
    var cyl := CylinderMesh.new()
    cyl.top_radius = 0.25
    cyl.bottom_radius = 0.4
    cyl.height = 2.0
    trunk.mesh = cyl
    trunk.position = pos + Vector3(0, 1, 0)
    var bark := StandardMaterial3D.new()
    bark.albedo_color = Color(0.35, 0.2, 0.1)
    trunk.material_override = bark
    add_child(trunk)
    var crown := MeshInstance3D.new()
    var sphere := SphereMesh.new()
    sphere.radius = 1.5
    sphere.height = 3.0
    crown.mesh = sphere
    crown.position = pos + Vector3(0, 2.8, 0)
    var leaves := StandardMaterial3D.new()
    leaves.albedo_color = Color(0.12, 0.42, 0.18)
    crown.material_override = leaves
    add_child(crown)

func _make_menu() -> void:
    var ui := CanvasLayer.new()
    add_child(ui)
    var panel := PanelContainer.new()
    panel.position = Vector2(12, 12)
    panel.custom_minimum_size = Vector2(300, 0)
    ui.add_child(panel)
    var col := VBoxContainer.new()
    panel.add_child(col)
    var title := Label.new()
    title.text = "TERRA ZERO — TESTE ONLINE"
    col.add_child(title)
    ip_input = LineEdit.new()
    ip_input.placeholder_text = "IP do servidor (ex.: 192.168.1.10)"
    ip_input.text = "127.0.0.1"
    col.add_child(ip_input)
    var host_btn := Button.new()
    host_btn.text = "CRIAR SALA (HOST)"
    host_btn.pressed.connect(_host_game)
    col.add_child(host_btn)
    var join_btn := Button.new()
    join_btn.text = "ENTRAR NA SALA"
    join_btn.pressed.connect(_join_game)
    col.add_child(join_btn)
    status_label = Label.new()
    status_label.text = "Modo offline. Crie uma sala ou entre pelo IP."
    col.add_child(status_label)

    var controls := HBoxContainer.new()
    controls.anchor_left = 0.0
    controls.anchor_top = 1.0
    controls.anchor_right = 1.0
    controls.anchor_bottom = 1.0
    controls.offset_top = -105
    controls.offset_bottom = -10
    ui.add_child(controls)
    for key in ["left", "back", "forward", "right", "jump"]:
        var b := Button.new()
        b.text = {"left":"◀", "back":"▼", "forward":"▲", "right":"▶", "jump":"PULAR"}[key]
        b.custom_minimum_size = Vector2(90, 80)
        b.button_down.connect(func(): touch_state[key] = true)
        b.button_up.connect(func(): touch_state[key] = false)
        controls.add_child(b)

func _host_game() -> void:
    var peer := ENetMultiplayerPeer.new()
    var err := peer.create_server(PORT, MAX_PLAYERS - 1)
    if err != OK:
        status_label.text = "Erro ao criar servidor: " + str(err)
        return
    multiplayer.multiplayer_peer = peer
    status_label.text = "Servidor aberto na porta %d. IP local do celular aparece nas configurações Wi-Fi." % PORT
    _spawn_player(multiplayer.get_unique_id())

func _join_game() -> void:
    var peer := ENetMultiplayerPeer.new()
    var err := peer.create_client(ip_input.text.strip_edges(), PORT)
    if err != OK:
        status_label.text = "Não foi possível conectar: " + str(err)
        return
    multiplayer.multiplayer_peer = peer
    status_label.text = "Conectando ao servidor..."

func _on_peer_connected(id: int) -> void:
    if multiplayer.is_server():
        _spawn_player(id)
        for existing_id in players.keys():
            if int(existing_id) != id:
                spawn_remote.rpc_id(id, int(existing_id), players[existing_id].global_position)
        spawn_remote.rpc(id, Vector3(randf_range(-5,5), 1, randf_range(-5,5)))

func _on_peer_disconnected(id: int) -> void:
    if players.has(id):
        players[id].queue_free()
        players.erase(id)

@rpc("authority", "call_local", "reliable")
func spawn_remote(id: int, pos: Vector3) -> void:
    _spawn_player(id, pos)

func _spawn_player(id: int, pos: Vector3 = Vector3.ZERO) -> void:
    if players.has(id):
        return
    var p := CharacterBody3D.new()
    p.name = "Player_%d" % id
    p.set_script(PLAYER_SCRIPT)
    p.position = pos + Vector3(0, 1, 0)
    p.set_multiplayer_authority(id)
    add_child(p)
    players[id] = p

func _process(_delta: float) -> void:
    if not multiplayer.has_multiplayer_peer():
        return
    if multiplayer.is_server():
        return
    var local_id := multiplayer.get_unique_id()
    if players.has(local_id):
        send_position.rpc_id(1, local_id, players[local_id].global_position, players[local_id].rotation.y)

@rpc("any_peer", "unreliable")
func send_position(id: int, pos: Vector3, yaw: float) -> void:
    if not multiplayer.is_server():
        return
    relay_position.rpc(id, pos, yaw)

@rpc("authority", "unreliable")
func relay_position(id: int, pos: Vector3, yaw: float) -> void:
    if players.has(id) and id != multiplayer.get_unique_id():
        players[id].global_position = players[id].global_position.lerp(pos, 0.65)
        players[id].rotation.y = yaw
