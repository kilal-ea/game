# Skeleton Compatibility Audit

## Executive summary

The Ranger body and the UAL animation rig have a **name- and hierarchy-compatible 65-joint skeleton**, including the same joint order, but their bind poses and bone proportions are not identical. Retargeting by matching names is structurally possible; this audit does **not** establish that the resulting poses look correct.
git 
- Ranger body skin: 65 joints; UAL skin: 65 joints. All 65 names and immediate parent names match in the same skin-joint order. No duplicate names, missing joints, or hierarchy mismatches were found.
- Ranger has six skins (65 joints each). All six use the same joint-name order, parent hierarchy, local transforms, and inverse-bind matrices; they reference separate copies of the same joint nodes.
- Local transforms differ for 62/65 matched joints. Maximum local translation delta is `0.0457951` model units; maximum local rotation delta is `17.0707°` (`neck_01`). Maximum local scale-component delta is only `0.0000004`.
- Segment proportions differ: the Ranger neck segment is `24.41%` longer, clavicle-to-upper-arm is `12.93%` shorter, upper-arm and forearm segments are `8.50%` and `11.82%` shorter, while Ranger thigh and calf segments are about `7%` longer. Several finger segments are approximately `20–24%` shorter.
- The two root bones have the same transform and orientation. Joint-derived height is `1.5998` for Ranger and `1.5687` for UAL model units (about `1.98%` difference); GLTF does not declare physical units.
- UAL contains 43 clips and 8,385 channels. Every clip has 195 channels (65 translation, 65 rotation, 65 scale). Keyframe-value analysis shows that many channels are constant; all scale tracks are constant. The 17 requested clips exist and target the UAL skin joints.
- **Conclusion:** retain name-based retargeting from `sourceMesh.skeleton`. Run visual validation before relying on any retargeted clip, particularly neck/shoulder/arm poses, hands, feet, and sword alignment. No animation was played in this audit.

## Scope and method

This was a read-only audit. Node.js built-ins parsed the two GLB JSON/BIN chunks and animation accessor values; local and world matrices were computed from the node hierarchy. Inverse-bind matrices were decoded from the binary accessors. Three.js `GLTFLoader` was also used to parse the UAL asset in memory (material/image references omitted only for Node compatibility) to confirm final skinned-mesh names and skeleton sizes. PowerShell was used for file inventory and hash verification. No dependencies were installed. Animation tracks were classified as changing when at least one key-value component varied by more than `1e-5`; cubic-spline tracks, if present, were evaluated at their value entries rather than their tangents.

All positions and lengths below are in **source model units**, because the assets do not declare a physical unit. World transforms are computed from the GLTF node transforms, not sampled from live Three.js objects. No clips were played and no visual deformation was assessed. The existing browser page was left open and was not used as evidence for this static audit.

## Source assets and skins

| Asset | Bytes | Nodes | Meshes | Skins | Selected skin / skinned mesh |
|---|---:|---:|---:|---:|---|
| `RangerCharacter_Merged_Test.glb` | 32,864,488 | 404 | 8 | 6 | Skin 0, `Male_Ranger_Body` |
| `UAL1_Standard.glb` | 7,618,436 | 67 | 1 | 1 | Skin 0, node/mesh `Mannequin` |

Each Ranger skin is named `Armature` and contains 65 joints:

| Skin | Mesh node(s) | Joints | Joint order / hierarchy / local pose / inverse binds |
|---:|---|---:|---|
| 0 | `Male_Ranger_Body`, `Male_Ranger_Body_Belt_1`, `Male_Ranger_Body_Belt_2` | 65 | identical |
| 1 | `Male_Ranger_Arms` | 65 | identical |
| 2 | `Male_Ranger_Legs` | 65 | identical |
| 3 | `Male_Ranger_Feet_Boots` | 65 | identical |
| 4 | `Male_Ranger_Head_Hood` | 65 | identical |
| 5 | `Male_Ranger_Acc_Pauldron` | 65 | identical |

