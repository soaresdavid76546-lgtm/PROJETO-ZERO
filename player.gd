extends CharacterBody3D

const SPEED := 7.0
const JUMP_VELOCITY := 5.0
const AIM_ASSIST_RANGE := 22.0
const AIM_ASSIST_STRENGTH := 2.0

var gravity := 18.0
var camera_pivot: Node3D
var camera: Camera3D
var body_mesh: MeshInstance3D
var touch := Vector2.ZERO
var jump_pressed := false

func _ready() -> void:
    var capsule := CapsuleMesh.new()
    capsule.radius = 0.45
    capsule.height = 1.8
    body_mesh = MeshInstance3D.new()
    body_mesh.mesh = capsule
    var mat := StandardMaterial3D.new()
    mat.albedo_color = Color(0.95, 0.55, 0.22) if is_multiplayer_authority() else Color(0.25, 0.65, 0.95)
    body_mesh.material_override = mat
    body_mesh.position.y = 0.9
    add_child(body_mesh)

    var col := CollisionShape3D.new()
    var shape := CapsuleShape3D.new()
    shape.radius = 0.45
    shape.height = 1.8
    col.shape = shape
    col.position.y = 0.9
    add_child(col)

    camera_pivot = Node3D.new()
    camera_pivot.position = Vector3(0, 1.5, 0)
    add_child(camera_pivot)
    camera = Camera3D.new()
    camera.position = Vector3(0, 2.5, 6.5)
    camera.rotation_degrees.x = -12
    camera.current = is_multiplayer_authority()
    camera_pivot.add_child(camera)

func _physics_process(delta: float) -> void:
    if not is_multiplayer_authority():
        return
    if not is_on_floor():
        velocity.y -= gravity * delta
    if Input.is_key_pressed(KEY_SPACE) or jump_pressed:
        if is_on_floor():
            velocity.y = JUMP_VELOCITY
        jump_pressed = false

    var input_vec := Vector2.ZERO
    input_vec.x = float(Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT))
    input_vec.y = float(Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - float(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP))
    input_vec += touch
    input_vec = input_vec.limit_length(1.0)

    var forward := -global_transform.basis.z
    var right := global_transform.basis.x
    var direction := (right * input_vec.x + forward * -input_vec.y).normalized()
    if direction.length() > 0.01:
        velocity.x = direction.x * SPEED
        velocity.z = direction.z * SPEED
        rotation.y = lerp_angle(rotation.y, atan2(-direction.x, -direction.z), delta * 8.0)
    else:
        velocity.x = move_toward(velocity.x, 0, SPEED)
        velocity.z = move_toward(velocity.z, 0, SPEED)
    move_and_slide()
    _aim_assist(delta)

func _aim_assist(delta: float) -> void:
    # Assistência demonstrativa: aproxima a direção da câmera do jogador adversário mais próximo.
    # Não dispara automaticamente.
    var nearest: Node3D = null
    var best := AIM_ASSIST_RANGE
    var root := get_parent()
    for candidate in root.get_children():
        if candidate == self or not candidate is CharacterBody3D:
            continue
        var distance := global_position.distance_to(candidate.global_position)
        if distance < best:
            best = distance
            nearest = candidate
    if nearest != null and camera_pivot != null:
        var target := nearest.global_position + Vector3(0, 1.2, 0)
        var dir := (target - camera_pivot.global_position).normalized()
        var desired_yaw := atan2(-dir.x, -dir.z)
        rotation.y = lerp_angle(rotation.y, desired_yaw, delta * AIM_ASSIST_STRENGTH)