The six Ranger skins use distinct node indices, but each has the same 65 joint names, parent relationships, local transforms and inverse-bind matrices as skin 0. The game code rebinds attached meshes to the Ranger body skeleton.

UAL has one `Armature` skin with 65 joints. Its `Mannequin` mesh has two primitives. The in-memory `GLTFLoader` parse produces a `Group` node named `Mannequin` with two 65-bone `SkinnedMesh` children, `Mannequin_1` and `Mannequin_2`; therefore the component's lookup for `Mannequin_1` resolves successfully to the first primitive. The animation channels target the 65 joint nodes, not the mesh node.

In both assets, `skin.skeleton` is omitted. The calculated joint root is `root` (joint index 0); its immediate non-joint parent is `Armature`. There is one connected joint hierarchy, no multiply-parented nodes, no duplicate joint names, and no joints outside the root hierarchy.

### Joint hierarchy

The same hierarchy is present in Ranger and UAL:

```text
Armature
└─ root
   └─ pelvis
      ├─ spine_01 → spine_02 → spine_03
      │  ├─ neck_01 → Head
      │  ├─ clavicle_l → upperarm_l → lowerarm_l → hand_l
      │  │  ├─ index_01_l → index_02_l → index_03_l → index_04_leaf_l
      │  │  ├─ middle_01_l → middle_02_l → middle_03_l → middle_04_leaf_l
      │  │  ├─ pinky_01_l → pinky_02_l → pinky_03_l → pinky_04_leaf_l
      │  │  ├─ ring_01_l → ring_02_l → ring_03_l → ring_04_leaf_l
      │  │  └─ thumb_01_l → thumb_02_l → thumb_03_l → thumb_04_leaf_l
      │  └─ clavicle_r → upperarm_r → lowerarm_r → hand_r
      │     └─ corresponding index, middle, pinky, ring and thumb chains ending in `_r`
      ├─ thigh_l → calf_l → foot_l → ball_l → ball_leaf_l
      └─ thigh_r → calf_r → foot_r → ball_r → ball_leaf_r
```

The full child lists, node indices, local transforms, world matrices and hierarchy tree for each selected skeleton are in the JSON data file.

## Transform, bind-pose and proportion comparison

### Root and primary joints

| Joint | Ranger world position | UAL world position | Local rotation delta |
|---|---|---|---:|
| `root` | `[0, 0, 0]` | `[0, 0, 0]` | `0°` |
| `pelvis` | `[0, 0.9491, -0.0430]` | `[0, 0.9167, -0.0501]` | `1.9103°` |
| `spine_01` | `[0, 1.0720, -0.0069]` | `[0, 1.0505, -0.0156]` | `3.1211°` |
| `spine_02` | `[0, 1.1778, 0.0039]` | `[0, 1.1736, -0.0004]` | `4.3269°` |
| `spine_03` | `[0, 1.3109, 0.0069]` | `[0, 1.3148, -0.0049]` | `14.2371°` |
| `neck_01` | `[0, 1.5205, -0.0414]` | `[0, 1.4876, -0.0105]` | `17.0707°` |
| `Head` | `[0, 1.5998, -0.0174]` | `[0, 1.5687, 0.0051]` | `6.1537°` |

The root quaternion is `[-0.7071068, 0, 0, 0.7071068]` for both rigs, with unit scale. No negative scales or root-orientation mismatch were found. The largest local orientation deltas are around the spine/neck, clavicles, and thumb tips; their relative axes are recorded per bone in JSON.

### Bind matrices

GLTF stores per-joint **inverse bind matrices**, not a separate per-joint bind-matrix field. Both selected skins have 65 `MAT4` inverse-bind entries. The JSON includes each inverse-bind matrix and its mathematical inverse (`derivedJointBindMatrix`). The maximum Ranger-versus-UAL inverse-bind component difference is `0.2634021`; the maximum difference between inverse-bind translation vectors is `0.3973018` model units. Ranger's six skin inverse-bind arrays are identical to one another.

The skinned-mesh bind matrix is not stored in these GLBs. The inspected Three.js `GLTFLoader` binds loaded skins using its identity matrix. This is distinct from the per-joint inverse-bind matrices.

### Bone-length evidence

Lengths below are distances between a joint and its direct child, computed from world positions in the bind pose. Percent is `(Ranger - UAL) / UAL`.

| Segment | Ranger | UAL | Difference |
|---|---:|---:|---:|
| `spine_03 → neck_01` | 0.2150931 | 0.1728908 | +24.41% |
| `spine_03 → clavicle_l/r` | 0.1889362 | 0.1632567 | +15.73% |
| `clavicle → upperarm` | 0.1926799 | 0.2212923 | -12.93% |
| `upperarm → lowerarm` | 0.2511149 | 0.2744403 | -8.50% |
| `lowerarm → hand` | 0.2404201 | 0.2726406 | -11.82% |
| `pelvis → thigh_l/r` | 0.0935188 | 0.1039731 | -10.05% |
| `thigh → calf` | 0.4288001 | 0.4003097 | +7.12% |
| `calf → foot` | 0.4587885 | 0.4294798 | +6.82% |
| `foot → ball` | 0.1590737 | 0.1733010 | -8.21% |
| `index_01 → index_02` | 0.0326124 | 0.0407000 | about -19.87% |
| `pinky_01 → pinky_02` | 0.0316310 | 0.0402906 | about -21.49% |
| `thumb_02 → thumb_03` | 0.0392278 | 0.0490779 | about -20.07% |
| `pinky_03 → pinky_04_leaf` | 0.0215232 | 0.0281642 | -23.58% |

The similar root orientation and near-unit scales indicate no obvious global reflection or uniform-scale mismatch. The proportion differences are non-uniform: Ranger's torso/neck, shoulders, arms, legs and fingers do not all scale by one common factor. These are potential deformation/alignment risks, not proof that a particular animation visibly fails.

### Per-joint comparison

`MATCH` means bone name and immediate parent name match; it can coexist with `TRANSFORM_MISMATCH`. `Δ position` is local-position Euclidean distance; `Δ rotation` is quaternion angular difference; `Δ scale` is the maximum local scale-component difference; `Δ IBM` is the maximum element difference in the inverse-bind matrices.

| Index | Bone | Ranger parent | UAL parent | Δ position | Δ rotation | Δ scale | Δ IBM |
|---:|---|---|---|---:|---:|---:|---:|
| 0 | root | Armature | Armature | 0 | 0° | 0 | 0 |
| 1 | pelvis | root | root | 0.0331688 | 1.9103° | 1e-7 | 0.0321470 |
| 2 | spine_01 | pelvis | pelvis | 0.0100841 | 3.1211° | 1e-7 | 0.0284896 |
| 3 | spine_02 | spine_01 | spine_01 | 0.0176852 | 4.3269° | 1e-7 | 0.0596246 |
| 4 | spine_03 | spine_02 | spine_02 | 0.0081382 | 14.2371° | 1e-7 | 0.2634021 |
| 5 | neck_01 | spine_03 | spine_03 | 0.0422023 | 17.0707° | 1e-7 | 0.1887645 |
| 6 | Head | neck_01 | neck_01 | 0.0002655 | 6.1537° | 1e-7 | 0.0305881 |
| 7 | clavicle_l | spine_03 | spine_03 | 0.0379824 | 11.2560° | 0 | 0.0374159 |
| 8 | upperarm_l | clavicle_l | clavicle_l | 0.0430067 | 2.5278° | 0 | 0.0147071 |
| 9 | lowerarm_l | upperarm_l | upperarm_l | 0.0233254 | 1.5766° | 0 | 0.0246513 |
| 10 | hand_l | lowerarm_l | lowerarm_l | 0.0322205 | 0.8222° | 0 | 0.0557002 |
| 11 | index_01_l | hand_l | hand_l | 0.0090184 | 1.5812° | 2e-7 | 0.0599965 |
| 12 | index_02_l | index_01_l | index_01_l | 0.0080876 | 0.0512° | 0 | 0.0680729 |
| 13 | index_03_l | index_02_l | index_02_l | 0.0068886 | 0° | 1e-7 | 0.0749579 |
| 14 | index_04_leaf_l | index_03_l | index_03_l | 0.0059900 | 0.0006° | 0 | 0.0809475 |
| 15 | middle_01_l | hand_l | hand_l | 0.0117899 | 0.5688° | 1e-7 | 0.0649584 |
| 16 | middle_02_l | middle_01_l | middle_01_l | 0.0048210 | 0.0494° | 0 | 0.0698412 |
| 17 | middle_03_l | middle_02_l | middle_02_l | 0.0038164 | 0.0503° | 0 | 0.0736178 |
| 18 | middle_04_leaf_l | middle_03_l | middle_03_l | 0.0039174 | 0.0006° | 3e-7 | 0.0775355 |
| 19 | pinky_01_l | hand_l | hand_l | 0.0147109 | 1.3059° | 0 | 0.0695008 |
| 20 | pinky_02_l | pinky_01_l | pinky_01_l | 0.0086596 | 0.0876° | 0 | 0.0780153 |
| 21 | pinky_03_l | pinky_02_l | pinky_02_l | 0.0002345 | 0.0205° | 1e-7 | 0.0782574 |
| 22 | pinky_04_leaf_l | pinky_03_l | pinky_03_l | 0.0066410 | 0.0006° | 1e-7 | 0.0848984 |
| 23 | ring_01_l | hand_l | hand_l | 0.0152334 | 1.5622° | 2e-7 | 0.0703056 |
| 24 | ring_02_l | ring_01_l | ring_01_l | 0.0033237 | 0.2746° | 0 | 0.0740178 |
| 25 | ring_03_l | ring_02_l | ring_02_l | 0.0026195 | 0.2656° | 1e-7 | 0.0762020 |
| 26 | ring_04_leaf_l | ring_03_l | ring_03_l | 0.0027211 | 0.0006° | 0 | 0.0789228 |
| 27 | thumb_01_l | hand_l | hand_l | 0.0063686 | 6.5718° | 1e-7 | 0.2354310 |
| 28 | thumb_02_l | thumb_01_l | thumb_01_l | 0.0034644 | 0.1299° | 1e-7 | 0.2372007 |
| 29 | thumb_03_l | thumb_02_l | thumb_02_l | 0.0098502 | 0.1089° | 1e-7 | 0.2491430 |
| 30 | thumb_04_leaf_l | thumb_03_l | thumb_03_l | 0.0062627 | 10.1114° | 1e-7 | 0.2554046 |
| 31 | clavicle_r | spine_03 | spine_03 | 0.0379824 | 11.2560° | 0 | 0.0374159 |
| 32 | upperarm_r | clavicle_r | clavicle_r | 0.0430067 | 2.5278° | 0 | 0.0147071 |
| 33 | lowerarm_r | upperarm_r | upperarm_r | 0.0233253 | 1.5766° | 0 | 0.0246513 |
| 34 | hand_r | lowerarm_r | lowerarm_r | 0.0322204 | 0.8222° | 1e-7 | 0.0557001 |
| 35 | index_01_r | hand_r | hand_r | 0.0090184 | 1.5812° | 1e-7 | 0.0599962 |
| 36 | index_02_r | index_01_r | index_01_r | 0.0080877 | 0.0512° | 0 | 0.0680728 |
| 37 | index_03_r | index_02_r | index_02_r | 0.0068885 | 0° | 0 | 0.0749578 |
| 38 | index_04_leaf_r | index_03_r | index_03_r | 0.0059899 | 0.0006° | 0 | 0.0809474 |
| 39 | middle_01_r | hand_r | hand_r | 0.0117899 | 0.5688° | 1e-7 | 0.0649583 |
| 40 | middle_02_r | middle_01_r | middle_01_r | 0.0048211 | 0.0494° | 0 | 0.0698411 |
| 41 | middle_03_r | middle_02_r | middle_02_r | 0.0038165 | 0.0503° | 1e-7 | 0.0736178 |
| 42 | middle_04_leaf_r | middle_03_r | middle_03_r | 0.0039174 | 0.0006° | 0 | 0.0775353 |
| 43 | pinky_01_r | hand_r | hand_r | 0.0147109 | 1.3052° | 0 | 0.0695007 |
| 44 | pinky_02_r | pinky_01_r | pinky_01_r | 0.0086595 | 0.0876° | 2e-7 | 0.0780154 |
| 45 | pinky_03_r | pinky_02_r | pinky_02_r | 0.0002346 | 0.0205° | 0 | 0.0782575 |
| 46 | pinky_04_leaf_r | pinky_03_r | pinky_03_r | 0.0066410 | 0.0006° | 0 | 0.0848984 |
| 47 | ring_01_r | hand_r | hand_r | 0.0152334 | 1.5622° | 2e-7 | 0.0703056 |
| 48 | ring_02_r | ring_01_r | ring_01_r | 0.0033237 | 0.2746° | 0 | 0.0740177 |
| 49 | ring_03_r | ring_02_r | ring_02_r | 0.0026195 | 0.2656° | 1e-7 | 0.0762019 |
| 50 | ring_04_leaf_r | ring_03_r | ring_03_r | 0.0027211 | 0.0006° | 3e-7 | 0.0789231 |
| 51 | thumb_01_r | hand_r | hand_r | 0.0063686 | 6.5718° | 1e-7 | 0.2354308 |
| 52 | thumb_02_r | thumb_01_r | thumb_01_r | 0.0034645 | 0.1299° | 1e-7 | 0.2372008 |
| 53 | thumb_03_r | thumb_02_r | thumb_02_r | 0.0098500 | 0.0961° | 1e-7 | 0.2491431 |
| 54 | thumb_04_leaf_r | thumb_03_r | thumb_03_r | 0.0062626 | 10.1114° | 0 | 0.2554045 |
| 55 | thigh_l | pelvis | pelvis | 0.0457951 | 2.2978° | 2e-7 | 0.0391046 |
| 56 | calf_l | thigh_l | thigh_l | 0.0284902 | 2.2259° | 1e-7 | 0.0526722 |
| 57 | foot_l | calf_l | calf_l | 0.0293085 | 5.9178° | 1e-7 | 0.0624532 |
| 58 | ball_l | foot_l | foot_l | 0.0142274 | 4.0793° | 4e-7 | 0.0585001 |
| 59 | ball_leaf_l | ball_l | ball_l | 0.0000002 | 0° | 0 | 0.0585003 |
| 60 | thigh_r | pelvis | pelvis | 0.0457951 | 2.2978° | 2e-7 | 0.0391046 |
| 61 | calf_r | thigh_r | thigh_r | 0.0284902 | 2.2259° | 1e-7 | 0.0526255 |
| 62 | foot_r | calf_r | calf_r | 0.0293086 | 5.9178° | 1e-7 | 0.0624532 |
| 63 | ball_r | foot_r | foot_r | 0.0142274 | 4.0793° | 4e-7 | 0.0585001 |
| 64 | ball_leaf_r | ball_r | ball_r | 0.0000002 | 0° | 0 | 0.0585003 |

## Animation-track audit

All 43 clips contain 195 channels targeting 65 joint nodes: 65 translations, 65 rotations and 65 scales. None of the channels targets a node outside the skin. The range of changing channels per clip is 0–51. The four clips with no changing values are `A_TPose`, `Pistol_Aim_Down`, `Pistol_Aim_Neutral`, and `Pistol_Aim_Up`. All 65 scale channels are constant in every clip; therefore the scale channels are present but do not animate. The JSON includes target, path, interpolation, keyframe count, time range and key-value ranges for all 8,385 channels across all 43 clips.

In most moving clips, the only changing translation track is `pelvis`; `root` does not provide forward root motion. For `Walk_Loop`, the pelvis channel's largest component range is `0.0708322` model units; its local Z varies from `0.8651379` to `0.9177761`, while local Y remains about `0.05`. Given the root orientation above, this is primarily vertical body motion, not forward travel. Character travel is consequently expected to come from the game movement controller, not this clip. Some clips (including `Driving_Loop`, several pistol clips and sitting loops) have no changing pelvis translation.

### Requested clips

All requested clips have 195 channels and all 65 target joints are present. “Changing” counts individual channel tracks whose key values vary beyond the audit threshold, not total channels or frames. `Δ pelvis` is the largest component range of its translation values. Distortion risk is a prioritization for later visual checks, **not an observed failure or probability**.

| Clip | Duration (s) | Keyframes per channel | Changing tracks /195 | Δ pelvis | Visual risk / evidence |
|---|---:|---:|---:|---:|---|
| `Idle_Loop` | 2.5000 | 76 | 18 | 0.008515 | Low–medium; arms, legs, neck and head change |
| `Walk_Loop` | 1.3333 | 41 | 22 | 0.070832 | Medium; limb swing and foot contact require visual check |
| `Jog_Fwd_Loop` | 0.9333 | 29 | 20 | 0.244822 | Medium–high; pelvis bob plus arms and legs |
| `Sprint_Loop` | 0.6667 | 21 | 20 | 0.138188 | Medium–high; faster limb cycle and proportion differences |
| `Jump_Start` | 1.3333 | 41 | 48 | 0.354241 | High; pelvis, arms, hands and fingers change |
| `Jump_Loop` | 2.5000 | 76 | 17 | 0.022077 | Medium; verify limb pose and airborne hold |
| `Jump_Land` | 1.2667 | 39 | 50 | 0.496033 | High; landing compression and foot contact |
| `Crouch_Idle_Loop` | 2.9333 | 89 | 45 | 0.008029 | Medium; pelvis and leg proportions need pose review |
| `Sword_Idle` | 1.6667 | 51 | 30 | 0.057348 | High; hand/finger and grip alignment; no weapon node is animated |
| `Sword_Attack` | 1.5333 | 47 | 22 | 0.267017 | High; both arm chains move; weapon alignment and right-arm IK interaction untested |
| `Punch_Jab` | 0.8667 | 27 | 17 | 0.078962 | Medium–high; upper/lower arms and right hand change |
| `Punch_Cross` | 1.0000 | 31 | 19 | 0.026557 | Medium–high; both arm chains and hands change |
| `Hit_Chest` | 0.3333 | 11 | 46 | 0.027203 | Medium; extensive arm/finger response over a short clip |
| `Hit_Head` | 0.4333 | 14 | 45 | 0.024933 | Medium; arm, finger, neck and head response |
| `Death01` | 2.4000 | 73 | 51 | 0.825481 | High; largest pelvis translation range; root-motion/grounding policy matters |
| `PickUp_Table` | 0.8333 | 26 | 30 | 0.024617 | Medium; upper body and hand/finger pose |
| `Interact` | 2.0000 | 61 | 20 | 0.008831 | Medium; asymmetric arm/hand pose |

For every row: skeleton target coverage is `65/65`; no name or hierarchy mismatch was found; **retargeting is required** for the Ranger rig; direct playback of the raw UAL clip on the Ranger is not validated. Confidence is **high** for the static channel/target findings and **low** for visual outcome because no clip was played.

The UAL file contains no separate weapon node in its skin animation targets. `Sword_Idle` and `Sword_Attack` animate the mannequin skeleton only; this audit cannot establish weapon attachment, hand grip, or blade orientation.

## Retargeting implementation review

Files inspected: `src/components/character/RangerCharacter.tsx`, `src/components/character/ArmIK.ts`, Three.js `SkeletonUtils.js`, and `GLTFLoader.js`.

- `RangerCharacter.tsx` finds `Male_Ranger_Body` as target and `Mannequin_1` as the UAL source skinned mesh. The latter is the uniquely named runtime mesh child described above.
- The call remains `retargetClip(bodyMesh, sourceMesh.skeleton, sourceClip, options)`. It uses the actual `sourceMesh.skeleton`, as required.
- `SkeletonUtils` maps each target bone name to a source bone name (`options.names[targetName]`) and then looks up the source bone by name; it does not rely on equal joint-array indices. The app supplies identity name mappings for all Ranger bones. All 65 names match.
- `hip: "pelvis"` selects the matching pelvis by name. `preserveBoneMatrix: true` is enabled. `preserveBonePositions` defaults to true in Three.js. No explicit `scale` or `localOffsets` are supplied; scale therefore defaults to 1 and there is no per-bone local-axis offset table.
- `retargetClip` samples source poses and emits quaternion tracks for matched bones and a position track for the configured hip. It does not emit scale tracks. Scale channels are static in this library, so no animated scale variation is lost in these clips.
- The app currently retargets only `Idle_Loop`, `Walk_Loop`, and `Sprint_Loop`; the other audited clips are not currently selected by this component. The animation mixer updates before right-arm IK is applied. If sword/punch clips are later added, the always-applied right-arm IK can override part of their right-arm pose unless intentionally coordinated.
- The current animation construction catches errors and returns `null`; this path does not surface the caught error. This audit did not trigger that path.

## Findings and classification

| Classification | Count | Evidence |
|---|---:|---|
| `MATCH` | 65 | Same exact name and immediate parent name |
| `NAME MISMATCH` | 0 | No name-only aliases required |
| `HIERARCHY MISMATCH` | 0 | Same parent relationship throughout |
| `TRANSFORM MISMATCH` | 62 | Translation, local rotation, or scale exceeds the stated comparison tolerance |
| `MISSING IN RANGER` | 0 | All UAL joints exist in Ranger |
| `MISSING IN UAL` | 0 | All Ranger joints exist in UAL |
| `POTENTIAL RETARGET` | 65 | One-to-one name mapping is available |
| `UNSAFE` confirmed statically | 0 | No hierarchy break, negative scale, or global root reflection found |

“Unsafe” is not a guarantee of visual safety: the non-uniform segment-length and bind-pose differences remain risks that require playback. The 62 transform mismatches exceed a deliberately strict comparison tolerance (`1e-5` model units, `0.1°`, or `1e-4` scale); they are not individually proof of a defect.

## Prioritized recommendations

1. Keep the existing `sourceMesh.skeleton` argument and name-based mapping. The files provide a complete one-to-one name and hierarchy mapping.
2. Before using these clips in gameplay, play representative retargeted poses in a separate validation pass: `Idle_Loop`, `Walk_Loop`, `Sprint_Loop`, `Sword_Idle`, and `Sword_Attack`. Check neck/clavicle axes, shoulder and elbow bend, hand orientation, and foot contact.
3. Give special attention to the `neck_01`/clavicle rest-pose differences and the shorter Ranger arm/finger segments. Review grip and weapon attachment separately; there is no weapon channel in this GLB audit.
4. Verify pelvis translation and root-motion policy for jumps and `Death01`. The locomotion loops are in-place in their root channels; character displacement must be handled by the game controller.
5. If sword or punch animations are later wired into the current component, explicitly validate their interaction with the post-mixer right-arm IK.
6. Do not infer visual success from matching names or channel counts. This audit made no asset, retargeting, IK, or movement changes.

## Verification and files

- Validated GLB headers/chunk lengths, joint counts, skin accessor counts and animation channel counts directly from the source assets.
- JSON contains all 65 selected-skeleton entries for each asset, all six Ranger skin summaries and joint-name/node-index arrays, per-bone local/world matrices and bind data, the full 65-bone comparison, all 43 clip summaries, and detailed channel/value ranges for the 17 requested clips.
- The JSON was parsed and its structural counts were checked after generation.
- No source, asset, movement, IK, or Retargeting file was intentionally modified. Only the two requested report files were created.

Created:
- `reports/SKELETON_COMPATIBILITY_AUDIT.md`
- `reports/SKELETON_COMPATIBILITY_DATA.json`
